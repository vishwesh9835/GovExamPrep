const router       = require('express').Router();
const bcrypt       = require('bcryptjs');
const jwt          = require('jsonwebtoken');
const db           = require('../config/db');
const { protect }  = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

const sign = (user) =>
  jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// POST /api/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: 'All fields required' });

  const [exists] = await db.query('SELECT id FROM users WHERE email=?', [email]);
  if (exists.length) return res.status(409).json({ message: 'Email already registered' });

  const hash = await bcrypt.hash(password, 10);
  const [result] = await db.query(
    'INSERT INTO users (name,email,password,role) VALUES (?,?,?,\"student\")',
    [name.trim(), email.toLowerCase(), hash]
  );
  const user = { id: result.insertId, name, email, role: 'student' };
  res.status(201).json({ token: sign(user), user });
}));

// POST /api/auth/login
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password required' });

  const [rows] = await db.query('SELECT * FROM users WHERE email=?', [email.toLowerCase()]);
  if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });

  const user  = rows[0];
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });

  // update last login
  await db.query('UPDATE users SET updated_at=NOW() WHERE id=?', [user.id]);

  const { password: _, ...safeUser } = user;
  res.json({ token: sign(safeUser), user: safeUser });
}));

// GET /api/auth/me
router.get('/me', protect, asyncHandler(async (req, res) => {
  const [rows] = await db.query(
    'SELECT id,name,email,role,avatar_url,created_at FROM users WHERE id=?',
    [req.user.id]
  );
  if (!rows.length) return res.status(404).json({ message: 'User not found' });
  res.json({ user: rows[0] });
}));

// PUT /api/auth/profile
router.put('/profile', protect, asyncHandler(async (req, res) => {
  const { name, avatar_url } = req.body;
  await db.query('UPDATE users SET name=?, avatar_url=? WHERE id=?',
    [name, avatar_url, req.user.id]);
  res.json({ message: 'Profile updated' });
}));

// GET /api/auth/notifications
router.get('/notifications', protect, asyncHandler(async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM notifications WHERE user_id=? OR user_id IS NULL ORDER BY created_at DESC LIMIT 20',
    [req.user.id]
  );
  res.json(rows);
}));

// PATCH /api/auth/notifications/:id/read
router.patch('/notifications/:id/read', protect, asyncHandler(async (req, res) => {
  await db.query('UPDATE notifications SET is_read=1 WHERE id=?', [req.params.id]);
  res.json({ message: 'Marked as read' });
}));

module.exports = router;
