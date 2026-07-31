import { useEffect, useState } from 'react';
import { analyticsService } from '../lib/api';
import {
  AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { BarChart3, Target, Zap, Trophy, TrendingUp, BookOpen } from 'lucide-react';

const DIFF_COLOR = { easy: '#10B981', medium: '#F59E0B', hard: '#EF4444' };

function StatPill({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-extrabold text-slate-800">{value}</p>
        <p className="text-xs text-slate-500 font-medium">{label}</p>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 shadow-lg rounded-xl px-4 py-3 text-sm">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <span className="font-bold">{p.value}</span></p>
      ))}
    </div>
  );
};

export default function Performance() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService.me()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const { overall, trend = [], subjectWise = [], difficultyWise = [], quiz } = data || {};

  const trendData = trend.map(t => ({
    name:  t.test_name?.slice(0, 14) + '…',
    score: Number(t.score).toFixed(1),
  }));

  const subjectData = subjectWise.map(s => ({
    subject:  s.subject,
    accuracy: Number(s.accuracy),
    correct:  Number(s.correct),
    total:    Number(s.total),
  }));

  const diffData = difficultyWise.map(d => ({
    difficulty: d.difficulty.charAt(0).toUpperCase() + d.difficulty.slice(1),
    accuracy:   Number(d.accuracy),
    correct:    Number(d.correct),
    total:      Number(d.total),
  }));

  const radarData = subjectWise.slice(0, 7).map(s => ({
    subject:  s.subject?.slice(0, 12),
    accuracy: Number(s.accuracy),
  }));

  const noData = !overall?.total_attempts;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 animate-fade-in">
      <div className="page-header">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><BarChart3 className="w-6 h-6" /> Performance Analytics</h1>
        <p className="text-indigo-200 text-sm mt-1">Track your progress and identify weak areas</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatPill icon={Target}    label="Total Attempts"  value={overall?.total_attempts  ?? 0} color="bg-primary-100 text-primary" />
        <StatPill icon={TrendingUp} label="Average Score"  value={Number(overall?.avg_score || 0).toFixed(1)} color="bg-emerald-100 text-emerald-600" />
        <StatPill icon={Trophy}    label="Best Score"      value={Number(overall?.best_score || 0).toFixed(1)} color="bg-amber-100 text-amber-600" />
        <StatPill icon={Zap}       label="Quiz Accuracy"   value={`${Number(quiz?.avg_quiz_score || 0).toFixed(0)}%`} color="bg-violet-100 text-violet-600" />
      </div>

      {noData ? (
        <div className="empty-state card py-20">
          <BarChart3 className="w-16 h-16 mb-4" />
          <p className="text-lg font-semibold text-slate-600">No data yet</p>
          <p className="text-sm text-slate-400 mt-1">Complete some mock tests to see your analytics</p>
        </div>
      ) : (
        <>
          {/* Score trend */}
          {trendData.length > 0 && (
            <div className="card p-6">
              <h2 className="font-bold text-slate-800 mb-5 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary" /> Score Trend (Last 8 Attempts)</h2>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#4F46E5" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="score" name="Score" stroke="#4F46E5" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ r: 4, fill: '#4F46E5' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Subject accuracy bar chart */}
            {subjectData.length > 0 && (
              <div className="card p-6">
                <h2 className="font-bold text-slate-800 mb-5 flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" /> Subject-wise Accuracy</h2>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={subjectData} layout="vertical" barSize={14}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} tickFormatter={v => `${v}%`} />
                    <YAxis type="category" dataKey="subject" tick={{ fontSize: 11 }} tickLine={false} width={120} />
                    <Tooltip content={<CustomTooltip />} formatter={(v) => [`${v}%`, 'Accuracy']} />
                    <Bar dataKey="accuracy" name="Accuracy" radius={[0, 6, 6, 0]}>
                      {subjectData.map((s, i) => (
                        <Cell key={i} fill={s.accuracy >= 70 ? '#10B981' : s.accuracy >= 40 ? '#F59E0B' : '#EF4444'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Difficulty breakdown */}
            {diffData.length > 0 && (
              <div className="card p-6">
                <h2 className="font-bold text-slate-800 mb-5 flex items-center gap-2"><Target className="w-5 h-5 text-primary" /> Difficulty Breakdown</h2>
                <div className="space-y-5">
                  {diffData.map(d => (
                    <div key={d.difficulty}>
                      <div className="flex justify-between text-sm font-medium text-slate-700 mb-2">
                        <span className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full`} style={{ background: DIFF_COLOR[d.difficulty.toLowerCase()] }} />
                          {d.difficulty}
                        </span>
                        <span className="text-slate-500">{d.correct}/{d.total} correct — <span className="font-bold" style={{ color: DIFF_COLOR[d.difficulty.toLowerCase()] }}>{d.accuracy}%</span></span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-3">
                        <div className="h-3 rounded-full transition-all duration-700"
                          style={{ width: `${d.accuracy}%`, background: DIFF_COLOR[d.difficulty.toLowerCase()] }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Radar */}
                {radarData.length >= 3 && (
                  <div className="mt-6">
                    <p className="text-sm font-semibold text-slate-600 mb-3">Subject Radar</p>
                    <ResponsiveContainer width="100%" height={200}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#e2e8f0" />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                        <Radar name="Accuracy" dataKey="accuracy" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.25} strokeWidth={2} />
                        <Tooltip formatter={v => [`${v}%`, 'Accuracy']} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Weak topics call-out */}
          {subjectData.filter(s => s.accuracy < 50).length > 0 && (
            <div className="card p-5 border-l-4 border-amber-400 bg-amber-50">
              <h3 className="font-bold text-amber-800 flex items-center gap-2 mb-2">⚠️ Weak Areas (below 50%)</h3>
              <div className="flex flex-wrap gap-2">
                {subjectData.filter(s => s.accuracy < 50).map(s => (
                  <span key={s.subject} className="badge badge-warning">{s.subject} — {s.accuracy}%</span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
