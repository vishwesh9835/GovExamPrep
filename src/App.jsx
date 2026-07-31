import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';

import Landing         from './pages/Landing';
import Login           from './pages/Login';
import Register        from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import ExamSchedule    from './pages/ExamSchedule';
import MockTests       from './pages/MockTests';
import MockTestAttempt from './pages/MockTestAttempt';
import DailyQuiz       from './pages/DailyQuiz';
import PreviousPapers  from './pages/PreviousPapers';
import Performance     from './pages/Performance';
import Leaderboard     from './pages/Leaderboard';
import AdminDashboard  from './pages/AdminDashboard';
import AdminExams      from './pages/AdminExams';
import AdminQuestions  from './pages/AdminQuestions';
import AdminMockTests  from './pages/AdminMockTests';
import AdminUsers      from './pages/AdminUsers';
import NotFound        from './pages/NotFound';

function Guard({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"         element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : <Landing />} />
        <Route path="/login"    element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

        {/* Student */}
        <Route path="/dashboard"     element={<Guard><StudentDashboard /></Guard>} />
        <Route path="/exams"         element={<Guard><ExamSchedule /></Guard>} />
        <Route path="/mock-tests"    element={<Guard><MockTests /></Guard>} />
        <Route path="/mock-test/:id" element={<Guard><MockTestAttempt /></Guard>} />
        <Route path="/daily-quiz"    element={<Guard><DailyQuiz /></Guard>} />
        <Route path="/previous-papers" element={<Guard><PreviousPapers /></Guard>} />
        <Route path="/performance"   element={<Guard><Performance /></Guard>} />
        <Route path="/leaderboard"   element={<Guard><Leaderboard /></Guard>} />

        {/* Admin */}
        <Route path="/admin"            element={<Guard adminOnly><AdminDashboard /></Guard>} />
        <Route path="/admin/exams"      element={<Guard adminOnly><AdminExams /></Guard>} />
        <Route path="/admin/questions"  element={<Guard adminOnly><AdminQuestions /></Guard>} />
        <Route path="/admin/tests"      element={<Guard adminOnly><AdminMockTests /></Guard>} />
        <Route path="/admin/users"      element={<Guard adminOnly><AdminUsers /></Guard>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{
          style: { borderRadius: '12px', fontSize: '14px' },
          success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
        }} />
      </BrowserRouter>
    </AuthProvider>
  );
}
