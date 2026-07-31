/* ── Landing.jsx ── */
import { Link } from 'react-router-dom';
import { GraduationCap, ClipboardList, BarChart3, Trophy, Zap, BookOpen, ArrowRight, CheckCircle2 } from 'lucide-react';

const EXAMS = ['UPSC','SSC','GATE','ESE','Banking','Railway','State PSC'];
const FEATURES = [
  { icon: ClipboardList, color: 'bg-indigo-100 text-indigo-600', title: 'Mock Tests',        desc: 'Full-length timed tests with negative marking & instant results' },
  { icon: Zap,           color: 'bg-amber-100  text-amber-600',  title: 'Daily Quiz',        desc: '10 fresh questions every day to keep your streak alive' },
  { icon: BarChart3,     color: 'bg-emerald-100 text-emerald-600',title: 'Analytics',        desc: 'Subject-wise accuracy, weak topics, and score trends' },
  { icon: Trophy,        color: 'bg-pink-100   text-pink-600',   title: 'Leaderboard',       desc: 'Compete with thousands of aspirants across India' },
  { icon: BookOpen,      color: 'bg-sky-100    text-sky-600',    title: 'Previous Papers',   desc: 'Solved papers from 2015–2025 for all major exams' },
  { icon: GraduationCap, color: 'bg-violet-100 text-violet-600', title: 'Exam Schedule',     desc: 'Never miss an application deadline or exam date' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 via-white to-white">
      {/* Hero */}
      <div className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-primary-100 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-6 animate-fade-in">
          <Zap className="w-4 h-4" /> India's #1 Gov Exam Prep Platform
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 mb-5 leading-tight">
          Crack Your Dream<br />
          <span className="gradient-text">Government Exam</span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10">
          Smart mock tests, real analytics, daily quizzes — everything you need to succeed in UPSC, SSC, GATE and more.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link to="/register" className="btn-primary btn-lg !px-8 !py-3 !text-base shadow-glow">
            Start for Free <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/login" className="btn-secondary btn-lg !px-8 !py-3 !text-base">
            Sign In
          </Link>
        </div>

        {/* Exam chips */}
        <div className="flex flex-wrap justify-center gap-2 mt-12">
          {EXAMS.map(e => (
            <span key={e} className="badge badge-primary text-sm py-1 px-3">{e}</span>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-4 pb-20">
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-10">Everything you need to succeed</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, color, title, desc }) => (
            <div key={title} className="card p-6 group cursor-default">
              <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">{title}</h3>
              <p className="text-slate-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-gradient-to-r from-primary to-indigo-500 py-12">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center text-white">
          {[['50K+','Students'],['1000+','Questions'],['50+','Mock Tests'],['7','Exam Categories']].map(([n, l]) => (
            <div key={l}><div className="text-3xl font-extrabold">{n}</div><div className="text-indigo-200 text-sm mt-1">{l}</div></div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-slate-800 mb-4">Ready to start your journey?</h2>
        <p className="text-slate-500 mb-8">Join thousands of aspirants already preparing smarter.</p>
        <Link to="/register" className="btn-primary btn-lg !px-10 !py-3.5 !text-base shadow-glow">
          Create Free Account <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
