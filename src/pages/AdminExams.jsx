/* ── AdminExams.jsx ── */
import { useEffect, useState } from 'react';
import { examService } from '../lib/api';
import { Calendar, Plus, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const CATS = ['UPSC','SSC','GATE','ESE','Banking','Railway','State PSC'];
const EMPTY = { exam_name:'', category:'UPSC', description:'', exam_date:'', application_last_date:'', status:'upcoming', official_url:'', total_marks:100, total_questions:100, duration_minutes:120 };

function Modal({ exam, onClose, onSave }) {
  const [form, setForm] = useState(exam || EMPTY);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.exam_name || !form.exam_date || !form.application_last_date) return toast.error('Fill required fields');
    setSaving(true);
    try {
      if (exam?.id) await examService.update(exam.id, form);
      else          await examService.create(form);
      toast.success(exam?.id ? 'Exam updated!' : 'Exam created!');
      onSave();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">{exam?.id ? 'Edit Exam' : 'Add Exam'}</h2>
          <button onClick={onClose} className="btn-ghost btn-icon"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="label">Exam Name *</label><input className="input" value={form.exam_name} onChange={e => set('exam_name', e.target.value)} placeholder="UPSC Civil Services 2026" /></div>
            <div><label className="label">Category *</label><select className="select" value={form.category} onChange={e => set('category', e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Status</label><select className="select" value={form.status} onChange={e => set('status', e.target.value)}><option>upcoming</option><option>ongoing</option><option>completed</option></select></div>
            <div><label className="label">Application Deadline *</label><input className="input" type="date" value={form.application_last_date} onChange={e => set('application_last_date', e.target.value)} /></div>
            <div><label className="label">Exam Date *</label><input className="input" type="date" value={form.exam_date} onChange={e => set('exam_date', e.target.value)} /></div>
            <div><label className="label">Total Questions</label><input className="input" type="number" value={form.total_questions} onChange={e => set('total_questions', +e.target.value)} /></div>
            <div><label className="label">Duration (min)</label><input className="input" type="number" value={form.duration_minutes} onChange={e => set('duration_minutes', +e.target.value)} /></div>
            <div className="col-span-2"><label className="label">Official URL</label><input className="input" value={form.official_url} onChange={e => set('official_url', e.target.value)} placeholder="https://..." /></div>
            <div className="col-span-2"><label className="label">Description</label><textarea className="input min-h-[80px] resize-none" value={form.description} onChange={e => set('description', e.target.value)} /></div>
          </div>
        </div>
        <div className="flex gap-3 p-5 border-t border-slate-100">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
            {saving ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminExams() {
  const [exams,   setExams]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(null); // null | 'add' | exam obj

  const load = () => examService.list({}).then(r => setExams(r.data)).catch(console.error).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!confirm('Delete this exam?')) return;
    try { await examService.delete(id); toast.success('Deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><Calendar className="w-6 h-6 text-primary" /> Exam Management</h1><p className="text-slate-500 text-sm mt-1">Add and manage government exam schedules</p></div>
        <button onClick={() => setModal('add')} className="btn-primary"><Plus className="w-4 h-4" /> Add Exam</button>
      </div>

      {loading ? <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      : (
        <div className="card overflow-hidden">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Exam Name</th><th>Category</th><th>Exam Date</th><th>App. Deadline</th><th>Status</th><th>Questions</th><th>Actions</th></tr></thead>
              <tbody>
                {exams.map(e => (
                  <tr key={e.id}>
                    <td className="font-semibold text-slate-800 max-w-[200px] truncate">{e.exam_name}</td>
                    <td><span className="badge badge-primary">{e.category}</span></td>
                    <td className="text-slate-600">{new Date(e.exam_date).toLocaleDateString('en-IN')}</td>
                    <td className="text-slate-600">{new Date(e.application_last_date).toLocaleDateString('en-IN')}</td>
                    <td><span className={`badge ${e.status==='upcoming'?'badge-primary':e.status==='ongoing'?'badge-success':'badge-gray'}`}>{e.status}</span></td>
                    <td className="text-slate-500">{e.total_questions}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setModal(e)} className="btn-ghost btn-sm !px-2 hover:text-primary"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={() => del(e.id)} className="btn-ghost btn-sm !px-2 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && <Modal exam={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSave={() => { setModal(null); load(); }} />}
    </div>
  );
}
