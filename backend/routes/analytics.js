const router       = require('express').Router();
const db           = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/analytics/me  – current student's overall stats
router.get('/me', protect, asyncHandler(async (req, res) => {
  const sid = req.user.id;

  // Overall stats
  const [overall] = await db.query(
    `SELECT
       COUNT(*)          AS total_attempts,
       COALESCE(SUM(correct),0)    AS total_correct,
       COALESCE(SUM(wrong),0)      AS total_wrong,
       COALESCE(SUM(unanswered),0) AS total_unanswered,
       COALESCE(AVG(score),0)      AS avg_score,
       COALESCE(MAX(score),0)      AS best_score
     FROM attempts WHERE student_id=?`,
    [sid]
  );

  // Attempts history (last 10)
  const [history] = await db.query(
    `SELECT a.*, mt.test_name, mt.category, mt.time_limit,
            (SELECT COUNT(*) FROM mock_test_questions WHERE test_id=a.test_id) AS total_questions
     FROM   attempts a
     JOIN   mock_tests mt ON mt.id = a.test_id
     WHERE  a.student_id = ?
     ORDER  BY a.completed_at DESC LIMIT 10`,
    [sid]
  );

  // Subject-wise accuracy
  const [subjectWise] = await db.query(
    `SELECT q.subject,
            COUNT(*)                               AS total,
            SUM(aa.is_correct)                     AS correct,
            ROUND(SUM(aa.is_correct)/COUNT(*)*100) AS accuracy
     FROM   attempt_answers aa
     JOIN   attempts a         ON a.id  = aa.attempt_id
     JOIN   questions q        ON q.id  = aa.question_id
     WHERE  a.student_id = ?
     GROUP  BY q.subject
     ORDER  BY accuracy ASC`,
    [sid]
  );

  // Difficulty-wise
  const [difficultyWise] = await db.query(
    `SELECT q.difficulty,
            COUNT(*)                               AS total,
            SUM(aa.is_correct)                     AS correct,
            ROUND(SUM(aa.is_correct)/COUNT(*)*100) AS accuracy
     FROM   attempt_answers aa
     JOIN   attempts a  ON a.id = aa.attempt_id
     JOIN   questions q ON q.id = aa.question_id
     WHERE  a.student_id = ?
     GROUP  BY q.difficulty`,
    [sid]
  );

  // Score trend (last 8 attempts)
  const [trend] = await db.query(
    `SELECT a.score, mt.test_name, a.completed_at
     FROM   attempts a
     JOIN   mock_tests mt ON mt.id = a.test_id
     WHERE  a.student_id = ?
     ORDER  BY a.completed_at DESC LIMIT 8`,
    [sid]
  );

  // Daily quiz stats
  const [quizStats] = await db.query(
    `SELECT COUNT(*) AS quizzes_taken, COALESCE(AVG(score),0) AS avg_quiz_score
     FROM quiz_attempts WHERE student_id=?`,
    [sid]
  );

  res.json({
    overall:      overall[0],
    history,
    subjectWise,
    difficultyWise,
    trend:        trend.reverse(),
    quiz:         quizStats[0],
  });
}));

// GET /api/analytics/leaderboard
router.get('/leaderboard', protect, asyncHandler(async (req, res) => {
  const { test_id } = req.query;
  let sql, params = [];

  if (test_id) {
    sql = `
      SELECT u.id, u.name, u.avatar_url,
             MAX(a.score) AS best_score, a.correct, a.wrong,
             COUNT(*)     AS attempts,
             MIN(a.time_taken) AS best_time
      FROM   attempts a
      JOIN   users u ON u.id = a.student_id
      WHERE  a.test_id = ?
      GROUP  BY u.id
      ORDER  BY best_score DESC, best_time ASC
      LIMIT 100`;
    params = [test_id];
  } else {
    sql = `
      SELECT u.id, u.name, u.avatar_url,
             COALESCE(SUM(a.score),0)   AS total_score,
             COALESCE(SUM(a.correct),0) AS total_correct,
             COUNT(*)                   AS attempts
      FROM   users u
      LEFT JOIN attempts a ON a.student_id = u.id
      WHERE  u.role = 'student'
      GROUP  BY u.id
      ORDER  BY total_score DESC, total_correct DESC
      LIMIT 100`;
  }

  const [rows] = await db.query(sql, params);
  // Add rank
  const ranked = rows.map((r, i) => ({ ...r, rank: i + 1 }));
  res.json(ranked);
}));

// GET /api/analytics/admin  – admin dashboard stats
router.get('/admin', protect, adminOnly, asyncHandler(async (_req, res) => {
  const [[users]]       = await db.query('SELECT COUNT(*) AS c FROM users WHERE role="student"');
  const [[tests]]       = await db.query('SELECT COUNT(*) AS c FROM mock_tests');
  const [[questions]]   = await db.query('SELECT COUNT(*) AS c FROM questions');
  const [[attempts]]    = await db.query('SELECT COUNT(*) AS c FROM attempts');
  const [[avgScore]]    = await db.query('SELECT COALESCE(AVG(score),0) AS avg FROM attempts');
  const [[exams]]       = await db.query('SELECT COUNT(*) AS c FROM exams');

  // Recent attempts
  const [recentAttempts] = await db.query(
    `SELECT a.*, u.name AS student_name, mt.test_name
     FROM   attempts a
     JOIN   users u       ON u.id  = a.student_id
     JOIN   mock_tests mt ON mt.id = a.test_id
     ORDER  BY a.completed_at DESC LIMIT 8`
  );

  // Category-wise attempts
  const [categoryWise] = await db.query(
    `SELECT mt.category, COUNT(*) AS attempts, ROUND(AVG(a.score),1) AS avg_score
     FROM   attempts a
     JOIN   mock_tests mt ON mt.id = a.test_id
     GROUP  BY mt.category`
  );

  // Signups per month (last 6)
  const [signupTrend] = await db.query(
    `SELECT DATE_FORMAT(created_at,'%b %Y') AS month, COUNT(*) AS students
     FROM   users WHERE role='student'
     GROUP  BY YEAR(created_at), MONTH(created_at)
     ORDER  BY created_at DESC LIMIT 6`
  );

  res.json({
    stats: {
      students:  users.c,
      tests:     tests.c,
      questions: questions.c,
      attempts:  attempts.c,
      avg_score: Number(avgScore.avg).toFixed(1),
      exams:     exams.c,
    },
    recentAttempts,
    categoryWise,
    signupTrend: signupTrend.reverse(),
  });
}));

module.exports = router;
