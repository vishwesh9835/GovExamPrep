/* ── AdminMockTests.jsx ── */
import { useEffect, useState, useCallback } from 'react';
import { testService, questionService } from '../lib/api';
import { ClipboardList, Plus, Pencil, Trash2, X, Eye, EyeOff, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const CATS = ['UPSC','SSC','GATE','ESE','Banking','Railway','State PSC'];
const EMPTY = { test_name:'', category:'UPSC', description:'', time_limit:60, negative_marking:true, negative_mark_value:0.25, question_ids:[] };

function TestModal({ test, onClose, onSave }) {
  const [form,       setForm]       = useState(test || EMPTY);
  const [questions,  setQuestions]  = useState([]);
  const [selected,   setSelected]   = useState(test?.question_ids || []);
  const [saving,     setSaving]     = useState(false);
  const [qSearch,    setQSearch]    = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    questionService.list({ limit: 50, ...(form.category ? { exam_category: form.category } : {}) })
      .then(r => setQuestions(r.data.data))
      .catch(console.error);
  }, [form.category]);

  const toggleQ = (id) => setSelected(s => s.includes(id) ? s.filter(i => i !== id) : [...s, id]);

  const handleSave = async () => {
    if (!form.test_name || !form.category || !form.time_limit) return toast.error('Fill required fields');
    setSaving(true);
    try {
      await testService.create({ ...form, question_ids: selected });
      toast.success('Mock test created!');
      onSave();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const filtered = questions.filter(q => !qSearch || q.question_text.toLowerCase().includes(qSearch.toLowerCase()));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">Create Mock Test</h2>
          <button onClick={onClose} className="btn-ghost btn-icon"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="label">Test Name *</label><input className="input" value={form.test_name} onChange={e => set('test_name', e.target.value)} placeholder="UPSC Prelims Mock Test 1" /></div>
            <div><label className="label">Category *</label><select className="select" value={form.category} onChange={e => set('category', e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Duration (minutes) *</label><input className="input" type="number" value={form.time_limit} onChange={e => set('time_limit', +e.target.value)} /></div>
            <div className="flex items-center gap-3 col-span-2">
              <input type="checkbox" id="neg" checked={form.negative_marking} onChange={e => set('negative_marking', e.target.checked)} className="w-4 h-4 accent-primary" />
              <label htmlFor="neg" className="text-sm font-medium text-slate-700">Negative Marking</label>
              {form.negative_marking && <><span className="text-slate-400 text-sm">Penalty:</span><input className="input w-24" type="number" step="0.25" value={form.negative_mark_value} onChange={e => set('negative_mark_value', +e.target.value)} /></>}
            </div>
            <div className="col-span-2"><label className="label">Description</label><textarea className="input resize-none" rows={2} value={form.description} onChange={e => set('description', e.target.value)} /></div>
          </div>

          {/* Question selector */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="label !mb-0 flex items-center gap-2"><BookOpen className="w-4 h-4 text-primary" /> Select Questions <span className="badge badge-primary">{selected.length} selected</span></label>
              <input className="input w-52 text-xs" placeholder="Filter questions…" value={qSearch} onChange={e => setQSearch(e.target.value)} />
            </div>
            <div className="border border-slate-200 rounded-xl overflow-y-auto max-h-56 divide-y divide-slate-100">
              {filtered.map(q => (
                <label key={q.id} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer">
                  <input type="checkbox" checked={selected.includes(q.id)} onChange={() => toggleQ(q.id)} className="mt-0.5 w-4 h-4 accent-primary flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm text-slate-700 line-clamp-2">{q.question_text}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{q.subject} · {q.difficulty}</p>
                  </div>
                </label>
              ))}
              {filtered.length === 0 && <p className="text-center py-6 text-slate-400 text-sm">No questions found for this category</p>}
            </div>
          </div>
        </div>
        <div className="flex gap-3 p-5 border-t border-slate-100">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
            {saving ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : 'Create Test'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminMockTests() {
  const [tests,   setTests]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(false);

  const load = () => testService.adminList().then(r => setTests(r.data)).catch(console.error).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!confirm('Delete this test?')) return;
    try { await testService.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  const togglePublish = async (id, current) => {
    try { await testService.publish(id, !current); toast.success(current ? 'Unpublished' : 'Published!'); load(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div><h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><ClipboardList className="w-6 h-6 text-primary" /> Mock Tests</h1><p className="text-slate-500 text-sm mt-1">Create and manage timed mock tests</p></div>
        <button onClick={() => setModal(true)} className="btn-primary"><Plus className="w-4 h-4" /> Create Test</button>
      </div>

      {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      : (
        <div className="card overflow-hidden">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Test Name</th><th>Category</th><th>Questions</th><th>Duration</th><th>–ve Marking</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {tests.map(t => (
                  <tr key={t.id}>
                    <td><p className="font-semibold text-slate-800">{t.test_name}</p>{t.description && <p className="text-xs text-slate-400 line-clamp-1">{t.description}</p>}</td>
                    <td><span className="badge badge-primary">{t.category}</span></td>
                    <td className="text-slate-600">{t.question_count}</td>
                    <td className="text-slate-600">{t.time_limit} min</td>
                    <td>{t.negative_marking ? <span className="badge badge-danger">-{t.negative_mark_value}</span> : <span className="badge badge-success">None</span>}</td>
                    <td>
                      <button onClick={() => togglePublish(t.id, t.is_published)}
                        className={`badge cursor-pointer transition-all ${t.is_published ? 'badge-success hover:bg-red-100 hover:text-red-600' : 'badge-gray hover:bg-emerald-100 hover:text-emerald-700'}`}>
                        {t.is_published ? <><Eye className="w-3 h-3" /> Published</> : <><EyeOff className="w-3 h-3" /> Draft</>}
                      </button>
                    </td>
                    <td>
                      <button onClick={() => del(t.id)} className="btn-ghost btn-sm !px-2 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {modal && <TestModal onClose={() => setModal(false)} onSave={() => { setModal(false); load(); }} />}
    </div>
  );
}
