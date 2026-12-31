/**
 * Simulasi Perhitungan Skor IRT (Item Response Theory) 3 Tahap
 * Sesuai ketentuan UTBK-SNBT 2027 (7 subtes, tanpa sistem minus)
 *
 * Tahap 1: Raw Score (1 = benar, 0 = salah/kosong)
 * Tahap 2: Kalibrasi tingkat kesulitan soal (bobot = 1 - rasio benar peserta)
 * Tahap 3: Estimasi kemampuan (theta / z-score) -> Skor = 500 + (100 * theta), dijepit ke 200..1000
 */

const SUBTESTS = ['PU', 'PPU', 'PBM', 'PK', 'LIP', 'LBE', 'PM'];

function clamp(val, min = 200, max = 1000) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

/**
 * Hitung kalibrasi IRT batch untuk sekumpulan peserta dalam 1 paket tryout.
 * @param {Array} questions - daftar soal dari tabel questions
 * @param {Array} attempts - daftar attempt (submitted) beserta answers: { [question_id]: 'A'..'E'|null }
 * @returns {{ itemWeights: Object, results: Array }}
 */
function calculateBatchIRT(questions, attempts) {
  if (!questions.length || !attempts.length) {
    return { itemWeights: {}, results: [] };
  }

  // Tahap 2: Hitung rasio benar & bobot kesulitan tiap soal
  const itemWeights = {};
  for (const q of questions) {
    let correct = 0;
    for (const att of attempts) {
      if (att.answers[q.id] === q.correct_option) correct += 1;
    }
    const p = correct / attempts.length; // proporsi peserta yang benar (0..1)
    // Semakin sedikit yang benar -> semakin besar bobot kesulitan (0.5 .. 1.5)
    itemWeights[q.id] = Number((1.5 - p).toFixed(4));
  }

  // Hitung skor terbobot mentah tiap peserta per subtes
  const rawWeightedBySubtest = {};
  for (const s of SUBTESTS) rawWeightedBySubtest[s] = [];

  const perAttemptRaw = attempts.map((att) => {
    const subWeighted = {};
    const subCount = {};
    let totalCorrect = 0;

    for (const q of questions) {
      const code = q.subtest_code;
      if (subWeighted[code] === undefined) {
        subWeighted[code] = 0;
        subCount[code] = 0;
      }
      subCount[code] += 1;
      // Tahap 1: 1 jika benar, 0 jika salah/kosong (tanpa minus)
      if (att.answers[q.id] === q.correct_option) {
        totalCorrect += 1;
        subWeighted[code] += itemWeights[q.id];
      }
    }

    for (const code of Object.keys(subWeighted)) {
      rawWeightedBySubtest[code].push(subWeighted[code]);
    }

    return { attemptId: att.id, totalCorrect, subWeighted, subCount };
  });

  // Hitung rata-rata & standar deviasi per subtes untuk z-score (theta)
  const subStats = {};
  for (const code of SUBTESTS) {
    const vals = rawWeightedBySubtest[code] || [];
    if (!vals.length) continue;
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / vals.length;
    const std = Math.sqrt(variance);
    subStats[code] = { mean, std };
  }

  // Tahap 3: Konversi ke skala Skor = 500 + (100 * theta)
  const results = perAttemptRaw.map((entry) => {
    const subtestScores = {};
    const scoreValues = [];

    for (const [code, weighted] of Object.entries(entry.subWeighted)) {
      const stat = subStats[code];
      let score;
      if (!stat || stat.std === 0) {
        // Fallback proporsional jika baru 1 peserta atau semua skor identik
        const maxPossible = questions
          .filter((q) => q.subtest_code === code)
          .reduce((sum, q) => sum + (itemWeights[q.id] || 1), 0);
        const ratio = maxPossible > 0 ? weighted / maxPossible : 0;
        score = clamp(200 + ratio * 800);
      } else {
        const theta = (weighted - stat.mean) / stat.std;
        score = clamp(500 + 100 * theta);
      }
      subtestScores[code] = score;
      scoreValues.push(score);
    }

    const overallIrt = scoreValues.length
      ? Math.round((scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length) * 10) / 10
      : 500;

    return {
      attemptId: entry.attemptId,
      correctCount: entry.totalCorrect,
      subtestScores,
      irtScore: overallIrt,
      lipSaintek: subtestScores.LIP || overallIrt,
      lipSoshum: subtestScores.LIP ? clamp(subtestScores.LIP - 15) : overallIrt,
    };
  });

  return { itemWeights, results };
}

module.exports = { calculateBatchIRT, SUBTESTS };
