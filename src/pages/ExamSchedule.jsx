import { useEffect, useState } from 'react';
import { examService } from '../lib/api';
import { Calendar, Search, ExternalLink, Clock } from 'lucide-react';

const CATS   = ['All','UPSC','SSC','GATE','Banking','Railway','ESE','State PSC'];
const STATUS = ['All','upcoming','ongoing','completed'];
const STATUS_COLOR = { upcoming:'badge-primary', ongoing:'badge-success', completed:'badge-gray' };
const CAT_GRAD = {
  UPSC:'from-indigo-500 to-indigo-700', SSC:'from-emerald-500 to-emerald-700',
  GATE:'from-violet-500 to-violet-700', Banking:'from-amber-500 to-amber-700',
  Railway:'from-sky-500 to-sky-700', ESE:'from-pink-500 to-pink-700', 'State PSC':'from-orange-500 to-orange-700',
};

function daysLeft(date) {
  const d = Math.ceil((new Date(date) - new Date()) / 86400000);
  return d;
}

export default function ExamSchedule() {
  const [exams,   setExams]   = useState([]);
  const [cat,     setCat]     = useState('All');
  const [status,  setStatus]  = useState('All');
  const [search,  setSearch]  = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = {};
    if (cat    !== 'All') params.category = cat;
    if (status !== 'All') params.status   = status;
    if (search)           params.search   = search;
    examService.list(params)
      .then(r => setExams(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [cat, status, search]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 animate-fade-in">
      <div className="page-header mb-6">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><Calendar className="w-6 h-6" /> Exam Schedule</h1>
        <p className="text-indigo-200 text-sm mt-1">Never miss an application deadline</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search exams…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="select w-full sm:w-40" value={cat} onChange={e => setCat(e.target.value)}>
          {CATS.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="select w-full sm:w-44" value={status} onChange={e => setStatus(e.target.value)}>
          {STATUS.map(s => <option key={s} value={s}>{s === 'All' ? 'All Status' : s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : exams.length === 0 ? (
        <div className="empty-state card py-16"><Calendar className="w-14 h-14 mb-3" /><p>No exams found</p></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {exams.map(exam => {
            const appDays  = daysLeft(exam.application_last_date);
            const examDays = daysLeft(exam.exam_date);
            return (
              <div key={exam.id} className="card p-0 overflow-hidden flex flex-col">
                {/* Colored top bar */}
                <div className={`bg-gradient-to-r ${CAT_GRAD[exam.category] || 'from-slate-500 to-slate-700'} px-5 py-4`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white/80 text-xs font-semibold uppercase tracking-wide">{exam.category}</span>
                    <span className={`badge ${STATUS_COLOR[exam.status]}`}>{exam.status}</span>
                  </div>
                  <h3 className="text-white font-extrabold text-base leading-snug">{exam.exam_name}</h3>
                </div>

                <div className="p-5 flex flex-col flex-1 gap-3">
                  {exam.description && <p className="text-slate-500 text-sm line-clamp-2">{exam.description}</p>}

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span className="text-slate-400">Application Ends</span>
                      <span className="font-semibold">{new Date(exam.application_last_date).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span className="text-slate-400">Exam Date</span>
                      <span className="font-semibold">{new Date(exam.exam_date).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span className="text-slate-400">Duration</span>
                      <span className="font-semibold">{exam.duration_minutes} min</span>
                    </div>
                  </div>

                  {/* Deadline badges */}
                  <div className="flex flex-wrap gap-2 mt-auto pt-2">
                    {appDays > 0 && appDays <= 30 && (
                      <span className="badge badge-warning flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Apply in {appDays}d
                      </span>
                    )}
                    {examDays > 0 && (
                      <span className="badge badge-primary">Exam in {examDays}d</span>
                    )}
                    {exam.official_url && (
                      <a href={exam.official_url} target="_blank" rel="noreferrer"
                        className="badge badge-gray ml-auto hover:bg-slate-200 cursor-pointer">
                        Official <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
