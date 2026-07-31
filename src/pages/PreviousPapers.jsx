import { useEffect, useState } from 'react';
import { paperService } from '../lib/api';
import { FileText, Download, Filter } from 'lucide-react';

const CATS = ['All','UPSC','SSC','GATE','Banking','Railway','ESE','State PSC'];

export default function PreviousPapers() {
  const [papers,  setPapers]  = useState([]);
  const [cat,     setCat]     = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paperService.list(cat !== 'All' ? { category: cat } : {})
      .then(r => setPapers(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [cat]);

  // Group by category
  const grouped = papers.reduce((acc, p) => {
    (acc[p.category] = acc[p.category] || []).push(p);
    return acc;
  }, {});

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 animate-fade-in">
      <div className="page-header mb-6">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><FileText className="w-6 h-6" /> Previous Year Papers</h1>
        <p className="text-indigo-200 text-sm mt-1">Download and practice solved papers from 2020–2025</p>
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
        <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : papers.length === 0 ? (
        <div className="empty-state card py-16"><FileText className="w-14 h-14 mb-3" /><p>No papers found</p></div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <h2 className="font-bold text-slate-700 text-lg mb-3 flex items-center gap-2">
                <span className="w-1 h-6 bg-primary rounded-full" /> {category}
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map(paper => (
                  <div key={paper.id} className="card p-4 flex items-center gap-4 group">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 text-sm truncate">{paper.exam_name}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{paper.year}</p>
                    </div>
                    {paper.file_url ? (
                      <a href={paper.file_url} target="_blank" rel="noreferrer"
                        className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary-dark transition-colors flex-shrink-0">
                        <Download className="w-4 h-4" />
                      </a>
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0" title="Coming soon">
                        <Download className="w-4 h-4 text-slate-300" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
