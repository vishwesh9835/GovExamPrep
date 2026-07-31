/* ── AdminUsers.jsx ── */
import { useEffect, useState, useCallback } from 'react';
import { userService } from '../lib/api';
import { Users, Search, Trash2, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export function AdminUsers() {
  const [users,   setUsers]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [search,  setSearch]  = useState('');
  const [loading, setLoading] = useState(true);
  const [selected,setSelected]= useState(null);
  const LIMIT = 20;

  const load = useCallback(() => {
    setLoading(true);
    userService.list({ page, limit: LIMIT, search, role: 'student' })
      .then(r => { setUsers(r.data.data); setTotal(r.data.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const del = async (id) => {
    if (!confirm('Delete this user? This cannot be undone.')) return;
    try { await userService.delete(id); toast.success('User deleted'); load(); }
    catch { toast.error('Failed to delete'); }
  };

  const viewUser = async (id) => {
    try { const r = await userService.get(id); setSelected(r.data); }
    catch { toast.error('Failed to load user'); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div><h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><Users className="w-6 h-6 text-primary" /> Students</h1><p className="text-slate-500 text-sm mt-1">{total} registered students</p></div>
      </div>

      <div className="relative mb-5 max-w-sm">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search by name or email…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      : (
        <>
          <div className="card overflow-hidden mb-4">
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>#</th><th>Student</th><th>Email</th><th>Joined</th><th>Actions</th></tr></thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id}>
                      <td className="text-slate-400 text-xs">{(page-1)*LIMIT+i+1}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {u.name?.[0]?.toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-800">{u.name}</span>
                        </div>
                      </td>
                      <td className="text-slate-500 text-sm">{u.email}</td>
                      <td className="text-slate-400 text-xs">{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button onClick={() => viewUser(u.id)} className="btn-ghost btn-sm !px-2 hover:text-primary"><Eye className="w-3.5 h-3.5" /></button>
                          <button onClick={() => del(u.id)}      className="btn-ghost btn-sm !px-2 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Showing {Math.min((page-1)*LIMIT+1, total)}–{Math.min(page*LIMIT, total)} of {total}</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p-1)} className="btn-secondary btn-sm disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
              <span className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-semibold text-slate-700">{page}</span>
              <button disabled={page*LIMIT >= total} onClick={() => setPage(p => p+1)} className="btn-secondary btn-sm disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        </>
      )}

      {/* User detail panel */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="card p-6 w-full max-w-sm animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="text-center mb-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-indigo-500 text-white text-2xl font-extrabold flex items-center justify-center mx-auto mb-3">
                {selected.name?.[0]?.toUpperCase()}
              </div>
              <h3 className="font-bold text-slate-800 text-lg">{selected.name}</h3>
              <p className="text-slate-400 text-sm">{selected.email}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label:'Attempts',  value: selected.stats?.attempts  ?? 0 },
                { label:'Avg Score', value: Number(selected.stats?.avg_score  || 0).toFixed(1) },
                { label:'Best',      value: Number(selected.stats?.best_score || 0).toFixed(1) },
              ].map(({ label, value }) => (
                <div key={label} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-lg font-extrabold text-slate-800">{value}</p>
                  <p className="text-xs text-slate-500">{label}</p>
                </div>
              ))}
            </div>
            <button onClick={() => setSelected(null)} className="btn-secondary w-full justify-center mt-5">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
export default AdminUsers;
