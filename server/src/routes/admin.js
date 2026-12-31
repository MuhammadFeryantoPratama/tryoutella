const express = require('express');
const { z } = require('zod');
const db = require('../db/database');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { calculateBatchIRT } = require('../utils/irt');

const router = express.Router();

const questionSchema = z.object({
  package_id: z.number().int().positive(),
  subtest_code: z.enum(['PU', 'PPU', 'PBM', 'PK', 'LIP', 'LBE', 'PM']),
  topic: z.string().min(1).max(120).default('Umum'),
  difficulty: z.enum(['Mudah', 'Sedang', 'Sulit']).default('Sedang'),
  question_text: z.string().min(5, 'Pertanyaan terlalu pendek'),
  option_a: z.string().min(1),
  option_b: z.string().min(1),
  option_c: z.string().min(1),
  option_d: z.string().min(1),
  option_e: z.string().min(1),
  correct_option: z.enum(['A', 'B', 'C', 'D', 'E']),
  explanation: z.string().min(3, 'Pembahasan wajib diisi'),
});

router.use(requireAuth, requireAdmin);

router.get('/questions', (req, res) => {
  const { package_id, subtest_code, q } = req.query;
  let sql = `
    SELECT qs.*, p.code as package_code, p.title as package_title
    FROM questions qs
    JOIN packages p ON p.id = qs.package_id
    WHERE 1=1
  `;
  const params = [];
  if (package_id) {
    sql += ' AND qs.package_id = ?';
    params.push(Number(package_id));
  }
  if (subtest_code) {
    sql += ' AND qs.subtest_code = ?';
    params.push(subtest_code);
  }
  if (q) {
    sql += ' AND qs.question_text LIKE ?';
    params.push(`%${q}%`);
  }
  sql += ' ORDER BY qs.id DESC';
  const questions = db.prepare(sql).all(...params);
  res.json({ questions });
});

router.post('/questions', (req, res) => {
  const parsed = questionSchema.safeParse({
    ...req.body,
    package_id: Number(req.body.package_id),
  });
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const d = parsed.data;
  const result = db
    .prepare(
      `INSERT INTO questions (
        package_id, subtest_code, topic, difficulty,
        question_text, option_a, option_b, option_c, option_d, option_e,
        correct_option, explanation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.package_id, d.subtest_code, d.topic, d.difficulty,
      d.question_text, d.option_a, d.option_b, d.option_c, d.option_d, d.option_e,
      d.correct_option, d.explanation
    );

  const created = db.prepare('SELECT * FROM questions WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ question: created });
});

router.delete('/questions', (req, res) => {
  const { package_id, subtest_code } = req.query;
  let sql = 'DELETE FROM questions WHERE 1=1';
  const params = [];
  if (package_id) {
    sql += ' AND package_id = ?';
    params.push(Number(package_id));
  }
  if (subtest_code) {
    sql += ' AND subtest_code = ?';
    params.push(subtest_code);
  }
  const info = db.prepare(sql).run(...params);
  res.json({ deleted: info.changes });
});

router.delete('/questions/:id', (req, res) => {
  const info = db.prepare('DELETE FROM questions WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Soal tidak ditemukan.' });
  res.json({ deleted: true });
});

router.get('/scores', (req, res) => {
  const rows = db
    .prepare(
      `SELECT a.id, u.name as student_name, u.email, p.code as package_code,
              a.irt_score, a.lip_saintek, a.lip_soshum, a.correct_count, a.submitted_at
       FROM attempts a
       JOIN users u ON u.id = a.user_id
       JOIN packages p ON p.id = a.package_id
       WHERE a.status = 'submitted'
       ORDER BY a.submitted_at DESC`
    )
    .all();
  res.json({ scores: rows });
});

// Batch kalibrasi IRT 3 tahap untuk semua peserta di satu paket tryout
router.post('/packages/:id/recalculate-irt', (req, res) => {
  const packageId = Number(req.params.id);
  const questions = db.prepare('SELECT * FROM questions WHERE package_id = ?').all(packageId);
  const attemptRows = db
    .prepare("SELECT * FROM attempts WHERE package_id = ? AND status = 'submitted'")
    .all(packageId);

  if (!questions.length || !attemptRows.length) {
    return res.status(400).json({ error: 'Belum cukup soal atau peserta untuk kalibrasi IRT.' });
  }

  const attempts = attemptRows.map((a) => {
    const ansRows = db
      .prepare('SELECT question_id, selected_option FROM attempt_answers WHERE attempt_id = ?')
      .all(a.id);
    const answers = Object.fromEntries(ansRows.map((r) => [r.question_id, r.selected_option]));
    return { id: a.id, answers };
  });

  const { itemWeights, results } = calculateBatchIRT(questions, attempts);

  const updateStmt = db.prepare(`
    UPDATE attempts
    SET irt_score = ?, lip_saintek = ?, lip_soshum = ?, correct_count = ?, subtest_scores_json = ?
    WHERE id = ?
  `);

  const tx = db.transaction(() => {
    for (const r of results) {
      updateStmt.run(
        r.irtScore,
        r.lipSaintek,
        r.lipSoshum,
        r.correctCount,
        JSON.stringify(r.subtestScores),
        r.attemptId
      );
    }
  });
  tx();

  res.json({
    calibrated: results.length,
    itemWeights,
    results,
  });
});

module.exports = router;
