/* ── papers.js ── */
const router       = require('express').Router();
const db           = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

router.get('/', protect, asyncHandler(async (req, res) => {
  const { category, year } = req.query;
  let sql = 'SELECT * FROM previous_papers WHERE 1=1';
  const params = [];
  if (category) { sql += ' AND category=?'; params.push(category); }
  if (year)     { sql += ' AND year=?';     params.push(year); }
  sql += ' ORDER BY year DESC, exam_name ASC';
  const [rows] = await db.query(sql, params);
  res.json(rows);
}));

router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const { exam_name, year, category, file_url } = req.body;
  if (!exam_name || !year || !category)
    return res.status(400).json({ message: 'Required fields missing' });
  const [result] = await db.query(
    'INSERT INTO previous_papers (exam_name,year,category,file_url,created_by) VALUES (?,?,?,?,?)',
    [exam_name, year, category, file_url, req.user.id]
  );
  res.status(201).json({ id: result.insertId, message: 'Paper added' });
}));

router.put('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const { exam_name, year, category, file_url } = req.body;
  await db.query(
    'UPDATE previous_papers SET exam_name=?,year=?,category=?,file_url=? WHERE id=?',
    [exam_name, year, category, file_url, req.params.id]
  );
  res.json({ message: 'Paper updated' });
}));

router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  await db.query('DELETE FROM previous_papers WHERE id=?', [req.params.id]);
  res.json({ message: 'Paper deleted' });
}));

module.exports = router;
