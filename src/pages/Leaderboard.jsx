/* ── Leaderboard.jsx ── */
import { useEffect, useState } from 'react';
import { analyticsService } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { Trophy, Medal, Target, Filter } from 'lucide-react';

const MEDAL = ['🥇','🥈','🥉'];

export function Leaderboard() {
  const { user } = useAuth();
  const [data, setData]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService.leaderboard()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const myRank = data.find(d => d.id === user?.id);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 animate-fade-in">
      <div className="page-header mb-6">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><Trophy className="w-6 h-6" /> Leaderboard</h1>
        <p className="text-indigo-200 text-sm mt-1">Top scorers across all mock tests</p>
      </div>

      {myRank && (
        <div className="card p-4 mb-5 border-2 border-primary bg-primary-50 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-extrabold text-lg">#{myRank.rank}</div>
          <div className="flex-1">
            <p className="font-bold text-primary">Your Rank</p>
            <p className="text-sm text-slate-500">{myRank.total_correct} correct answers • {Number(myRank.total_score).toFixed(1)} total score</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="card overflow-hidden">
          {data.length === 0 ? (
            <div className="empty-state py-16"><Trophy className="w-12 h-12 mb-3" /><p>No data yet</p></div>
          ) : (
            <table className="table">
              <thead><tr><th>Rank</th><th>Student</th><th>Score</th><th>Correct</th><th>Attempts</th></tr></thead>
              <tbody>
                {data.map((row, i) => {
                  const isMe = row.id === user?.id;
                  return (
                    <tr key={row.id} className={isMe ? '!bg-primary-50' : ''}>
                      <td><span className="font-extrabold text-lg">{i < 3 ? MEDAL[i] : `#${row.rank}`}</span></td>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold ${isMe ? 'bg-primary' : 'bg-slate-200 text-slate-600'}`}>
                            {row.name?.[0]?.toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-800">{row.name}{isMe && ' (You)'}</span>
                        </div>
                      </td>
                      <td><span className="font-bold text-slate-800">{Number(row.total_score).toFixed(1)}</span></td>
                      <td><span className="text-emerald-600 font-semibold">{row.total_correct}</span></td>
                      <td><span className="text-slate-500">{row.attempts}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
export default Leaderboard;
