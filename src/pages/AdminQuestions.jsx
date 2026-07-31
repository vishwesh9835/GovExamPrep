import { useEffect, useState, useCallback } from 'react';
import { questionService } from '../lib/api';
import { BookOpen, Plus, Pencil, Trash2, X, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const CATS = ['UPSC','SSC','GATE','ESE','Banking','Railway','State PSC'];
const DIFF = ['easy','medium','hard'];
const EMPTY = { subject:'', topic:'', difficulty:'medium', question_text:'', option_a:'', option_b:'', option_c:'', option_d:'', correct_answer:0, explanation:'', exam_category:'UPSC' };

function QuestionModal({ q, onClose, onSave }) {
  const [form, setForm] = useState(q || EMPTY);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const OPTIONS = ['A','B','C','D'];
  const OPTION_KEYS = ['option_a','option_b','option_c','option_d'];

  const handleSave = async () => {
    if (!form.subject || !form.question_text || !form.option_a || !form.option_b || !form.option_c || !form.option_d || !form.explanation)
      return toast.error('Fill all required fields');
    setSaving(true);
    try {
      if (q?.id) await questionService.update(q.id, form);
      else        await questionService.create(form);
      toast.success(q?.id ? 'Question updated!' : 'Question created!');
      onSave();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">{q?.id ? 'Edit Question' : 'Add Question'}</h2>
          <button onClick={onClose} className="btn-ghost btn-icon"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div><label className="label">Exam Category *</label><select className="select" value={form.exam_category} onChange={e => set('exam_category', e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Subject *</label><input className="input" value={form.subject} onChange={e => set('subject', e.target.value)} placeholder="General Knowledge" /></div>
            <div><label className="label">Difficulty</label><select className="select" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>{DIFF.map(d => <option key={d}>{d}</option>)}</select></div>
          </div>
          <div><label className="label">Topic</label><input className="input" value={form.topic} onChange={e => set('topic', e.target.value)} placeholder="Indian Polity" /></div>
          <div><label className="label">Question Text *</label><textarea className="input min-h-[90px] resize-none" value={form.question_text} onChange={e => set('question_text', e.target.value)} placeholder="Enter your question here..." /></div>

          <div className="grid grid-cols-2 gap-3">
            {OPTION_KEYS.map((key, i) => (
              <div key={key}>
                <label className="label">Option {OPTIONS[i]} *</label>
                <input className="input" value={form[key]} onChange={e => set(key, e.target.value)} placeholder={`Option ${OPTIONS[i]}`} />
              </div>
            ))}
          </div>

          <div>
            <label className="label">Correct Answer *</label>
            <div className="flex gap-2">
              {OPTIONS.map((opt, i) => (
                <button key={i} type="button" onClick={() => set('correct_answer', i)}
                  className={`flex-1 py-2 rounded-xl border-2 text-sm font-bold transition-all ${form.correct_answer === i ? 'border-primary bg-primary text-white' : 'border-slate-200 text-slate-500 hover:border-primary/40'}`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div><label className="label">Explanation *</label><textarea className="input min-h-[80px] resize-none" value={form.explanation} onChange={e => set('explanation', e.target.value)} placeholder="Explain why the answer is correct..." /></div>
        </div>
        <div className="flex gap-3 p-5 border-t border-slate-100">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
            {saving ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : 'Save Question'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminQuestions() {
  const [questions, setQuestions] = useState([]);
  const [total,  setTotal]   = useState(0);
  const [page,   setPage]    = useState(1);
  const [search, setSearch]  = useState('');
  const [cat,    setCat]     = useState('');
  const [diff,   setDiff]    = useState('');
  const [loading, setLoading]= useState(true);
  const [modal,  setModal]   = useState(null);
  const LIMIT = 15;

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, limit: LIMIT };
    if (cat)    params.exam_category = cat;
    if (diff)   params.difficulty    = diff;
    if (search) params.search        = search;
    questionService.list(params)
      .then(r => { setQuestions(r.data.data); setTotal(r.data.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, cat, diff, search]);

  useEffect(() => { load(); }, [load]);

  const del = async (id) => {
    if (!confirm('Delete this question?')) return;
    try { await questionService.delete(id); toast.success('Deleted'); load(); }
    catch (err) { toast.error('Failed to delete'); }
  };

  const DIFF_BADGE = { easy:'badge-success', medium:'badge-warning', hard:'badge-danger' };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div><h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><BookOpen className="w-6 h-6 text-primary" /> Question Bank</h1><p className="text-slate-500 text-sm mt-1">{total} questions total</p></div>
        <button onClick={() => setModal('add')} className="btn-primary"><Plus className="w-4 h-4" /> Add Question</button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search questions…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></div>
        <select className="select w-full sm:w-40" value={cat} onChange={e => { setCat(e.target.value); setPage(1); }}><option value="">All Categories</option>{CATS.map(c => <option key={c}>{c}</option>)}</select>
        <select className="select w-full sm:w-36" value={diff} onChange={e => { setDiff(e.target.value); setPage(1); }}><option value="">All Levels</option>{DIFF.map(d => <option key={d}>{d}</option>)}</select>
      </div>

      {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      : (
        <>
          <div className="card overflow-hidden mb-4">
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>#</th><th>Question</th><th>Subject</th><th>Category</th><th>Difficulty</th><th>Actions</th></tr></thead>
                <tbody>
                  {questions.map((q, i) => (
                    <tr key={q.id}>
                      <td className="text-slate-400 text-xs font-mono">{(page-1)*LIMIT + i + 1}</td>
                      <td className="max-w-xs"><p className="text-sm text-slate-800 line-clamp-2">{q.question_text}</p></td>
                      <td><p className="text-xs text-slate-600 font-medium">{q.subject}</p><p className="text-xs text-slate-400">{q.topic}</p></td>
                      <td><span className="badge badge-primary text-xs">{q.exam_category}</span></td>
                      <td><span className={`badge ${DIFF_BADGE[q.difficulty]}`}>{q.difficulty}</span></td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setModal(q)} className="btn-ghost btn-sm !px-2 hover:text-primary"><Pencil className="w-3.5 h-3.5" /></button>
                          <button onClick={() => del(q.id)} className="btn-ghost btn-sm !px-2 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Showing {Math.min((page-1)*LIMIT+1, total)}–{Math.min(page*LIMIT, total)} of {total}</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p-1)} className="btn-secondary btn-sm disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
              <span className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-semibold text-slate-700">{page}</span>
              <button disabled={page * LIMIT >= total} onClick={() => setPage(p => p+1)} className="btn-secondary btn-sm disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        </>
      )}

      {modal && <QuestionModal q={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSave={() => { setModal(null); load(); }} />}
    </div>
  );
}
