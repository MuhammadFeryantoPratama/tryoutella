const express = require('express');
const { z } = require('zod');
const { pool, query } = require('../db/database');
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

router.get('/packages', async (req, res, next) => {
  try {
    const pkgRes = await query('SELECT * FROM packages ORDER BY sort_order ASC');
    const qCountRes = await query(
      'SELECT package_id, COUNT(*)::int as count FROM questions GROUP BY package_id'
    );
    const qCountMap = Object.fromEntries(qCountRes.rows.map((q) => [q.package_id, q.count]));
    const packages = pkgRes.rows.map((p) => ({
      ...p,
      available_questions: qCountMap[p.id] || 0,
    }));
    res.json({ packages });
  } catch (err) {
    next(err);
  }
});

router.patch('/packages/:id', async (req, res, next) => {
  try {
    const schema = z.object({
      is_published: z.union([z.boolean(), z.number().int().min(0).max(1)]),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Status paket tidak valid.' });
    }
    const published = parsed.data.is_published ? 1 : 0;
    const badge = published ? 'Terbuka' : 'Terkunci';
    const result = await query(
      'UPDATE packages SET is_published = $1, badge = $2 WHERE id = $3 RETURNING *',
      [published, badge, Number(req.params.id)]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Paket tryout tidak ditemukan.' });
    }
    res.json({ package: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.get('/questions', async (req, res, next) => {
  try {
    const { package_id, subtest_code, q } = req.query;
    let sql = `
      SELECT qs.*, p.code as package_code, p.title as package_title
      FROM questions qs
      JOIN packages p ON p.id = qs.package_id
      WHERE 1=1
    `;
    const params = [];
    if (package_id) {
      params.push(Number(package_id));
      sql += ` AND qs.package_id = $${params.length}`;
    }
    if (subtest_code) {
      params.push(subtest_code);
      sql += ` AND qs.subtest_code = $${params.length}`;
    }
    if (q) {
      params.push(`%${q}%`);
      sql += ` AND qs.question_text ILIKE $${params.length}`;
    }
    sql += ' ORDER BY qs.package_id ASC, qs.id ASC';
    const result = await query(sql, params);
    res.json({ questions: result.rows });
  } catch (err) {
    next(err);
  }
});

router.post('/questions', async (req, res, next) => {
  try {
    const parsed = questionSchema.safeParse({
      ...req.body,
      package_id: Number(req.body.package_id),
    });
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }
    const d = parsed.data;
    const result = await query(
      `INSERT INTO questions (
        package_id, subtest_code, topic, difficulty,
        question_text, option_a, option_b, option_c, option_d, option_e,
        correct_option, explanation
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
      RETURNING *`,
      [
        d.package_id, d.subtest_code, d.topic, d.difficulty,
        d.question_text, d.option_a, d.option_b, d.option_c, d.option_d, d.option_e,
        d.correct_option, d.explanation,
      ]
    );
    res.status(201).json({ question: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.delete('/questions', async (req, res, next) => {
  try {
    const { package_id, subtest_code } = req.query;
    let sql = 'DELETE FROM questions WHERE 1=1';
    const params = [];
    if (package_id) {
      params.push(Number(package_id));
      sql += ` AND package_id = $${params.length}`;
    }
    if (subtest_code) {
      params.push(subtest_code);
      sql += ` AND subtest_code = $${params.length}`;
    }
    const info = await query(sql, params);
    res.json({ deleted: info.rowCount });
  } catch (err) {
    next(err);
  }
});

router.delete('/questions/:id', async (req, res, next) => {
  try {
    const info = await query('DELETE FROM questions WHERE id = $1', [Number(req.params.id)]);
    if (info.rowCount === 0) return res.status(404).json({ error: 'Soal tidak ditemukan.' });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.get('/scores', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT a.id, u.name as student_name, u.email, p.code as package_code,
              a.irt_score, a.lip_saintek, a.lip_soshum, a.correct_count, a.submitted_at
       FROM attempts a
       JOIN users u ON u.id = a.user_id
       JOIN packages p ON p.id = a.package_id
       WHERE a.status = 'submitted'
       ORDER BY a.submitted_at DESC`
    );
    res.json({ scores: result.rows });
  } catch (err) {
    next(err);
  }
});

router.post('/packages/:id/recalculate-irt', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const packageId = Number(req.params.id);
    const qRes = await client.query('SELECT * FROM questions WHERE package_id = $1', [packageId]);
    const attRes = await client.query(
      "SELECT * FROM attempts WHERE package_id = $1 AND status = 'submitted'",
      [packageId]
    );

    if (!qRes.rows.length || !attRes.rows.length) {
      return res.status(400).json({ error: 'Belum cukup soal atau peserta untuk kalibrasi IRT.' });
    }

    const attempts = [];
    for (const a of attRes.rows) {
      const ansRes = await client.query(
        'SELECT question_id, selected_option FROM attempt_answers WHERE attempt_id = $1',
        [a.id]
      );
      const answers = Object.fromEntries(ansRes.rows.map((r) => [r.question_id, r.selected_option]));
      attempts.push({ id: a.id, answers });
    }

    const { itemWeights, results } = calculateBatchIRT(qRes.rows, attempts);

    await client.query('BEGIN');
    for (const r of results) {
      await client.query(
        `UPDATE attempts
         SET irt_score = $1, lip_saintek = $2, lip_soshum = $3, correct_count = $4, subtest_scores_json = $5
         WHERE id = $6`,
        [
          r.irtScore,
          r.lipSaintek,
          r.lipSoshum,
          r.correctCount,
          JSON.stringify(r.subtestScores),
          r.attemptId,
        ]
      );
    }
    await client.query('COMMIT');

    res.json({ calibrated: results.length, itemWeights, results });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    next(err);
  } finally {
    client.release();
  }
});

module.exports = router;
