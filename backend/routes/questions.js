const router       = require('express').Router();
const db           = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/questions
router.get('/', protect, asyncHandler(async (req, res) => {
  const { subject, difficulty, exam_category, search, page = 1, limit = 20 } = req.query;
  let sql = 'SELECT * FROM questions WHERE 1=1';
  const params = [];
  if (subject)       { sql += ' AND subject=?';           params.push(subject); }
  if (difficulty)    { sql += ' AND difficulty=?';        params.push(difficulty); }
  if (exam_category) { sql += ' AND exam_category=?';    params.push(exam_category); }
  if (search)        { sql += ' AND question_text LIKE ?';params.push(`%${search}%`); }
  const offset = (Number(page) - 1) * Number(limit);
  sql += ` ORDER BY id DESC LIMIT ${Number(limit)} OFFSET ${offset}`;
  const [rows] = await db.query(sql, params);

  // count total (re-use same filters)
  let countSql = 'SELECT COUNT(*) AS total FROM questions WHERE 1=1';
  if (subject)       countSql += ' AND subject=?';
  if (difficulty)    countSql += ' AND difficulty=?';
  if (exam_category) countSql += ' AND exam_category=?';
  if (search)        countSql += ' AND question_text LIKE ?';
  const [countRows] = await db.query(countSql, params);
  res.json({ data: rows, total: countRows[0].total, page: Number(page), limit: Number(limit) });
}));

// GET /api/questions/subjects  – distinct subjects list
router.get('/subjects', protect, asyncHandler(async (_req, res) => {
  const [rows] = await db.query('SELECT DISTINCT subject FROM questions ORDER BY subject');
  res.json(rows.map(r => r.subject));
}));

// GET /api/questions/:id
router.get('/:id', protect, asyncHandler(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM questions WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Not found' });
  res.json(rows[0]);
}));

// POST /api/questions (admin)
router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const { subject, topic, difficulty, question_text, option_a, option_b,
          option_c, option_d, correct_answer, explanation, exam_category } = req.body;
  if (!subject || !question_text || !option_a || !option_b || !option_c || !option_d)
    return res.status(400).json({ message: 'Required fields missing' });

  const [result] = await db.query(
    `INSERT INTO questions
      (subject,topic,difficulty,question_text,option_a,option_b,option_c,option_d,
       correct_answer,explanation,exam_category,created_by)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [subject, topic, difficulty||'medium', question_text, option_a, option_b,
     option_c, option_d, correct_answer, explanation, exam_category, req.user.id]
  );
  res.status(201).json({ id: result.insertId, message: 'Question created' });
}));

// PUT /api/questions/:id (admin)
router.put('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const { subject, topic, difficulty, question_text, option_a, option_b,
          option_c, option_d, correct_answer, explanation, exam_category } = req.body;
  await db.query(
    `UPDATE questions SET subject=?,topic=?,difficulty=?,question_text=?,
     option_a=?,option_b=?,option_c=?,option_d=?,correct_answer=?,
     explanation=?,exam_category=? WHERE id=?`,
    [subject, topic, difficulty, question_text, option_a, option_b,
     option_c, option_d, correct_answer, explanation, exam_category, req.params.id]
  );
  res.json({ message: 'Question updated' });
}));

// DELETE /api/questions/:id (admin)
router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  await db.query('DELETE FROM questions WHERE id=?', [req.params.id]);
  res.json({ message: 'Question deleted' });
}));

// POST /api/questions/bulk (admin)
router.post('/bulk', protect, adminOnly, asyncHandler(async (req, res) => {
  const { questions } = req.body;
  if (!Array.isArray(questions) || !questions.length)
    return res.status(400).json({ message: 'Send an array of questions' });

  const rows = questions.map(q => [
    q.subject, q.topic, q.difficulty||'medium', q.question_text,
    q.option_a, q.option_b, q.option_c, q.option_d,
    q.correct_answer, q.explanation, q.exam_category, req.user.id
  ]);
  await db.query(
    `INSERT INTO questions
      (subject,topic,difficulty,question_text,option_a,option_b,option_c,option_d,
       correct_answer,explanation,exam_category,created_by)
     VALUES ?`,
    [rows]
  );
  res.status(201).json({ message: `${rows.length} questions added` });
}));

module.exports = router;
