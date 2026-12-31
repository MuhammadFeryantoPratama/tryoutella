const express = require('express');
const { z } = require('zod');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const submitSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.number().int().positive(),
      selectedOption: z.enum(['A', 'B', 'C', 'D', 'E']).nullable(),
      isFlagged: z.boolean().optional(),
    })
  ),
});

// Public subtests (rangkuman)
router.get('/subtests', (req, res) => {
  const subtests = db.prepare('SELECT * FROM subtests ORDER BY sort_order ASC').all();
  res.json({ subtests });
});

// List packages with current user's attempt summary
router.get('/packages', requireAuth, (req, res) => {
  const packages = db.prepare('SELECT * FROM packages ORDER BY sort_order ASC').all();
  const attempts = db
    .prepare(
      `SELECT * FROM attempts
       WHERE user_id = ? AND status = 'submitted'
       ORDER BY submitted_at DESC`
    )
    .all(req.user.id);

  const attemptByPkg = new Map();
  for (const a of attempts) {
    if (!attemptByPkg.has(a.package_id)) attemptByPkg.set(a.package_id, a);
  }

  const questionCounts = db
    .prepare('SELECT package_id, COUNT(*) as count FROM questions GROUP BY package_id')
    .all();
  const qCountMap = Object.fromEntries(questionCounts.map((q) => [q.package_id, q.count]));

  const data = packages.map((p) => {
    const att = attemptByPkg.get(p.id);
    return {
      ...p,
      available_questions: qCountMap[p.id] || 0,
      completed: Boolean(att),
      attempt: att
        ? {
            id: att.id,
            irt_score: att.irt_score,
            lip_saintek: att.lip_saintek,
            lip_soshum: att.lip_soshum,
            correct_count: att.correct_count,
            submitted_at: att.submitted_at,
            subtest_scores: JSON.parse(att.subtest_scores_json || '{}'),
          }
        : null,
    };
  });

  res.json({ packages: data });
});

// Get user progress history for Grafik Skor
router.get('/progress', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT a.*, p.code as package_code, p.title as package_title, p.sort_order
       FROM attempts a
       JOIN packages p ON p.id = a.package_id
       WHERE a.user_id = ? AND a.status = 'submitted'
       ORDER BY p.sort_order ASC`
    )
    .all(req.user.id);

  const history = rows.map((r) => ({
    package_code: r.package_code,
    package_title: r.package_title,
    irt_score: r.irt_score,
    lip_saintek: r.lip_saintek,
    lip_soshum: r.lip_soshum,
    correct_count: r.correct_count,
    submitted_at: r.submitted_at,
    subtest_scores: JSON.parse(r.subtest_scores_json || '{}'),
  }));

  res.json({ history });
});

// Get questions for starting a tryout (without correct_option & explanation)
router.get('/packages/:id/questions', requireAuth, (req, res) => {
  const pkg = db.prepare('SELECT * FROM packages WHERE id = ?').get(req.params.id);
  if (!pkg) return res.status(404).json({ error: 'Paket tryout tidak ditemukan.' });

  const questions = db
    .prepare(
      `SELECT id, package_id, subtest_code, topic, difficulty,
              question_text, option_a, option_b, option_c, option_d, option_e
       FROM questions
       WHERE package_id = ?
       ORDER BY id ASC`
    )
    .all(pkg.id);

  res.json({ package: pkg, questions });
});

// Submit exam answers (validated with Zod, scored on server)
router.post('/packages/:id/submit', requireAuth, (req, res) => {
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Format jawaban tidak valid.', details: parsed.error.issues });
  }

  const pkg = db.prepare('SELECT * FROM packages WHERE id = ?').get(req.params.id);
  if (!pkg) return res.status(404).json({ error: 'Paket tryout tidak ditemukan.' });

  const questions = db.prepare('SELECT * FROM questions WHERE package_id = ?').all(pkg.id);
  if (questions.length === 0) {
    return res.status(400).json({ error: 'Paket belum memiliki soal.' });
  }

  const answerMap = new Map(parsed.data.answers.map((a) => [a.questionId, a]));

  let correctCount = 0;
  let totalAnswered = 0;
  const subtestStats = {};

  for (const q of questions) {
    if (!subtestStats[q.subtest_code]) {
      subtestStats[q.subtest_code] = { correct: 0, total: 0 };
    }
    subtestStats[q.subtest_code].total += 1;
    const ans = answerMap.get(q.id);
    if (ans && ans.selectedOption) {
      totalAnswered += 1;
      if (ans.selectedOption === q.correct_option) {
        correctCount += 1;
        subtestStats[q.subtest_code].correct += 1;
      }
    }
  }

  // IRT-like scaled score 200 - 1000
  const accuracy = correctCount / questions.length;
  const irtScore = Math.round((200 + accuracy * 800) * 10) / 10;
  const subtestScores = {};
  for (const [code, stat] of Object.entries(subtestStats)) {
    subtestScores[code] = Math.round(200 + (stat.correct / stat.total) * 800);
  }
  const lipSaintek = subtestScores.LIP || irtScore;
  const lipSoshum = Math.max(200, Math.min(1000, Math.round(lipSaintek - 15)));

  const saveTx = db.transaction(() => {
    const att = db
      .prepare(
        `INSERT INTO attempts (
          user_id, package_id, status, irt_score, lip_saintek, lip_soshum,
          correct_count, total_answered, subtest_scores_json, submitted_at
        ) VALUES (?, ?, 'submitted', ?, ?, ?, ?, ?, ?, datetime('now'))`
      )
      .run(
        req.user.id,
        pkg.id,
        irtScore,
        lipSaintek,
        lipSoshum,
        correctCount,
        totalAnswered,
        JSON.stringify(subtestScores)
      );

    const insAns = db.prepare(`
      INSERT INTO attempt_answers (attempt_id, question_id, selected_option, is_flagged)
      VALUES (?, ?, ?, ?)
    `);
    for (const q of questions) {
      const a = answerMap.get(q.id);
      insAns.run(att.lastInsertRowid, q.id, a?.selectedOption || null, a?.isFlagged ? 1 : 0);
    }
    return att.lastInsertRowid;
  });

  const attemptId = saveTx();
  res.json({
    attemptId,
    irt_score: irtScore,
    lip_saintek: lipSaintek,
    lip_soshum: lipSoshum,
    correct_count: correctCount,
    total_questions: questions.length,
    subtest_scores: subtestScores,
  });
});

// Get pembahasan (review) for latest submitted attempt of a package
router.get('/packages/:id/review', requireAuth, (req, res) => {
  const pkg = db.prepare('SELECT * FROM packages WHERE id = ?').get(req.params.id);
  if (!pkg) return res.status(404).json({ error: 'Paket tryout tidak ditemukan.' });

  const attempt = db
    .prepare(
      `SELECT * FROM attempts
       WHERE user_id = ? AND package_id = ? AND status = 'submitted'
       ORDER BY submitted_at DESC LIMIT 1`
    )
    .get(req.user.id, pkg.id);

  const questions = db.prepare('SELECT * FROM questions WHERE package_id = ? ORDER BY id ASC').all(pkg.id);
  let answersMap = new Map();
  if (attempt) {
    const ans = db.prepare('SELECT * FROM attempt_answers WHERE attempt_id = ?').all(attempt.id);
    answersMap = new Map(ans.map((a) => [a.question_id, a.selected_option]));
  }

  const items = questions.map((q) => {
    const selected = answersMap.get(q.id) || null;
    return {
      ...q,
      selected_option: selected,
      is_correct: selected === q.correct_option,
    };
  });

  res.json({
    package: pkg,
    attempt: attempt
      ? {
          id: attempt.id,
          irt_score: attempt.irt_score,
          correct_count: attempt.correct_count,
          total_questions: questions.length,
        }
      : null,
    items,
  });
});

module.exports = router;
