require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool, initSchema } = require('./database');

async function seed() {
  console.log('Seeding Tryout Bu Ella PostgreSQL database...');
  await initSchema();

  // 1. Subtests
  const subtests = [
    ['PU', 'Penalaran Umum (Induktif 10, Deduktif 10, Kuantitatif 10)', 'TPS', 30, 30, 1, 'PU • Penalaran Umum', 'Silogisme, modus ponens/tollens, logika analitik, deret angka, dan aritmatika dasar.'],
    ['PPU', 'Pengetahuan dan Pemahaman Umum', 'TPS', 20, 15, 2, 'PPU • Pemahaman Umum', 'Makna kata, sinonim/antonim, kalimat efektif, hubungan antarparagraf, dan bahasa panda.'],
    ['PBM', 'Pemahaman Bacaan dan Menulis', 'TPS', 20, 25, 3, 'PBM • Bacaan & Menulis', 'EYD V, imbuhan, kata baku/tidak baku, konjungsi, struktur kalimat efektif, dan ide pokok.'],
    ['PK', 'Pengetahuan Kuantitatif', 'TPS', 20, 20, 4, 'PK • Kuantitatif', 'Aljabar, geometri, statistika/peluang, fungsi, dan kecukupan data.'],
    ['LIP', 'Literasi Ilmu Pengetahuan (Baru, Saintek & Soshum)', 'Literasi', 30, 42.5, 5, 'LIP • Saintek & Soshum (Baru)', 'Teknik skimming/scanning teks ilmiah populer, membaca grafik/tabel eksperimen, dan analisis sebab-akibat.'],
    ['LBE', 'Literasi Bahasa Inggris', 'Literasi', 20, 20, 6, 'LBE • Literasi Bahasa Inggris', "Main idea, inference, author's tone/attitude, vocabulary in context."],
    ['PM', 'Penalaran Matematika', 'Literasi', 20, 42.5, 7, 'PM • Penalaran Matematika', 'Pemodelan soal cerita, matriks, peluang, barisan/deret, dan geometri ruang.'],
  ];

  for (const s of subtests) {
    await pool.query(
      `INSERT INTO subtests (code, name, group_name, question_count, duration_minutes, sort_order, cheatsheet_title, cheatsheet_body)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (code) DO NOTHING`,
      s
    );
  }

  // 2. Packages TO1 - TO9 (TO1 terbuka, TO2-TO9 terkunci)
  const packages = [
    ['TO1', 'Tryout 01 (TO1)', '7 subtes lengkap (PU, PPU, PBM, PK, LIP, LBE, PM) • 195 menit • Soal Bu Ella.', 'Terbuka', 1, 1],
    ['TO2', 'Tryout 02 (TO2)', 'Fokus penalaran deduktif & bacaan eksperimen LIP 2027 • 195 menit.', 'Terkunci', 2, 0],
    ['TO3', 'Tryout 03 (TO3)', 'Simulasi penuh 7 subtes dengan penguncian waktu per blok & bobot IRT terbaru.', 'Terkunci', 3, 0],
    ['TO4', 'Tryout 04 (TO4)', 'Latihan intensif Penalaran Matematika & Pemahaman Bacaan EYD V.', 'Terkunci', 4, 0],
    ['TO5', 'Tryout 05 (TO5)', 'Paket tengah semester dengan soal HOTS Literasi Bahasa Inggris & PK.', 'Terkunci', 5, 0],
    ['TO6', 'Tryout 06 (TO6)', 'Simulasi grafik eksperimen LIP Saintek/Soshum dan aljabar terapan.', 'Terkunci', 6, 0],
    ['TO7', 'Tryout 07 (TO7)', 'Evaluasi pemahaman bacaan, silogisme analitik, dan statistika peluang.', 'Terkunci', 7, 0],
    ['TO8', 'Tryout 08 (TO8)', 'Pemantapan kecepatan pengerjaan subtes PPU (45 detik/soal) dan LBE.', 'Terkunci', 8, 0],
    ['TO9', 'Tryout 09 (TO9)', 'Simulasi gladi bersih UTBK-SNBT 2027 dengan soal prediksi Bu Ella.', 'Terkunci', 9, 0],
  ];

  for (const p of packages) {
    await pool.query(
      `INSERT INTO packages (code, title, description, total_questions, duration_minutes, badge, sort_order, is_published)
       VALUES ($1,$2,$3,160,195,$4,$5,$6)
       ON CONFLICT (code) DO NOTHING`,
      p
    );
  }

  // 3. Default Users (siswa12345 / admin12345)
  const studentHash = await bcrypt.hash('siswa12345', 10);
  const adminHash = await bcrypt.hash('admin12345', 10);

  await pool.query(
    `INSERT INTO users (name, email, password_hash, role, target_prodi, target_score)
     VALUES ($1,$2,$3,'student','Kedokteran - UI',725)
     ON CONFLICT (email) DO NOTHING`,
    ['Nabila Putri', 'nabila@siswa.sch.id', studentHash]
  );

  await pool.query(
    `INSERT INTO users (name, email, password_hash, role, target_prodi, target_score)
     VALUES ($1,$2,$3,'admin','Admin Tryout Bu Ella',0)
     ON CONFLICT (email) DO NOTHING`,
    ['Bu Ella', 'admin@tryoutbuella.id', adminHash]
  );

  console.log('PostgreSQL seed completed. TO1 terbuka & kosong, TO2–TO9 terkunci.');
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = seed;
