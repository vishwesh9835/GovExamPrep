require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const helmet      = require('helmet');
const rateLimit   = require('express-rate-limit');

const app = express();

/* ── Global async error wrapper ─────────────────────────────── */
// Catches unhandled promise rejections in async route handlers
// and forwards them to Express's global error handler.
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
// Make available globally so routes can import if needed
app.set('asyncWrap', wrap);

/* ── Middleware ─────────────────────────────────────────────── */
app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:8080').split(',').map(o => o.trim());
app.use(cors({
  origin: (origin, cb) => {
    // allow server-to-server / curl (no origin) or listed origins
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: ${origin} not allowed`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting – 200 requests / 15 min per IP
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

/* ── Routes ─────────────────────────────────────────────────── */
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/exams',       require('./routes/exams'));
app.use('/api/questions',   require('./routes/questions'));
app.use('/api/mock-tests',  require('./routes/mockTests'));
app.use('/api/analytics',   require('./routes/analytics'));
app.use('/api/daily-quiz',  require('./routes/dailyQuiz'));
app.use('/api/papers',      require('./routes/papers'));
app.use('/api/users',       require('./routes/users'));

/* ── Health check ───────────────────────────────────────────── */
app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', time: new Date().toISOString() })
);

/* ── Global error handler ───────────────────────────────────── */
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

/* ── Start ───────────────────────────────────────────────────── */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀  GovExam API running on PORT ${PORT}  [${process.env.NODE_ENV || 'development'}]\n`);
});
