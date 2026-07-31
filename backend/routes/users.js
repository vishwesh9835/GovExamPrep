const router       = require('express').Router();
const db           = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/users  – all users (admin)
router.get('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const { search, role, page = 1, limit = 20 } = req.query;
  let sql = 'SELECT id,name,email,role,avatar_url,created_at FROM users WHERE 1=1';
  const params = [];
  if (role)   { sql += ' AND role=?';         params.push(role); }
  if (search) { sql += ' AND (name LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  const offset = (Number(page) - 1) * Number(limit);
  sql += ` ORDER BY created_at DESC LIMIT ${Number(limit)} OFFSET ${offset}`;
  const [rows] = await db.query(sql, params);
  const [[count]] = await db.query('SELECT COUNT(*) AS total FROM users');
  res.json({ data: rows, total: count.total });
}));

// GET /api/users/:id  – student detail with stats (admin)
router.get('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const [user] = await db.query(
    'SELECT id,name,email,role,created_at FROM users WHERE id=?',
    [req.params.id]
  );
  if (!user.length) return res.status(404).json({ message: 'User not found' });

  const [stats] = await db.query(
    `SELECT COUNT(*) AS attempts, COALESCE(AVG(score),0) AS avg_score,
            COALESCE(MAX(score),0) AS best_score
     FROM attempts WHERE student_id=?`,
    [req.params.id]
  );
  res.json({ ...user[0], stats: stats[0] });
}));

// DELETE /api/users/:id (admin)
router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  if (req.params.id == req.user.id)
    return res.status(400).json({ message: 'Cannot delete yourself' });
  await db.query('DELETE FROM users WHERE id=?', [req.params.id]);
  res.json({ message: 'User deleted' });
}));

module.exports = router;
