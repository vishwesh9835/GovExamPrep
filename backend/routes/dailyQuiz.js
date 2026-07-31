/* ── daily-quiz.js ── */
const router       = require('express').Router();
const db           = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/daily-quiz/today
router.get('/today', protect, asyncHandler(async (req, res) => {
  const today = new Date().toISOString().split('T')[0];

  // find today's quiz
  const [quiz] = await db.query('SELECT * FROM daily_quiz WHERE quiz_date=?', [today]);
  if (!quiz.length) return res.status(404).json({ message: 'No quiz for today yet' });

  const quizId = quiz[0].id;

  // check if student already attempted
  const [done] = await db.query(
    'SELECT * FROM quiz_attempts WHERE student_id=? AND quiz_id=?',
    [req.user.id, quizId]
  );

  const [questions] = await db.query(
    `SELECT q.id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d,
            q.subject, q.topic, q.difficulty, dqq.sort_order
     FROM   daily_quiz_questions dqq
     JOIN   questions q ON q.id = dqq.question_id
     WHERE  dqq.quiz_id = ?
     ORDER  BY dqq.sort_order`,
    [quizId]
  );

  res.json({
    quiz: quiz[0],
    questions,
    already_attempted: done.length > 0,
    attempt: done[0] || null,
  });
}));

// POST /api/daily-quiz/submit
router.post('/submit', protect, asyncHandler(async (req, res) => {
  const { quiz_id, answers } = req.body;

  // Check duplicate
  const [done] = await db.query(
    'SELECT id FROM quiz_attempts WHERE student_id=? AND quiz_id=?',
    [req.user.id, quiz_id]
  );
  if (done.length) return res.status(409).json({ message: "Already attempted today's quiz" });

  // Fetch correct answers
  const [questions] = await db.query(
    `SELECT q.id, q.correct_answer
     FROM   daily_quiz_questions dqq
     JOIN   questions q ON q.id = dqq.question_id
     WHERE  dqq.quiz_id = ?`,
    [quiz_id]
  );

  let correct = 0;
  questions.forEach(q => {
    const ans = answers.find(a => a.question_id === q.id);
    if (ans && ans.selected_answer === q.correct_answer) correct++;
  });

  const score = (correct / questions.length) * 100;

  await db.query(
    'INSERT INTO quiz_attempts (student_id,quiz_id,score,correct,total) VALUES (?,?,?,?,?)',
    [req.user.id, quiz_id, score, correct, questions.length]
  );

  // Return with correct answers
  const correctAnswers = {};
  questions.forEach(q => { correctAnswers[q.id] = q.correct_answer; });

  res.json({ score, correct, total: questions.length, correct_answers: correctAnswers });
}));

// POST /api/daily-quiz  – admin creates quiz
router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const { quiz_date, question_ids } = req.body;
  if (!quiz_date || !Array.isArray(question_ids))
    return res.status(400).json({ message: 'quiz_date and question_ids required' });

  const [result] = await db.query('INSERT INTO daily_quiz (quiz_date) VALUES (?)', [quiz_date]);
  const quizId   = result.insertId;
  const rows     = question_ids.map((qid, i) => [quizId, qid, i + 1]);
  await db.query('INSERT INTO daily_quiz_questions (quiz_id,question_id,sort_order) VALUES ?', [rows]);
  res.status(201).json({ id: quizId, message: 'Quiz created' });
}));

module.exports = router;
