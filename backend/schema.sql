-- ============================================================
-- GovExam Prep Portal - MySQL Schema
-- Run: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS govexam_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE govexam_db;

-- ── USERS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  role        ENUM('student','admin') DEFAULT 'student',
  avatar_url  VARCHAR(255) DEFAULT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role  (role)
);

-- ── EXAMS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS exams (
  id                    INT AUTO_INCREMENT PRIMARY KEY,
  exam_name             VARCHAR(200) NOT NULL,
  category              VARCHAR(50)  NOT NULL,
  description           TEXT,
  exam_date             DATE         NOT NULL,
  application_last_date DATE         NOT NULL,
  status                ENUM('upcoming','ongoing','completed') DEFAULT 'upcoming',
  official_url          VARCHAR(255) DEFAULT NULL,
  total_marks           INT          DEFAULT 100,
  total_questions       INT          DEFAULT 100,
  duration_minutes      INT          DEFAULT 120,
  created_by            INT          DEFAULT NULL,
  created_at            TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_category (category),
  INDEX idx_status   (status)
);

-- ── QUESTIONS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS questions (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  subject        VARCHAR(100) NOT NULL,
  topic          VARCHAR(150) NOT NULL,
  difficulty     ENUM('easy','medium','hard') DEFAULT 'medium',
  question_text  TEXT        NOT NULL,
  option_a       VARCHAR(500) NOT NULL,
  option_b       VARCHAR(500) NOT NULL,
  option_c       VARCHAR(500) NOT NULL,
  option_d       VARCHAR(500) NOT NULL,
  correct_answer TINYINT     NOT NULL COMMENT '0=A,1=B,2=C,3=D',
  explanation    TEXT        DEFAULT NULL,
  exam_category  VARCHAR(50) DEFAULT NULL,
  created_by     INT         DEFAULT NULL,
  created_at     TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_subject    (subject),
  INDEX idx_difficulty (difficulty),
  INDEX idx_category   (exam_category)
);

-- ── MOCK TESTS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mock_tests (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  test_name           VARCHAR(200) NOT NULL,
  category            VARCHAR(50)  NOT NULL,
  description         TEXT         DEFAULT NULL,
  time_limit          INT          NOT NULL COMMENT 'in minutes',
  negative_marking    TINYINT(1)   DEFAULT 0,
  negative_mark_value DECIMAL(4,2) DEFAULT 0.25,
  is_published        TINYINT(1)   DEFAULT 0,
  created_by          INT          DEFAULT NULL,
  created_at          TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_category  (category),
  INDEX idx_published (is_published)
);

-- ── MOCK TEST QUESTIONS (junction) ──────────────────────────
CREATE TABLE IF NOT EXISTS mock_test_questions (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  test_id      INT NOT NULL,
  question_id  INT NOT NULL,
  sort_order   INT DEFAULT 0,
  FOREIGN KEY (test_id)     REFERENCES mock_tests(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id)  ON DELETE CASCADE,
  UNIQUE KEY uq_test_question (test_id, question_id)
);

-- ── ATTEMPTS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attempts (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  student_id   INT          NOT NULL,
  test_id      INT          NOT NULL,
  score        DECIMAL(6,2) DEFAULT 0,
  correct      INT          DEFAULT 0,
  wrong        INT          DEFAULT 0,
  unanswered   INT          DEFAULT 0,
  time_taken   INT          DEFAULT 0 COMMENT 'in seconds',
  completed_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id)       ON DELETE CASCADE,
  FOREIGN KEY (test_id)    REFERENCES mock_tests(id)  ON DELETE CASCADE,
  INDEX idx_student (student_id),
  INDEX idx_test    (test_id)
);

-- ── ATTEMPT ANSWERS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attempt_answers (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  attempt_id      INT     NOT NULL,
  question_id     INT     NOT NULL,
  selected_answer TINYINT DEFAULT NULL COMMENT 'NULL=skipped',
  is_correct      TINYINT(1) DEFAULT 0,
  FOREIGN KEY (attempt_id)  REFERENCES attempts(id)  ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- ── DAILY QUIZ ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS daily_quiz (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  quiz_date  DATE      NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_date (quiz_date)
);

CREATE TABLE IF NOT EXISTS daily_quiz_questions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  quiz_id     INT NOT NULL,
  question_id INT NOT NULL,
  sort_order  INT DEFAULT 0,
  FOREIGN KEY (quiz_id)     REFERENCES daily_quiz(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id)  ON DELETE CASCADE
);

-- ── QUIZ ATTEMPTS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT          NOT NULL,
  quiz_id    INT          NOT NULL,
  score      DECIMAL(5,2) DEFAULT 0,
  correct    INT          DEFAULT 0,
  total      INT          DEFAULT 0,
  taken_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id)       ON DELETE CASCADE,
  FOREIGN KEY (quiz_id)    REFERENCES daily_quiz(id)  ON DELETE CASCADE,
  UNIQUE KEY uq_student_quiz (student_id, quiz_id)
);

-- ── PREVIOUS PAPERS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS previous_papers (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  exam_name  VARCHAR(200) NOT NULL,
  year       YEAR         NOT NULL,
  category   VARCHAR(50)  NOT NULL,
  file_url   VARCHAR(500) DEFAULT NULL,
  created_by INT          DEFAULT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_category (category),
  INDEX idx_year     (year)
);

-- ── NOTIFICATIONS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT          DEFAULT NULL COMMENT 'NULL = broadcast to all',
  title      VARCHAR(200) NOT NULL,
  message    TEXT         NOT NULL,
  type       ENUM('exam','test','deadline','general') DEFAULT 'general',
  is_read    TINYINT(1)   DEFAULT 0,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user   (user_id),
  INDEX idx_is_read (is_read)
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Admin user  (password: admin123)
INSERT INTO users (name, email, password, role) VALUES
('Admin User',  'admin@govexam.com', '$2b$10$rOzJqK1v8J9K2mXuL3N5OebGqhQn7iFpPvWz6xYdRlT4sIhXcMaJu', 'admin'),
('Rahul Kumar', 'rahul@test.com',    '$2b$10$rOzJqK1v8J9K2mXuL3N5OebGqhQn7iFpPvWz6xYdRlT4sIhXcMaJu', 'student'),
('Priya Sharma','priya@test.com',    '$2b$10$rOzJqK1v8J9K2mXuL3N5OebGqhQn7iFpPvWz6xYdRlT4sIhXcMaJu', 'student'),
('Ananya Patel','ananya@test.com',   '$2b$10$rOzJqK1v8J9K2mXuL3N5OebGqhQn7iFpPvWz6xYdRlT4sIhXcMaJu', 'student');
-- NOTE: All passwords above are hashed 'admin123' — change before production!

-- Exams
INSERT INTO exams (exam_name, category, description, exam_date, application_last_date, status, total_marks, total_questions, duration_minutes) VALUES
('UPSC Civil Services 2026',  'UPSC',     'Union Public Service Commission Civil Services Examination', '2026-06-18', '2026-04-15', 'upcoming',  500, 250, 600),
('SSC CGL 2026',              'SSC',      'Staff Selection Commission Combined Graduate Level',          '2026-05-10', '2026-03-20', 'upcoming',  200, 100, 120),
('GATE 2026 - CSE',           'GATE',     'Graduate Aptitude Test in Engineering - Computer Science',   '2026-02-08', '2026-01-15', 'completed', 100,  65, 180),
('IBPS PO 2026',              'Banking',  'IBPS Probationary Officer Recruitment',                      '2026-07-20', '2026-05-01', 'upcoming',  100, 100, 120),
('RRB NTPC 2026',             'Railway',  'Railway Recruitment Board Non-Technical Popular Categories', '2026-08-15', '2026-04-30', 'upcoming',  100, 100, 120),
('ESE 2026',                  'ESE',      'Engineering Services Examination',                           '2026-06-25', '2026-03-30', 'upcoming',  500, 200, 360),
('MPPSC 2026',                'State PSC','Madhya Pradesh Public Service Commission',                   '2026-07-05', '2026-04-10', 'upcoming',  200, 100, 120);

-- Questions (10 starter questions)
INSERT INTO questions (subject, topic, difficulty, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, exam_category) VALUES
('General Knowledge','Indian Polity',    'medium','Which article of the Indian Constitution deals with the Right to Equality?','Article 12','Article 14','Article 19','Article 21', 1,'Article 14 guarantees equality before law and equal protection of law.','UPSC'),
('Mathematics',      'Arithmetic',       'easy',  'If the ratio of two numbers is 3:5 and their sum is 80, find the larger number.','30','40','50','60',                          2,'5/8 × 80 = 50','SSC'),
('English',          'Vocabulary',       'easy',  'Choose the correct synonym of "Benevolent":','Cruel','Kind','Angry','Lazy',                                                    1,'Benevolent means well-meaning and kindly.','SSC'),
('General Knowledge','Geography',        'medium','Which is the longest river in India?','Yamuna','Godavari','Ganga','Brahmaputra',                                                2,'The Ganga is the longest river flowing entirely within India at 2525 km.','UPSC'),
('Reasoning',        'Logical Reasoning','hard',  'Complete the series: 2, 6, 12, 20, 30, ?','40','42','44','46',                                                                1,'Differences: 4,6,8,10,12. So 30+12=42.','SSC'),
('General Knowledge','Indian History',   'medium','Who was the first Governor-General of independent India?','Lord Mountbatten','C. Rajagopalachari','Dr. Rajendra Prasad','Jawaharlal Nehru',0,'Lord Mountbatten served Aug 1947 to June 1948.','UPSC'),
('Mathematics',      'Percentage',       'easy',  'A student scores 280 out of 400. What is the percentage?','60%','65%','70%','75%',                                             2,'(280/400)×100 = 70%','SSC'),
('General Knowledge','Science',          'easy',  'Which gas is most abundant in the Earth atmosphere?','Oxygen','Carbon Dioxide','Nitrogen','Hydrogen',                          2,'Nitrogen makes up about 78% of the atmosphere.','UPSC'),
('Banking Awareness','Stock Market',     'hard',  'What does SENSEX stand for?','Sensitive Index','Sensitive Exchange','Stock Exchange Index','Stock Sensitivity Exchange',       0,'SENSEX = Sensitive Index of BSE.','Banking'),
('Computer Science', 'Data Structures',  'medium','Which data structure uses LIFO order?','Queue','Stack','Tree','Graph',                                                         1,'Stack uses Last In First Out (LIFO) principle.','GATE');

-- Mock tests
INSERT INTO mock_tests (test_name, category, description, time_limit, negative_marking, negative_mark_value, is_published) VALUES
('UPSC Prelims Mock Test 1',    'UPSC',    'Full-length UPSC preliminary mock exam', 20, 1, 0.33, 1),
('SSC CGL Tier-1 Practice',     'SSC',     'Complete SSC CGL Tier-1 simulator',      15, 1, 0.25, 1),
('Banking Aptitude Test',        'Banking', 'IBPS PO aptitude & reasoning test',      15, 0, 0.00, 1),
('GATE CSE Mock',                'GATE',    'GATE Computer Science practice test',    30, 1, 0.33, 1),
('Railway NTPC General Awareness','Railway','RRB NTPC GA section test',              10, 0, 0.00, 1);

-- Link questions to mock tests (use all 10 questions per test)
INSERT INTO mock_test_questions (test_id, question_id, sort_order) VALUES
(1,1,1),(1,2,2),(1,3,3),(1,4,4),(1,5,5),(1,6,6),(1,7,7),(1,8,8),(1,9,9),(1,10,10),
(2,1,1),(2,2,2),(2,3,3),(2,4,4),(2,5,5),(2,6,6),(2,7,7),(2,8,8),(2,9,9),(2,10,10),
(3,1,1),(3,2,2),(3,3,3),(3,4,4),(3,5,5),(3,6,6),(3,7,7),(3,8,8),(3,9,9),(3,10,10),
(4,1,1),(4,2,2),(4,3,3),(4,4,4),(4,5,5),(4,6,6),(4,7,7),(4,8,8),(4,9,9),(4,10,10),
(5,1,1),(5,2,2),(5,3,3),(5,4,4),(5,5,5),(5,6,6),(5,7,7),(5,8,8),(5,9,9),(5,10,10);

-- Today's daily quiz
INSERT INTO daily_quiz (quiz_date) VALUES (CURDATE());
INSERT INTO daily_quiz_questions (quiz_id, question_id, sort_order) VALUES
(1,1,1),(1,2,2),(1,3,3),(1,4,4),(1,5,5),(1,6,6),(1,7,7),(1,8,8),(1,9,9),(1,10,10);

-- Previous papers
INSERT INTO previous_papers (exam_name, year, category, file_url) VALUES
('UPSC Prelims',    2025, 'UPSC',    NULL),
('UPSC Prelims',    2024, 'UPSC',    NULL),
('SSC CGL Tier-1',  2025, 'SSC',     NULL),
('SSC CGL Tier-1',  2024, 'SSC',     NULL),
('GATE CSE',        2025, 'GATE',    NULL),
('IBPS PO',         2025, 'Banking', NULL),
('RRB NTPC',        2024, 'Railway', NULL),
('ESE Paper-1',     2025, 'ESE',     NULL);

-- Notifications
INSERT INTO notifications (user_id, title, message, type) VALUES
(NULL, 'New Exam Added',       'UPSC Civil Services 2026 exam has been added. Check the schedule!', 'exam'),
(NULL, 'Mock Test Available',  'New SSC CGL Mock Test is now available for practice.',               'test'),
(NULL, 'Application Deadline', 'SSC CGL 2026 application deadline is in 14 days!',                  'deadline');
