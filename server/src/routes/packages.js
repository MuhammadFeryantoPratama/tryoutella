const express = require('express');
const { z } = require('zod');
const { pool, query } = require('../db/database');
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

router.get('/subtests', async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM subtests ORDER BY sort_order ASC');
    res.json({ subtests: result.rows });
  } catch (err) {
    next(err);
  }
});

router.get('/packages', requireAuth, async (req, res, next) => {
  try {
    const pkgRes = await query('SELECT * FROM packages ORDER BY sort_order ASC');
    const attRes = await query(
      `SELECT * FROM attempts
       WHERE user_id = $1 AND status = 'submitted'
       ORDER BY submitted_at DESC`,
      [req.user.id]
    );
    const qCountRes = await query(
      'SELECT package_id, COUNT(*)::int as count FROM questions GROUP BY package_id'
    );

    const attemptByPkg = new Map();
    for (const a of attRes.rows) {
      if (!attemptByPkg.has(a.package_id)) attemptByPkg.set(a.package_id, a);
    }
    const qCountMap = Object.fromEntries(qCountRes.rows.map((q) => [q.package_id, q.count]));

    const data = pkgRes.rows.map((p) => {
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
  } catch (err) {
    next(err);
  }
});

router.get('/progress', requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT a.*, p.code as package_code, p.title as package_title, p.sort_order
       FROM attempts a
       JOIN packages p ON p.id = a.package_id
       WHERE a.user_id = $1 AND a.status = 'submitted'
       ORDER BY p.sort_order ASC`,
      [req.user.id]
    );

    const history = result.rows.map((r) => ({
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
  } catch (err) {
    next(err);
  }
});

router.get('/packages/:id/questions', requireAuth, async (req, res, next) => {
  try {
    const pkgRes = await query('SELECT * FROM packages WHERE id = $1', [Number(req.params.id)]);
    const pkg = pkgRes.rows[0];
    if (!pkg) return res.status(404).json({ error: 'Paket tryout tidak ditemukan.' });

    const qRes = await query(
      `SELECT id, package_id, subtest_code, topic, difficulty,
              question_text, option_a, option_b, option_c, option_d, option_e
       FROM questions
       WHERE package_id = $1
       ORDER BY id ASC`,
      [pkg.id]
    );

    res.json({ package: pkg, questions: qRes.rows });
  } catch (err) {
    next(err);
  }
});

router.post('/packages/:id/submit', requireAuth, async (req, res, next) => {
  const client = await pool.connect();
  try {
    const parsed = submitSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Format jawaban tidak valid.', details: parsed.error.issues });
    }

    const pkgRes = await client.query('SELECT * FROM packages WHERE id = $1', [Number(req.params.id)]);
    const pkg = pkgRes.rows[0];
    if (!pkg) return res.status(404).json({ error: 'Paket tryout tidak ditemukan.' });

    const qRes = await client.query('SELECT * FROM questions WHERE package_id = $1', [pkg.id]);
    const questions = qRes.rows;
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

    const accuracy = correctCount / questions.length;
    const irtScore = Math.round((200 + accuracy * 800) * 10) / 10;
    const subtestScores = {};
    for (const [code, stat] of Object.entries(subtestStats)) {
      subtestScores[code] = Math.round(200 + (stat.correct / stat.total) * 800);
    }
    const lipSaintek = subtestScores.LIP || irtScore;
    const lipSoshum = Math.max(200, Math.min(1000, Math.round(lipSaintek - 15)));

    await client.query('BEGIN');
    const attRes = await client.query(
      `INSERT INTO attempts (
        user_id, package_id, status, irt_score, lip_saintek, lip_soshum,
        correct_count, total_answered, subtest_scores_json, submitted_at
      ) VALUES ($1, $2, 'submitted', $3, $4, $5, $6, $7, $8, NOW())
      RETURNING id`,
      [
        req.user.id,
        pkg.id,
        irtScore,
        lipSaintek,
        lipSoshum,
        correctCount,
        totalAnswered,
        JSON.stringify(subtestScores),
      ]
    );
    const attemptId = attRes.rows[0].id;

    for (const q of questions) {
      const a = answerMap.get(q.id);
      await client.query(
        `INSERT INTO attempt_answers (attempt_id, question_id, selected_option, is_flagged)
         VALUES ($1, $2, $3, $4)`,
        [attemptId, q.id, a?.selectedOption || null, a?.isFlagged ? 1 : 0]
      );
    }
    await client.query('COMMIT');

    res.json({
      attemptId,
      irt_score: irtScore,
      lip_saintek: lipSaintek,
      lip_soshum: lipSoshum,
      correct_count: correctCount,
      total_questions: questions.length,
      subtest_scores: subtestScores,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    next(err);
  } finally {
    client.release();
  }
});

router.get('/packages/:id/review', requireAuth, async (req, res, next) => {
  try {
    const pkgRes = await query('SELECT * FROM packages WHERE id = $1', [Number(req.params.id)]);
    const pkg = pkgRes.rows[0];
    if (!pkg) return res.status(404).json({ error: 'Paket tryout tidak ditemukan.' });

    const attRes = await query(
      `SELECT * FROM attempts
       WHERE user_id = $1 AND package_id = $2 AND status = 'submitted'
       ORDER BY submitted_at DESC LIMIT 1`,
      [req.user.id, pkg.id]
    );
    const attempt = attRes.rows[0];

    const qRes = await query('SELECT * FROM questions WHERE package_id = $1 ORDER BY id ASC', [pkg.id]);
    const questions = qRes.rows;

    let answersMap = new Map();
    if (attempt) {
      const ansRes = await query('SELECT * FROM attempt_answers WHERE attempt_id = $1', [attempt.id]);
      answersMap = new Map(ansRes.rows.map((a) => [a.question_id, a.selected_option]));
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
  } catch (err) {
    next(err);
  }
});

module.exports = router;
