const router       = require('express').Router();
const db           = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/exams  (public)
router.get('/', asyncHandler(async (req, res) => {
  const { category, status, search } = req.query;
  let sql = 'SELECT * FROM exams WHERE 1=1';
  const params = [];
  if (category) { sql += ' AND category=?';       params.push(category); }
  if (status)   { sql += ' AND status=?';         params.push(status); }
  if (search)   { sql += ' AND exam_name LIKE ?'; params.push(`%${search}%`); }
  sql += ' ORDER BY exam_date ASC';
  const [rows] = await db.query(sql, params);
  res.json(rows);
}));

// GET /api/exams/:id (public)
router.get('/:id', asyncHandler(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM exams WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Exam not found' });
  res.json(rows[0]);
}));

// POST /api/exams (admin)
router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const { exam_name, category, description, exam_date, application_last_date,
          status, official_url, total_marks, total_questions, duration_minutes } = req.body;
  if (!exam_name || !category || !exam_date || !application_last_date)
    return res.status(400).json({ message: 'Required fields missing' });

  const [result] = await db.query(
    `INSERT INTO exams
      (exam_name,category,description,exam_date,application_last_date,
       status,official_url,total_marks,total_questions,duration_minutes,created_by)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [exam_name, category, description, exam_date, application_last_date,
     status||'upcoming', official_url, total_marks||100, total_questions||100,
     duration_minutes||120, req.user.id]
  );
  res.status(201).json({ id: result.insertId, message: 'Exam created' });
}));

// PUT /api/exams/:id (admin)
router.put('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const { exam_name, category, description, exam_date, application_last_date,
          status, official_url, total_marks, total_questions, duration_minutes } = req.body;
  await db.query(
    `UPDATE exams SET exam_name=?,category=?,description=?,exam_date=?,
     application_last_date=?,status=?,official_url=?,total_marks=?,
     total_questions=?,duration_minutes=? WHERE id=?`,
    [exam_name, category, description, exam_date, application_last_date,
     status, official_url, total_marks, total_questions, duration_minutes, req.params.id]
  );
  res.json({ message: 'Exam updated' });
}));

// DELETE /api/exams/:id (admin)
router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  await db.query('DELETE FROM exams WHERE id=?', [req.params.id]);
  res.json({ message: 'Exam deleted' });
}));

module.exports = router;
