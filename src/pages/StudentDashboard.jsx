import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { analyticsService, examService } from '../lib/api';
import { BarChart3, Target, Trophy, Zap, ClipboardList, Calendar, ArrowRight, TrendingUp, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

function StatCard({ icon: Icon, iconBg, label, value, sub }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${iconBg}`}><Icon className="w-6 h-6" /></div>
      <div>
        <p className="text-2xl font-extrabold text-slate-800">{value}</p>
        <p className="text-sm font-medium text-slate-600">{label}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function ProgressBar({ value, color = 'bg-primary' }) {
  return (
    <div className="w-full bg-slate-100 rounded-full h-2">
      <div className={`${color} h-2 rounded-full transition-all duration-700`} style={{ width: `${Math.min(100, value || 0)}%` }} />
    </div>
  );
}

const CATEGORY_COLOR = { UPSC:'bg-indigo-100 text-indigo-700', SSC:'bg-emerald-100 text-emerald-700', GATE:'bg-violet-100 text-violet-700', Banking:'bg-amber-100 text-amber-700', Railway:'bg-sky-100 text-sky-700', ESE:'bg-pink-100 text-pink-700', 'State PSC':'bg-orange-100 text-orange-700' };
const STATUS_COLOR   = { upcoming:'badge-primary', ongoing:'badge-success', completed:'badge-gray' };

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats,  setStats]  = useState(null);
  const [exams,  setExams]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsService.me(), examService.list({ status: 'upcoming', limit: 4 })])
      .then(([a, e]) => { setStats(a.data); setExams(e.data.slice(0, 4)); })
      .catch(() => toast.error('Failed to load dashboard data. Please refresh.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const { overall, history = [], subjectWise = [], trend = [] } = stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="page-header flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Hey, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-indigo-200 text-sm mt-1">Keep going — consistency is the key to success!</p>
        </div>
        <Link to="/mock-tests" className="btn-secondary !bg-white/20 !text-white !border-white/30 hover:!bg-white/30">
          Take a Test <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ClipboardList} iconBg="bg-primary-100 text-primary"   label="Tests Taken"    value={overall?.total_attempts ?? 0} />
        <StatCard icon={Target}        iconBg="bg-emerald-100 text-emerald-600" label="Avg Score"      value={Number(overall?.avg_score || 0).toFixed(1)} />
        <StatCard icon={Trophy}        iconBg="bg-amber-100 text-amber-600"    label="Best Score"     value={Number(overall?.best_score || 0).toFixed(1)} />
        <StatCard icon={Zap}           iconBg="bg-violet-100 text-violet-600"  label="Total Correct"  value={overall?.total_correct ?? 0} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Attempts */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-primary" /> Recent Attempts</h2>
            <Link to="/performance" className="text-sm text-primary hover:underline font-medium">View all →</Link>
          </div>
          {history.length === 0 ? (
            <div className="empty-state"><ClipboardList className="w-12 h-12 mb-3" /><p>No attempts yet</p><Link to="/mock-tests" className="btn-primary btn-sm mt-4">Take First Test</Link></div>
          ) : (
            <div className="space-y-3">
              {history.map((a) => {
                const total = a.total_questions || 10;
                const pct   = Math.round((a.score / total) * 100);
                return (
                  <div key={a.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${CATEGORY_COLOR[a.category] || 'bg-slate-100 text-slate-600'}`}>
                      {a.category?.slice(0,3)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{a.test_name}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <ProgressBar value={pct} color={pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-400' : 'bg-red-400'} />
                        <span className="text-xs text-slate-500 flex-shrink-0">{pct}%</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-slate-800">{Number(a.score).toFixed(1)}</p>
                      <p className="text-xs text-slate-400">{a.correct}✓ {a.wrong}✗</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Subject Performance */}
          <div className="card p-5">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary" /> Subject Accuracy</h2>
            {subjectWise.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">Attempt tests to see analytics</p>
            ) : (
              <div className="space-y-3">
                {subjectWise.slice(0, 6).map((s) => (
                  <div key={s.subject}>
                    <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                      <span className="truncate max-w-[140px]">{s.subject}</span>
                      <span className={s.accuracy >= 70 ? 'text-emerald-600' : s.accuracy >= 40 ? 'text-amber-600' : 'text-red-500'}>{s.accuracy}%</span>
                    </div>
                    <ProgressBar value={s.accuracy} color={s.accuracy >= 70 ? 'bg-emerald-500' : s.accuracy >= 40 ? 'bg-amber-400' : 'bg-red-400'} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="card p-5">
            <h2 className="font-bold text-slate-800 mb-3">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { to: '/daily-quiz',    icon: Zap,          label: "Today's Quiz",       color: 'text-amber-600 bg-amber-50' },
                { to: '/mock-tests',    icon: ClipboardList, label: 'Take Mock Test',     color: 'text-primary bg-primary-50' },
                { to: '/previous-papers',icon: BookOpen,    label: 'Previous Papers',     color: 'text-violet-600 bg-violet-50' },
                { to: '/leaderboard',   icon: Trophy,        label: 'Check Leaderboard',  color: 'text-pink-600 bg-pink-50' },
              ].map(({ to, icon: Icon, label, color }) => (
                <Link key={to} to={to} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors group">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color} flex-shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-slate-700 group-hover:text-primary">{label}</span>
                  <ArrowRight className="w-4 h-4 ml-auto text-slate-300 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Exams */}
      {exams.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 flex items-center gap-2"><Calendar className="w-5 h-5 text-primary" /> Upcoming Exams</h2>
            <Link to="/exams" className="text-sm text-primary hover:underline font-medium">View all →</Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {exams.map((exam) => {
              const days = Math.ceil((new Date(exam.application_last_date) - new Date()) / 86400000);
              return (
                <div key={exam.id} className="border border-slate-100 rounded-xl p-4 hover:border-primary/30 hover:bg-primary-50/30 transition-all">
                  <span className={`badge ${STATUS_COLOR[exam.status]} mb-2`}>{exam.status}</span>
                  <p className="font-bold text-slate-800 text-sm">{exam.exam_name}</p>
                  <p className="text-xs text-slate-500 mt-1">📅 {new Date(exam.exam_date).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</p>
                  {days > 0 && <p className="text-xs font-semibold text-amber-600 mt-2">⏰ Apply in {days} days</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
