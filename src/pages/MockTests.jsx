/* ── MockTests.jsx ── */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { testService } from '../lib/api';
import { ClipboardList, Clock, AlertCircle, CheckCircle, Filter } from 'lucide-react';

const CATS = ['All', 'UPSC', 'SSC', 'GATE', 'Banking', 'Railway', 'ESE', 'State PSC'];
const CAT_COLOR = { UPSC:'bg-indigo-100 text-indigo-700', SSC:'bg-emerald-100 text-emerald-700', GATE:'bg-violet-100 text-violet-700', Banking:'bg-amber-100 text-amber-700', Railway:'bg-sky-100 text-sky-700', ESE:'bg-pink-100 text-pink-700', 'State PSC':'bg-orange-100 text-orange-700' };

export default function MockTests() {
  const [tests,   setTests]   = useState([]);
  const [cat,     setCat]     = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    testService.list(cat !== 'All' ? { category: cat } : {})
      .then(r => setTests(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [cat]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 animate-fade-in">
      <div className="page-header mb-6">
        <h1 className="text-2xl font-extrabold">Mock Tests</h1>
        <p className="text-indigo-200 text-sm mt-1">Full-length timed tests with negative marking & instant results</p>
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
        {CATS.map(c => (
          <button key={c} onClick={() => setCat(c)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold flex-shrink-0 transition-all
              ${cat === c ? 'bg-primary text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:border-primary/40'}`}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : tests.length === 0 ? (
        <div className="empty-state"><ClipboardList className="w-14 h-14 mb-3" /><p className="text-lg font-semibold">No tests found</p></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tests.map(test => (
            <div key={test.id} className="card p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <span className={`badge ${CAT_COLOR[test.category] || 'badge-gray'}`}>{test.category}</span>
                {test.negative_marking ? (
                  <span className="badge badge-danger"><AlertCircle className="w-3 h-3" /> –ve marking</span>
                ) : (
                  <span className="badge badge-success"><CheckCircle className="w-3 h-3" /> No penalty</span>
                )}
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-base leading-snug">{test.test_name}</h3>
                {test.description && <p className="text-slate-500 text-sm mt-1 line-clamp-2">{test.description}</p>}
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1"><ClipboardList className="w-4 h-4" /> {test.question_count} Qs</span>
                <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {test.time_limit} min</span>
              </div>
              <Link to={`/mock-test/${test.id}`} className="btn-primary justify-center mt-auto">
                Start Test
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
