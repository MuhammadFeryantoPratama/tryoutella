const bcrypt = require('bcrypt');
const db = require('./database');

function seed() {
  console.log('Seeding Tryout Bu Ella database...');

  // 1. Subtests
  const subtests = [
    {
      code: 'PU',
      name: 'Penalaran Umum (Induktif 10, Deduktif 10, Kuantitatif 10)',
      group_name: 'TPS',
      question_count: 30,
      duration_minutes: 30,
      sort_order: 1,
      cheatsheet_title: 'PU • Penalaran Umum',
      cheatsheet_body: 'Silogisme, modus ponens/tollens, logika analitik, deret angka, dan aritmatika dasar.',
    },
    {
      code: 'PPU',
      name: 'Pengetahuan dan Pemahaman Umum',
      group_name: 'TPS',
      question_count: 20,
      duration_minutes: 15,
      sort_order: 2,
      cheatsheet_title: 'PPU • Pemahaman Umum',
      cheatsheet_body: 'Makna kata, sinonim/antonim, kalimat efektif, hubungan antarparagraf, dan bahasa panda.',
    },
    {
      code: 'PBM',
      name: 'Pemahaman Bacaan dan Menulis',
      group_name: 'TPS',
      question_count: 20,
      duration_minutes: 25,
      sort_order: 3,
      cheatsheet_title: 'PBM • Bacaan & Menulis',
      cheatsheet_body: 'EYD V, imbuhan, kata baku/tidak baku, konjungsi, struktur kalimat efektif, dan ide pokok.',
    },
    {
      code: 'PK',
      name: 'Pengetahuan Kuantitatif',
      group_name: 'TPS',
      question_count: 20,
      duration_minutes: 20,
      sort_order: 4,
      cheatsheet_title: 'PK • Kuantitatif',
      cheatsheet_body: 'Aljabar, geometri, statistika/peluang, fungsi, dan kecukupan data.',
    },
    {
      code: 'LIP',
      name: 'Literasi Ilmu Pengetahuan (Baru, Saintek & Soshum)',
      group_name: 'Literasi',
      question_count: 30,
      duration_minutes: 42.5,
      sort_order: 5,
      cheatsheet_title: 'LIP • Saintek & Soshum (Baru)',
      cheatsheet_body: 'Teknik skimming/scanning teks ilmiah populer, membaca grafik/tabel eksperimen, dan analisis sebab-akibat.',
    },
    {
      code: 'LBE',
      name: 'Literasi Bahasa Inggris',
      group_name: 'Literasi',
      question_count: 20,
      duration_minutes: 20,
      sort_order: 6,
      cheatsheet_title: 'LBE • Literasi Bahasa Inggris',
      cheatsheet_body: "Main idea, inference, author's tone/attitude, vocabulary in context.",
    },
    {
      code: 'PM',
      name: 'Penalaran Matematika',
      group_name: 'Literasi',
      question_count: 20,
      duration_minutes: 42.5,
      sort_order: 7,
      cheatsheet_title: 'PM • Penalaran Matematika',
      cheatsheet_body: 'Pemodelan soal cerita, matriks, peluang, barisan/deret, dan geometri ruang.',
    },
  ];

  const insertSubtest = db.prepare(`
    INSERT OR IGNORE INTO subtests (code, name, group_name, question_count, duration_minutes, sort_order, cheatsheet_title, cheatsheet_body)
    VALUES (@code, @name, @group_name, @question_count, @duration_minutes, @sort_order, @cheatsheet_title, @cheatsheet_body)
  `);
  for (const s of subtests) insertSubtest.run(s);

  // 2. Packages TO1 - TO9
  const packages = [
    {
      code: 'TO1',
      title: 'Tryout 01 (TO1)',
      description: '7 subtes lengkap (PU, PPU, PBM, PK, LIP, LBE, PM) • 195 menit • Soal Bu Ella.',
      badge: 'Selesai',
      sort_order: 1,
    },
    {
      code: 'TO2',
      title: 'Tryout 02 (TO2)',
      description: 'Fokus penalaran deduktif & bacaan eksperimen LIP 2027 • 195 menit.',
      badge: 'Selesai',
      sort_order: 2,
    },
    {
      code: 'TO3',
      title: 'Tryout 03 (TO3)',
      description: 'Simulasi penuh 7 subtes dengan penguncian waktu per blok & bobot IRT terbaru.',
      badge: 'Baru Dirilis',
      sort_order: 3,
    },
    {
      code: 'TO4',
      title: 'Tryout 04 (TO4)',
      description: 'Latihan intensif Penalaran Matematika & Pemahaman Bacaan EYD V.',
      badge: 'Siap Dikerjakan',
      sort_order: 4,
    },
    {
      code: 'TO5',
      title: 'Tryout 05 (TO5)',
      description: 'Paket tengah semester dengan soal HOTS Literasi Bahasa Inggris & PK.',
      badge: 'Siap Dikerjakan',
      sort_order: 5,
    },
    {
      code: 'TO6',
      title: 'Tryout 06 (TO6)',
      description: 'Simulasi grafik eksperimen LIP Saintek/Soshum dan aljabar terapan.',
      badge: 'Siap Dikerjakan',
      sort_order: 6,
    },
    {
      code: 'TO7',
      title: 'Tryout 07 (TO7)',
      description: 'Evaluasi pemahaman bacaan, silogisme analitik, dan statistika peluang.',
      badge: 'Siap Dikerjakan',
      sort_order: 7,
    },
    {
      code: 'TO8',
      title: 'Tryout 08 (TO8)',
      description: 'Pemantapan kecepatan pengerjaan subtes PPU (45 detik/soal) dan LBE.',
      badge: 'Siap Dikerjakan',
      sort_order: 8,
    },
    {
      code: 'TO9',
      title: 'Tryout 09 (TO9)',
      description: 'Simulasi gladi bersih UTBK-SNBT 2027 dengan soal prediksi Bu Ella.',
      badge: 'Prediksi Final',
      sort_order: 9,
    },
  ];

  const insertPkg = db.prepare(`
    INSERT OR IGNORE INTO packages (code, title, description, total_questions, duration_minutes, badge, sort_order)
    VALUES (@code, @title, @description, 160, 195, @badge, @sort_order)
  `);
  for (const p of packages) insertPkg.run(p);

  // 3. Users (Admin + Demo Student)
  const studentHash = bcrypt.hashSync('siswa12345', 10);
  const adminHash = bcrypt.hashSync('admin12345', 10);

  db.prepare(`
    INSERT OR IGNORE INTO users (name, email, password_hash, role, target_prodi, target_score)
    VALUES (?, ?, ?, 'student', 'Kedokteran - UI', 725)
  `).run('Nabila Putri', 'nabila@siswa.sch.id', studentHash);

  db.prepare(`
    INSERT OR IGNORE INTO users (name, email, password_hash, role, target_prodi, target_score)
    VALUES (?, ?, ?, 'admin', 'Admin Tryout Bu Ella', 0)
  `).run('Bu Ella', 'admin@tryoutbuella.id', adminHash);

  const pkgRows = db.prepare('SELECT id, code FROM packages').all();
  const pkgMap = Object.fromEntries(pkgRows.map((p) => [p.code, p.id]));

  // 4. Seed sample questions if empty
  const existingQ = db.prepare('SELECT COUNT(*) as c FROM questions').get().c;
  if (existingQ === 0) {
    const insertQ = db.prepare(`
      INSERT INTO questions (
        package_id, subtest_code, topic, difficulty,
        question_text, option_a, option_b, option_c, option_d, option_e,
        correct_option, explanation
      ) VALUES (
        @package_id, @subtest_code, @topic, @difficulty,
        @question_text, @option_a, @option_b, @option_c, @option_d, @option_e,
        @correct_option, @explanation
      )
    `);

    const sampleQuestions = [
      // TO3 (utama untuk simulasi)
      {
        code: 'TO3', subtest_code: 'PU', topic: 'Penalaran Deduktif', difficulty: 'Sedang',
        question_text: 'Semua peserta Tryout Bu Ella yang rajin membaca rangkuman memiliki pemahaman konsep yang baik. Sebagian siswa kelas XII IPA mengikuti Tryout 03. Manakah simpulan yang paling tepat?',
        option_a: 'Semua siswa kelas XII IPA rajin membaca rangkuman.',
        option_b: 'Sebagian siswa kelas XII IPA yang mengikuti Tryout 03 dan rajin membaca rangkuman memiliki pemahaman konsep yang baik.',
        option_c: 'Tidak ada siswa kelas XII IPA yang memiliki pemahaman konsep yang baik.',
        option_d: 'Semua peserta Tryout 03 berasal dari kelas XII IPA.',
        option_e: 'Sebagian peserta Tryout Bu Ella tidak mengikuti ujian.',
        correct_option: 'B',
        explanation: 'Premis 1 menyatakan semua peserta yang rajin membaca rangkuman memahami konsep dengan baik. Premis 2 menyatakan sebagian siswa kelas XII IPA adalah peserta TO3. Maka, irisan keduanya pasti memiliki pemahaman konsep yang baik.',
      },
      {
        code: 'TO3', subtest_code: 'PU', topic: 'Penalaran Induktif', difficulty: 'Mudah',
        question_text: 'Deret angka berikut: 4, 7, 13, 25, 49, ... Bilangan selanjutnya yang paling tepat adalah?',
        option_a: '85',
        option_b: '92',
        option_c: '97',
        option_d: '101',
        option_e: '105',
        correct_option: 'C',
        explanation: 'Selisih antar bilangan adalah 3, 6, 12, 24 (dikali 2 setiap langkah). Selisih berikutnya adalah 48. Maka 49 + 48 = 97.',
      },
      {
        code: 'TO3', subtest_code: 'PU', topic: 'Logika Analitik', difficulty: 'Sulit',
        question_text: 'Jika lampu merah menyala, maka kendaraan berhenti. Saat ini kendaraan tidak berhenti. Simpulan yang sah menurut modus tollens adalah...',
        option_a: 'Lampu merah sedang menyala.',
        option_b: 'Lampu hijau menyala.',
        option_c: 'Lampu merah tidak menyala.',
        option_d: 'Kendaraan berjalan cepat.',
        option_e: 'Polisi mengatur lalu lintas.',
        correct_option: 'C',
        explanation: 'Modus tollens: jika P → Q dan ¬Q, maka simpulannya adalah ¬P. Di sini P = lampu merah menyala, Q = kendaraan berhenti. Karena ¬Q terjadi, maka ¬P (lampu merah tidak menyala).',
      },
      {
        code: 'TO3', subtest_code: 'PPU', topic: 'Makna Kata', difficulty: 'Sedang',
        question_text: 'Perhatikan kalimat: "Implementasi kurikulum baru memerlukan akselerasi pelatihan guru." Sinonim kata akselerasi pada kalimat tersebut adalah...',
        option_a: 'Penundaan',
        option_b: 'Percepatan',
        option_c: 'Evaluasi',
        option_d: 'Pengurangan',
        option_e: 'Pengawasan',
        correct_option: 'B',
        explanation: 'Dalam KBBI, akselerasi berarti proses mempercepat atau peningkatan kecepatan.',
      },
      {
        code: 'TO3', subtest_code: 'PBM', topic: 'EYD V', difficulty: 'Sedang',
        question_text: 'Penulisan kalimat yang paling sesuai dengan kaidah EYD V adalah...',
        option_a: 'Di mana pun kamu berada, tetap lah berdoa.',
        option_b: 'Dimanapun kamu berada, tetaplah berdoa.',
        option_c: 'Di mana pun kamu berada, tetaplah berdoa.',
        option_d: 'Dimana pun kamu berada, tetaplah berdoa.',
        option_e: 'Di manapun kamu berada, tetap lah berdoa.',
        correct_option: 'C',
        explanation: 'Kata depan "di" dipisah dari "mana", partikel "pun" pada "di mana pun" ditulis terpisah, sedangkan partikel "-lah" ditulis serangkai dengan "tetap".',
      },
      {
        code: 'TO3', subtest_code: 'PK', topic: 'Aljabar', difficulty: 'Sedang',
        question_text: 'Diketahui fungsi f(x) = 2x² - 4x + 5. Nilai minimum dari fungsi tersebut adalah...',
        option_a: '1',
        option_b: '2',
        option_c: '3',
        option_d: '4',
        option_e: '5',
        correct_option: 'C',
        explanation: 'Sumbu simetri x = -b / (2a) = 4 / 4 = 1. Nilai minimum f(1) = 2(1)² - 4(1) + 5 = 3.',
      },
      {
        code: 'TO3', subtest_code: 'LIP', topic: 'Membaca Grafik Eksperimen', difficulty: 'Sulit',
        question_text: 'Berdasarkan grafik laju fotosintesis terhadap intensitas cahaya pada daun bayam, titik jenuh cahaya tercapai pada intensitas berapa lux?',
        option_a: '400 lux',
        option_b: '800 lux',
        option_c: '1.000 lux',
        option_d: '1.200 lux',
        option_e: '1.600 lux',
        correct_option: 'B',
        explanation: 'Titik jenuh cahaya adalah kondisi ketika kurva laju fotosintesis mulai mendatar (tidak naik lagi meski intensitas cahaya ditambah). Pada eksperimen ini, kurva mendatar tepat di 800 lux.',
      },
      {
        code: 'TO3', subtest_code: 'LBE', topic: 'Main Idea', difficulty: 'Sedang',
        question_text: '"Renewable energy adoption has surged globally over the past decade due to declining solar panel costs and supportive government policies." What is the main idea of the sentence?',
        option_a: 'Solar panels are expensive to manufacture.',
        option_b: 'Governments are banning fossil fuels.',
        option_c: 'Renewable energy use has grown rapidly because of lower costs and policy support.',
        option_d: 'Energy consumption has dropped worldwide.',
        option_e: 'Only solar energy is considered renewable.',
        correct_option: 'C',
        explanation: 'Kalimat tersebut menekankan bahwa adopsi energi terbarukan meningkat pesat karena turunnya biaya panel surya dan kebijakan pemerintah yang mendukung.',
      },
      {
        code: 'TO3', subtest_code: 'PM', topic: 'Peluang & Kombinatorika', difficulty: 'Sedang',
        question_text: 'Sebuah kotak berisi 4 bola merah dan 6 bola biru. Jika diambil 1 bola secara acak, peluang terambilnya bola merah adalah...',
        option_a: '0,2',
        option_b: '0,4',
        option_c: '0,5',
        option_d: '0,6',
        option_e: '0,8',
        correct_option: 'B',
        explanation: 'Jumlah seluruh bola = 4 + 6 = 10. Peluang terambil merah = 4/10 = 0,4.',
      },
      // TO2 (untuk pembahasan)
      {
        code: 'TO2', subtest_code: 'LIP', topic: 'Membaca Grafik Eksperimen (LIP Saintek)', difficulty: 'Sedang',
        question_text: 'Berdasarkan grafik laju fotosintesis terhadap intensitas cahaya pada daun bayam, titik jenuh cahaya tercapai pada intensitas berapa lux?',
        option_a: '400 lux',
        option_b: '800 lux',
        option_c: '1.000 lux',
        option_d: '1.200 lux',
        option_e: '1.600 lux',
        correct_option: 'B',
        explanation: 'Titik jenuh cahaya adalah kondisi ketika kurva laju fotosintesis mulai mendatar (tidak naik lagi meski intensitas cahaya ditambah). Pada grafik, kurva mulai mendatar tepat di 800 lux, sehingga jawaban yang benar adalah B.',
      },
      {
        code: 'TO2', subtest_code: 'PU', topic: 'Silogisme', difficulty: 'Mudah',
        question_text: 'Semua siswa kelas XII mengikuti Tryout Bu Ella. Rani adalah siswa kelas XII. Kesimpulan yang sah adalah...',
        option_a: 'Rani mengikuti Tryout Bu Ella.',
        option_b: 'Rani tidak mengikuti Tryout Bu Ella.',
        option_c: 'Sebagian siswa kelas XII adalah Rani.',
        option_d: 'Rani mendapat nilai tertinggi.',
        option_e: 'Tidak dapat disimpulkan.',
        correct_option: 'A',
        explanation: 'Karena semua anggota kelas XII mengikuti Tryout Bu Ella dan Rani anggota kelas XII, maka Rani pasti mengikuti Tryout Bu Ella.',
      },
      {
        code: 'TO2', subtest_code: 'PK', topic: 'Persamaan Kuadrat', difficulty: 'Sulit',
        question_text: 'Jika akar-akar persamaan x² - 5x + 6 = 0 adalah x₁ dan x₂, maka nilai x₁ + x₂ adalah...',
        option_a: '-6',
        option_b: '-5',
        option_c: '5',
        option_d: '6',
        option_e: '11',
        correct_option: 'C',
        explanation: 'Berdasarkan rumus Vieta, x₁ + x₂ = -b/a = -(-5)/1 = 5.',
      },
      {
        code: 'TO2', subtest_code: 'PBM', topic: 'Kata Baku', difficulty: 'Mudah',
        question_text: 'Manakah penulisan kata baku yang benar menurut KBBI?',
        option_a: 'Analisa',
        option_b: 'Resiko',
        option_c: 'Sistem',
        option_d: 'Aktifitas',
        option_e: 'Apotik',
        correct_option: 'C',
        explanation: 'Kata baku yang benar adalah "sistem". Bentuk baku lainnya: analisis, risiko, aktivitas, apotek.',
      },
      {
        code: 'TO2', subtest_code: 'PM', topic: 'Aritmatika Sosial', difficulty: 'Sedang',
        question_text: 'Sebuah buku seharga Rp80.000 mendapat diskon 25%. Berapakah harga yang harus dibayar?',
        option_a: 'Rp55.000',
        option_b: 'Rp60.000',
        option_c: 'Rp62.500',
        option_d: 'Rp65.000',
        option_e: 'Rp70.000',
        correct_option: 'B',
        explanation: 'Diskon = 25% × 80.000 = 20.000. Harga bayar = 80.000 - 20.000 = Rp60.000.',
      },
      // TO1 (untuk riwayat selesai)
      {
        code: 'TO1', subtest_code: 'PU', topic: 'Penalaran Deduktif', difficulty: 'Mudah',
        question_text: 'Jika hujan turun, maka jalanan basah. Jalanan tidak basah. Apa kesimpulannya?',
        option_a: 'Hujan tidak turun.',
        option_b: 'Hujan turun deras.',
        option_c: 'Jalanan sedang diperbaiki.',
        option_d: 'Hari ini cerah.',
        option_e: 'Tidak dapat disimpulkan.',
        correct_option: 'A',
        explanation: 'Menggunakan modus tollens, karena akibat tidak terjadi maka sebab juga tidak terjadi (hujan tidak turun).',
      },
      {
        code: 'TO1', subtest_code: 'LIP', topic: 'LIP Soshum', difficulty: 'Sedang',
        question_text: 'Kenaikan tingkat suku bunga acuan umumnya bertujuan untuk...',
        option_a: 'Mendorong inflasi tinggi.',
        option_b: 'Mengendalikan laju inflasi.',
        option_c: 'Menghapus pajak ekspor.',
        option_d: 'Menurunkan nilai tukar secara sengaja.',
        option_e: 'Memperbanyak uang beredar.',
        correct_option: 'B',
        explanation: 'Kenaikan suku bunga membuat masyarakat lebih memilih menabung dan mengurangi pinjaman, sehingga menekan jumlah uang beredar dan mengendalikan inflasi.',
      },
    ];

    for (const q of sampleQuestions) {
      const { code, ...rest } = q;
      insertQ.run({ package_id: pkgMap[code], ...rest });
    }
  }

  // 5. Seed completed attempts for Nabila on TO1 and TO2
  const nabila = db.prepare('SELECT id FROM users WHERE email = ?').get('nabila@siswa.sch.id');
  const existingAttempts = db.prepare('SELECT COUNT(*) as c FROM attempts WHERE user_id = ?').get(nabila.id).c;
  if (existingAttempts === 0) {
    const insertAttempt = db.prepare(`
      INSERT INTO attempts (user_id, package_id, status, irt_score, lip_saintek, lip_soshum, correct_count, total_answered, subtest_scores_json, submitted_at)
      VALUES (?, ?, 'submitted', ?, ?, ?, ?, ?, ?, datetime('now', ?))
    `);

    insertAttempt.run(
      nabila.id,
      pkgMap.TO1,
      692,
      710,
      668,
      128,
      160,
      JSON.stringify({ PU: 705, PPU: 680, PBM: 690, PK: 675, LIP: 710, LBE: 695, PM: 688 }),
      '-14 days'
    );

    const to2Res = insertAttempt.run(
      nabila.id,
      pkgMap.TO2,
      677,
      695,
      682,
      125,
      160,
      JSON.stringify({ PU: 725, PPU: 690, PBM: 705, PK: 680, LIP: 740, LBE: 720, PM: 715 }),
      '-7 days'
    );

    const to2Questions = db.prepare('SELECT id, correct_option FROM questions WHERE package_id = ?').all(pkgMap.TO2);
    const insertAns = db.prepare(`
      INSERT OR IGNORE INTO attempt_answers (attempt_id, question_id, selected_option, is_flagged)
      VALUES (?, ?, ?, 0)
    `);
    to2Questions.forEach((q, idx) => {
      // Make 1 wrong answer for demonstration in Pembahasan
      const picked = idx === 2 ? 'A' : q.correct_option;
      insertAns.run(to2Res.lastInsertRowid, q.id, picked);
    });
  }

  // Update TO1 unlocked, TO2-TO9 locked and clear attempts/questions
  db.prepare("DELETE FROM attempt_answers").run();
  db.prepare("DELETE FROM attempts").run();
  db.prepare("DELETE FROM questions").run();
  db.prepare("UPDATE packages SET is_published = 1, badge = 'Terbuka' WHERE code = 'TO1'").run();
  db.prepare("UPDATE packages SET is_published = 0, badge = 'Terkunci' WHERE code != 'TO1'").run();

  console.log('Seed completed successfully. TO1 terbuka & kosong, TO2–TO9 terkunci.');
}

if (require.main === module) {
  seed();
}

module.exports = seed;
