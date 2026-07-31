# 🎓 GovExam Prep Portal 

A full-stack **MySQL + Express + React** web application for government exam preparation.  
Covers UPSC · SSC · GATE · ESE · Banking · Railway · State PSC.

---

## 🏗️ Tech Stack

| Layer      | Tech |
|------------|------|
| Frontend   | React 18 (JavaScript), Vite, Tailwind CSS, Recharts, Lucide |
| Backend    | Node.js, Express.js |
| Database   | **MySQL** (via `mysql2`) |
| Auth       | JWT (`jsonwebtoken`) + `bcryptjs` |
| Charts     | Recharts (Area, Bar, Radar) |

---

## 📁 Project Structure

```
govexam-v2/
├── backend/                   ← Express API
│   ├── config/db.js           ← MySQL pool
│   ├── middleware/auth.js     ← JWT protect / adminOnly
│   ├── routes/
│   │   ├── auth.js            ← register, login, profile, notifications
│   │   ├── exams.js           ← CRUD exams
│   │   ├── questions.js       ← CRUD + bulk upload
│   │   ├── mockTests.js       ← create, submit attempt, review
│   │   ├── analytics.js       ← student stats, leaderboard, admin dashboard
│   │   ├── dailyQuiz.js       ← today's quiz, submit
│   │   ├── papers.js          ← previous year papers
│   │   └── users.js           ← admin user management
│   ├── server.js
│   ├── schema.sql             ← ⚡ Run this first!
│   └── package.json
│
├── src/                       ← React frontend
│   ├── contexts/AuthContext.jsx
│   ├── lib/api.js             ← Axios services (authService, testService …)
│   ├── components/Navbar.jsx
│   └── pages/
│       ├── Landing.jsx
│       ├── Login.jsx / Register.jsx
│       ├── StudentDashboard.jsx
│       ├── MockTests.jsx
│       ├── MockTestAttempt.jsx   ← real timer, palette, auto-submit
│       ├── DailyQuiz.jsx
│       ├── Performance.jsx       ← Recharts Area + Bar + Radar
│       ├── Leaderboard.jsx
│       ├── ExamSchedule.jsx
│       ├── PreviousPapers.jsx
│       ├── AdminDashboard.jsx    ← real charts + recent attempts
│       ├── AdminExams.jsx
│       ├── AdminQuestions.jsx    ← paginated, search, modal CRUD
│       ├── AdminMockTests.jsx    ← publish/unpublish toggle
│       └── AdminUsers.jsx
│
├── index.html
├── vite.config.js             ← proxies /api → localhost:5000
├── tailwind.config.js
└── package.json
```

---

## ⚡ Quick Setup (5 minutes)

### Step 1 — MySQL database

```bash
mysql -u root -p < backend/schema.sql
```

This creates `govexam_db` with all tables and seed data (exams, questions, mock tests, users).

---

### Step 2 — Backend

```bash
cd backend
npm install

# Create env file
cp .env.example .env
# Edit .env — set DB_PASSWORD to your MySQL root password

npm run dev        # starts on http://localhost:5000
```

---

### Step 3 — Frontend

```bash
# From project root
npm install
npm run dev        # starts on http://localhost:8080
```

---

## 🔑 Demo Credentials

| Role    | Email                   | Password   |
|---------|-------------------------|------------|
| Student | rahul@test.com          | admin123   |
| Student | priya@test.com          | admin123   |
| Admin   | admin@govexam.com       | admin123   |

---

## 🗄️ MySQL Tables

| Table                    | Purpose |
|--------------------------|---------|
| `users`                  | Students & admins |
| `exams`                  | Government exam schedule |
| `questions`              | MCQ question bank |
| `mock_tests`             | Test config (name, duration, –ve marking) |
| `mock_test_questions`    | Junction: test ↔ questions |
| `attempts`               | Submitted test results |
| `attempt_answers`        | Per-question answers with correctness |
| `daily_quiz`             | One quiz per day |
| `daily_quiz_questions`   | Junction: quiz ↔ questions |
| `quiz_attempts`          | Student quiz submissions |
| `previous_papers`        | Past year paper metadata |
| `notifications`          | Broadcast or per-user alerts |

---

## 📡 API Endpoints (39 routes)

### Auth `/api/auth`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/register` | — | Register student |
| POST | `/login` | — | Login (returns JWT) |
| GET | `/me` | ✓ | Current user |
| PUT | `/profile` | ✓ | Update profile |
| GET | `/notifications` | ✓ | User notifications |
| PATCH | `/notifications/:id/read` | ✓ | Mark read |

### Exams `/api/exams`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | — | List (filter by category/status/search) |
| GET | `/:id` | — | Single exam |
| POST | `/` | Admin | Create |
| PUT | `/:id` | Admin | Update |
| DELETE | `/:id` | Admin | Delete |

### Questions `/api/questions`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | ✓ | Paginated list (filter + search) |
| GET | `/subjects` | ✓ | Distinct subject list |
| GET | `/:id` | ✓ | Single question |
| POST | `/` | Admin | Create |
| PUT | `/:id` | Admin | Update |
| DELETE | `/:id` | Admin | Delete |
| POST | `/bulk` | Admin | Bulk insert array |

### Mock Tests `/api/mock-tests`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | ✓ | Published tests |
| GET | `/admin/all` | Admin | All tests |
| GET | `/:id` | ✓ | Test + questions (no answers) |
| POST | `/` | Admin | Create test |
| PUT | `/:id` | Admin | Update |
| DELETE | `/:id` | Admin | Delete |
| PATCH | `/:id/publish` | Admin | Publish / unpublish |
| POST | `/:id/questions` | Admin | Add questions |
| DELETE | `/:id/questions/:qid` | Admin | Remove question |
| POST | `/:id/submit` | ✓ | Submit attempt (saves score) |
| GET | `/:id/attempt/:aId` | ✓ | Review attempt |

### Analytics `/api/analytics`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/me` | ✓ | Student performance (overall + trend + subject + difficulty) |
| GET | `/leaderboard` | ✓ | Global or per-test ranking |
| GET | `/admin` | Admin | Dashboard stats + charts data |

### Daily Quiz `/api/daily-quiz`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/today` | ✓ | Today's quiz + attempted status |
| POST | `/submit` | ✓ | Submit answers |
| POST | `/` | Admin | Create quiz for a date |

### Papers `/api/papers`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | ✓ | List (filter category/year) |
| POST | `/` | Admin | Add paper |
| PUT | `/:id` | Admin | Update |
| DELETE | `/:id` | Admin | Delete |

### Users `/api/users`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | Admin | Paginated student list |
| GET | `/:id` | Admin | Student detail + stats |
| DELETE | `/:id` | Admin | Delete user |

---

## ✨ Features

### Student
- 🔐 JWT auth (register / login / logout)
- 📊 Real dashboard — attempt history, subject accuracy, quick actions
- 📝 Mock test engine — question palette, flag, timer, auto-submit, review
- ⚡ Daily quiz — one attempt per day, streak-friendly
- 📈 Performance analytics — Area chart (score trend), Bar chart (subject), Radar, Difficulty bars
- 🏆 Leaderboard — ranked by total score + personal rank highlight
- 📅 Exam schedule — filter by category / status, countdown badges
- 📄 Previous papers — grouped by category, PDF download ready

### Admin
- 📊 Dashboard — category bar chart, signup line chart, recent attempts table
- 📅 Exam CRUD — modal form, status management
- ❓ Question bank — paginated table, search, filter, modal CRUD
- 📝 Mock test builder — question picker, publish toggle
- 👥 User management — paginated, search, view stats, delete

---

## 🎨 UI Design

- **Clean light** theme with vibrant **indigo / emerald / amber** accents
- Glassmorphism-free — solid whites, subtle shadows
- Consistent component system: `card`, `btn-primary`, `badge-*`, `table`, `input`
- Fully **responsive** (mobile nav, grid → single column)
- Smooth animations: `animate-fade-in`, `animate-slide-up`
- Custom scrollbar

---

## 🚀 Production Deployment

### Backend (Railway / Render / Heroku)
```bash
# Set environment variables in your hosting dashboard:
PORT=5000
DB_HOST=<your mysql host>
DB_USER=<user>
DB_PASSWORD=<password>
DB_NAME=govexam_db
JWT_SECRET=<long random string>
CORS_ORIGIN=https://your-frontend-domain.com
NODE_ENV=production
```

### Frontend (Vercel / Netlify)
```bash
npm run build       # generates dist/
# Deploy dist/ folder
# Set env var: VITE_API_URL=https://your-backend-domain.com/api
```

---

## 🗺️ What Changed from v1

| v1 (Original)              | v2 (This build) |
|----------------------------|-----------------|
| TypeScript                 | **JavaScript only** |
| Supabase (auth only, no DB)| **MySQL — all data persisted** |
| Mock data hardcoded in TS  | **Real API + real database** |
| Admin role = email contains "admin" | **Role column in DB + JWT** |
| Performance page — static  | **Real Recharts charts** |
| Mock test — no scoring     | **Full engine: timer, –ve marking, review** |
| Leaderboard — fake         | **Live SQL ranking** |
| Backend — 1 route, static  | **39 REST endpoints** |

---

**Happy Preparing! 🏆**
