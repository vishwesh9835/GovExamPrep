import axios from 'axios';

// In dev, Vite proxies /api → localhost:5000 (see vite.config.js).
// In production builds, VITE_API_URL must be set to the deployed backend URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('govexam_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Auto-logout on 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('govexam_token');
      localStorage.removeItem('govexam_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

/* ── Auth ─────────────────────────────────────────────────── */
export const authService = {
  register:       (data) => api.post('/auth/register', data),
  login:          (data) => api.post('/auth/login', data),
  me:             ()     => api.get('/auth/me'),
  updateProfile:  (data) => api.put('/auth/profile', data),
  notifications:  ()     => api.get('/auth/notifications'),
  markRead:       (id)   => api.patch(`/auth/notifications/${id}/read`),
};

/* ── Exams ────────────────────────────────────────────────── */
export const examService = {
  list:   (params) => api.get('/exams', { params }),
  get:    (id)     => api.get(`/exams/${id}`),
  create: (data)   => api.post('/exams', data),
  update: (id, d)  => api.put(`/exams/${id}`, d),
  delete: (id)     => api.delete(`/exams/${id}`),
};

/* ── Questions ────────────────────────────────────────────── */
export const questionService = {
  list:       (params) => api.get('/questions', { params }),
  subjects:   ()       => api.get('/questions/subjects'),
  get:        (id)     => api.get(`/questions/${id}`),
  create:     (data)   => api.post('/questions', data),
  update:     (id, d)  => api.put(`/questions/${id}`, d),
  delete:     (id)     => api.delete(`/questions/${id}`),
  bulkCreate: (data)   => api.post('/questions/bulk', data),
};

/* ── Mock Tests ───────────────────────────────────────────── */
export const testService = {
  list:           (params) => api.get('/mock-tests', { params }),
  get:            (id)     => api.get(`/mock-tests/${id}`),
  submit:         (id, d)  => api.post(`/mock-tests/${id}/submit`, d),
  getAttempt:     (id, a)  => api.get(`/mock-tests/${id}/attempt/${a}`),
  // admin
  adminList:      ()       => api.get('/mock-tests/admin/all'),
  create:         (data)   => api.post('/mock-tests', data),
  update:         (id, d)  => api.put(`/mock-tests/${id}`, d),
  delete:         (id)     => api.delete(`/mock-tests/${id}`),
  publish:        (id, v)  => api.patch(`/mock-tests/${id}/publish`, { is_published: v }),
  addQuestions:   (id, d)  => api.post(`/mock-tests/${id}/questions`, d),
  removeQuestion: (id, qid)=> api.delete(`/mock-tests/${id}/questions/${qid}`),
};

/* ── Analytics ────────────────────────────────────────────── */
export const analyticsService = {
  me:          () => api.get('/analytics/me'),
  leaderboard: (params) => api.get('/analytics/leaderboard', { params }),
  admin:       () => api.get('/analytics/admin'),
};

/* ── Daily Quiz ───────────────────────────────────────────── */
export const quizService = {
  today:  ()     => api.get('/daily-quiz/today'),
  submit: (data) => api.post('/daily-quiz/submit', data),
  create: (data) => api.post('/daily-quiz', data),
};

/* ── Previous Papers ──────────────────────────────────────── */
export const paperService = {
  list:   (params) => api.get('/papers', { params }),
  create: (data)   => api.post('/papers', data),
  update: (id, d)  => api.put(`/papers/${id}`, d),
  delete: (id)     => api.delete(`/papers/${id}`),
};

/* ── Users (admin) ────────────────────────────────────────── */
export const userService = {
  list:   (params) => api.get('/users', { params }),
  get:    (id)     => api.get(`/users/${id}`),
  delete: (id)     => api.delete(`/users/${id}`),
};

export default api;
