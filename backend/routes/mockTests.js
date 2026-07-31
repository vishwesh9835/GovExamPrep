const router       = require('express').Router();
const db           = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

/* ─── PUBLIC / STUDENT ─────────────────────────────────────── */

// GET /api/mock-tests  – list published tests
router.get('/', protect, asyncHandler(async (req, res) => {
  const { category } = req.query;
  let sql = `
    SELECT mt.*,
           COUNT(mtq.id) AS question_count
    FROM   mock_tests mt
    LEFT JOIN mock_test_questions mtq ON mtq.test_id = mt.id
    WHERE  mt.is_published = 1
  `;
  const params = [];
  if (category) { sql += ' AND mt.category=?'; params.push(category); }
  sql += ' GROUP BY mt.id ORDER BY mt.created_at DESC';
  const [rows] = await db.query(sql, params);
  res.json(rows);
}));

// GET /api/mock-tests/admin/all
router.get('/admin/all', protect, adminOnly, asyncHandler(async (_req, res) => {
  const [rows] = await db.query(
    `SELECT mt.*, COUNT(mtq.id) AS question_count
     FROM mock_tests mt
     LEFT JOIN mock_test_questions mtq ON mtq.test_id = mt.id
     GROUP BY mt.id ORDER BY mt.created_at DESC`
  );
  res.json(rows);
}));

// GET /api/mock-tests/:id  – single test with questions (no answers)
router.get('/:id', protect, asyncHandler(async (req, res) => {
  const [test] = await db.query('SELECT * FROM mock_tests WHERE id=?', [req.params.id]);
  if (!test.length) return res.status(404).json({ message: 'Test not found' });

  const [questions] = await db.query(
    `SELECT q.id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d,
            q.subject, q.topic, q.difficulty, mtq.sort_order
     FROM   mock_test_questions mtq
     JOIN   questions q ON q.id = mtq.question_id
     WHERE  mtq.test_id = ?
     ORDER  BY mtq.sort_order`,
    [req.params.id]
  );
  res.json({ ...test[0], questions });
}));

// POST /api/mock-tests/:id/submit  – save attempt
router.post('/:id/submit', protect, asyncHandler(async (req, res) => {
  const { answers, time_taken } = req.body;
  // answers = [{ question_id, selected_answer }]

  // fetch correct answers for this test
  const [questions] = await db.query(
    `SELECT q.id, q.correct_answer, q.subject
     FROM   mock_test_questions mtq
     JOIN   questions q ON q.id = mtq.question_id
     WHERE  mtq.test_id = ?`,
    [req.params.id]
  );

  const [test] = await db.query(
    'SELECT negative_marking, negative_mark_value FROM mock_tests WHERE id=?',
    [req.params.id]
  );
  if (!test.length) return res.status(404).json({ message: 'Test not found' });

  const { negative_marking, negative_mark_value } = test[0];

  // Build a lookup map
  const correctMap = {};
  questions.forEach(q => { correctMap[q.id] = q.correct_answer; });

  let correct = 0, wrong = 0, unanswered = 0;
  let score   = 0;

  const answerRows = questions.map(q => {
    const submitted = answers.find(a => a.question_id === q.id);
    if (!submitted || submitted.selected_answer === null || submitted.selected_answer === undefined) {
      unanswered++;
      return [0, q.id, null, 0];
    }
    const isCorrect = submitted.selected_answer === correctMap[q.id];
    if (isCorrect) { correct++; score += 1; }
    else           { wrong++;   if (negative_marking) score -= Number(negative_mark_value); }
    return [0, q.id, submitted.selected_answer, isCorrect ? 1 : 0];
  });

  // Insert attempt
  const [attemptResult] = await db.query(
    'INSERT INTO attempts (student_id,test_id,score,correct,wrong,unanswered,time_taken) VALUES (?,?,?,?,?,?,?)',
    [req.user.id, req.params.id, Math.max(0, score), correct, wrong, unanswered, time_taken || 0]
  );
  const attemptId = attemptResult.insertId;

  // Insert answers
  if (answerRows.length) {
    const rows = answerRows.map(r => [attemptId, r[1], r[2], r[3]]);
    await db.query(
      'INSERT INTO attempt_answers (attempt_id,question_id,selected_answer,is_correct) VALUES ?',
      [rows]
    );
  }

  // Return result with correct answers for review
  const correctAnswers = {};
  questions.forEach(q => { correctAnswers[q.id] = q.correct_answer; });

  res.json({
    attempt_id: attemptId,
    score: Math.max(0, score),
    correct, wrong, unanswered,
    total: questions.length,
    correct_answers: correctAnswers,
  });
}));

// GET /api/mock-tests/:id/attempt/:attemptId  – review
router.get('/:id/attempt/:attemptId', protect, asyncHandler(async (req, res) => {
  const [attempt] = await db.query(
    'SELECT * FROM attempts WHERE id=? AND student_id=?',
    [req.params.attemptId, req.user.id]
  );
  if (!attempt.length) return res.status(404).json({ message: 'Attempt not found' });

  const [answers] = await db.query(
    `SELECT aa.*, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d,
            q.correct_answer, q.explanation, q.subject, q.topic
     FROM   attempt_answers aa
     JOIN   questions q ON q.id = aa.question_id
     WHERE  aa.attempt_id = ?`,
    [req.params.attemptId]
  );
  res.json({ ...attempt[0], answers });
}));

/* ─── ADMIN ─────────────────────────────────────────────────── */

// POST /api/mock-tests (admin)
router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const { test_name, category, description, time_limit, negative_marking,
          negative_mark_value, question_ids } = req.body;
  if (!test_name || !category || !time_limit)
    return res.status(400).json({ message: 'Required fields missing' });

  const [result] = await db.query(
    `INSERT INTO mock_tests
      (test_name,category,description,time_limit,negative_marking,negative_mark_value,created_by)
     VALUES (?,?,?,?,?,?,?)`,
    [test_name, category, description, time_limit,
     negative_marking ? 1 : 0, negative_mark_value || 0.25, req.user.id]
  );
  const testId = result.insertId;

  if (Array.isArray(question_ids) && question_ids.length) {
    const rows = question_ids.map((qid, i) => [testId, qid, i + 1]);
    await db.query(
      'INSERT INTO mock_test_questions (test_id,question_id,sort_order) VALUES ?',
      [rows]
    );
  }
  res.status(201).json({ id: testId, message: 'Test created' });
}));

// PATCH /api/mock-tests/:id/publish (admin)
router.patch('/:id/publish', protect, adminOnly, asyncHandler(async (req, res) => {
  const { is_published } = req.body;
  await db.query('UPDATE mock_tests SET is_published=? WHERE id=?',
    [is_published ? 1 : 0, req.params.id]);
  res.json({ message: `Test ${is_published ? 'published' : 'unpublished'}` });
}));

// PUT /api/mock-tests/:id (admin)
router.put('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const { test_name, category, description, time_limit, negative_marking, negative_mark_value } = req.body;
  await db.query(
    `UPDATE mock_tests SET test_name=?,category=?,description=?,
     time_limit=?,negative_marking=?,negative_mark_value=? WHERE id=?`,
    [test_name, category, description, time_limit,
     negative_marking ? 1 : 0, negative_mark_value, req.params.id]
  );
  res.json({ message: 'Test updated' });
}));

// DELETE /api/mock-tests/:id (admin)
router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  await db.query('DELETE FROM mock_tests WHERE id=?', [req.params.id]);
  res.json({ message: 'Test deleted' });
}));

// POST /api/mock-tests/:id/questions  – add questions to test (admin)
router.post('/:id/questions', protect, adminOnly, asyncHandler(async (req, res) => {
  const { question_ids } = req.body;
  if (!Array.isArray(question_ids)) return res.status(400).json({ message: 'question_ids must be array' });

  // get current max sort_order
  const [maxRow] = await db.query(
    'SELECT COALESCE(MAX(sort_order),0) AS mx FROM mock_test_questions WHERE test_id=?',
    [req.params.id]
  );
  let order = maxRow[0].mx;
  const rows = question_ids.map(qid => [req.params.id, qid, ++order]);
  await db.query(
    'INSERT IGNORE INTO mock_test_questions (test_id,question_id,sort_order) VALUES ?',
    [rows]
  );
  res.json({ message: `${rows.length} questions added` });
}));

// DELETE /api/mock-tests/:id/questions/:qid (admin)
router.delete('/:id/questions/:qid', protect, adminOnly, asyncHandler(async (req, res) => {
  await db.query(
    'DELETE FROM mock_test_questions WHERE test_id=? AND question_id=?',
    [req.params.id, req.params.qid]
  );
  res.json({ message: 'Question removed from test' });
}));

module.exports = router;
