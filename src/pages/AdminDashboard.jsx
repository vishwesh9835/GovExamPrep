import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsService } from '../lib/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, ClipboardList, BookOpen, BarChart3, Calendar, ArrowRight, TrendingUp } from 'lucide-react';

const CAT_COLORS = ['#4F46E5','#10B981','#F59E0B','#EF4444','#0EA5E9','#8B5CF6','#F97316'];

export default function AdminDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService.admin()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const { stats = {}, recentAttempts = [], categoryWise = [], signupTrend = [] } = data || {};

  const STAT_CARDS = [
    { icon: Users,        label: 'Students',     value: stats.students,  bg: 'bg-primary-100 text-primary',   to: '/admin/users' },
    { icon: ClipboardList,label: 'Mock Tests',   value: stats.tests,     bg: 'bg-amber-100 text-amber-600',   to: '/admin/tests' },
    { icon: BookOpen,     label: 'Questions',    value: stats.questions, bg: 'bg-violet-100 text-violet-600', to: '/admin/questions' },
    { icon: BarChart3,    label: 'Attempts',     value: stats.attempts,  bg: 'bg-emerald-100 text-emerald-600', to: null },
    { icon: TrendingUp,   label: 'Avg Score',    value: stats.avg_score, bg: 'bg-sky-100 text-sky-600',       to: null },
    { icon: Calendar,     label: 'Exams',        value: stats.exams,     bg: 'bg-pink-100 text-pink-600',     to: '/admin/exams' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 animate-fade-in">
      <div className="page-header">
        <h1 className="text-2xl font-extrabold">Admin Dashboard</h1>
        <p className="text-indigo-200 text-sm mt-1">Platform overview and analytics</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {STAT_CARDS.map(({ icon: Icon, label, value, bg, to }) => (
          <div key={label} className={`card p-4 ${to ? 'cursor-pointer hover:shadow-card-hover' : ''}`}
            onClick={() => to && (window.location.href = to)}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-extrabold text-slate-800">{value ?? '—'}</p>
            <p className="text-xs text-slate-500 font-medium mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { to:'/admin/exams',     label:'Manage Exams',     icon: Calendar,     color:'bg-indigo-600' },
          { to:'/admin/questions', label:'Add Questions',    icon: BookOpen,     color:'bg-violet-600' },
          { to:'/admin/tests',     label:'Create Mock Test', icon: ClipboardList,color:'bg-amber-600'  },
          { to:'/admin/users',     label:'View Students',    icon: Users,        color:'bg-emerald-600'},
        ].map(({ to, label, icon: Icon, color }) => (
          <Link key={to} to={to} className={`${color} text-white rounded-2xl p-4 flex items-center justify-between group hover:opacity-90 transition-opacity`}>
            <div>
              <p className="font-bold text-sm">{label}</p>
              <p className="text-white/70 text-xs mt-0.5">Click to manage</p>
            </div>
            <Icon className="w-8 h-8 text-white/40 group-hover:text-white/70 transition-colors" />
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Category-wise attempts */}
        {categoryWise.length > 0 && (
          <div className="card p-6">
            <h2 className="font-bold text-slate-800 mb-5">Attempts by Category</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryWise} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="attempts" name="Attempts" radius={[6,6,0,0]}>
                  {categoryWise.map((_, i) => <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Signup trend */}
        {signupTrend.length > 0 && (
          <div className="card p-6">
            <h2 className="font-bold text-slate-800 mb-5">Student Signups (Last 6 Months)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={signupTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="students" name="New Students" stroke="#4F46E5" strokeWidth={2.5} dot={{ r: 4, fill:'#4F46E5' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent attempts table */}
      {recentAttempts.length > 0 && (
        <div className="card p-6">
          <h2 className="font-bold text-slate-800 mb-4">Recent Attempts</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Student</th><th>Test</th><th>Score</th><th>Correct</th><th>Wrong</th><th>Date</th></tr></thead>
              <tbody>
                {recentAttempts.map(a => (
                  <tr key={a.id}>
                    <td className="font-semibold text-slate-800">{a.student_name}</td>
                    <td className="text-slate-600 max-w-[180px] truncate">{a.test_name}</td>
                    <td><span className="font-bold text-primary">{Number(a.score).toFixed(1)}</span></td>
                    <td><span className="text-emerald-600 font-semibold">{a.correct}</span></td>
                    <td><span className="text-red-500 font-semibold">{a.wrong}</span></td>
                    <td className="text-slate-400 text-xs">{new Date(a.completed_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
