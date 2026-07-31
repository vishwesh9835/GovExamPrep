/* ── DailyQuiz.jsx ── */
import { useEffect, useState, useRef } from 'react';
import { quizService } from '../lib/api';
import { Zap, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const OPTIONS = ['A', 'B', 'C', 'D'];
const KEYS    = ['option_a','option_b','option_c','option_d'];

export function DailyQuiz() {
  const [quiz,     setQuiz]     = useState(null);
  const [questions,setQuestions]= useState([]);
  const [answers,  setAnswers]  = useState({});
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [phase,    setPhase]    = useState('quiz'); // quiz | result
  const [current,  setCurrent]  = useState(0);
  const [timeLeft, setTimeLeft] = useState(10 * 60); // 10 min quiz
  const timerRef = useRef(null);

  useEffect(() => {
    quizService.today()
      .then(r => {
        setQuiz(r.data.quiz);
        setQuestions(r.data.questions || []);
        if (r.data.already_attempted) {
          setResult(r.data.attempt);
          setPhase('done');
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (phase !== 'quiz') return;
    timerRef.current = setInterval(() => setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); handleSubmit(); return 0; } return t - 1; }), 1000);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const handleSubmit = async () => {
    clearInterval(timerRef.current);
    const payload = questions.map(q => ({ question_id: q.id, selected_answer: answers[q.id] ?? null }));
    try {
      const r = await quizService.submit({ quiz_id: quiz.id, answers: payload });
      setResult(r.data);
      setPhase('result');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submit failed');
    }
  };

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const pct  = result ? Math.round((result.correct / result.total) * 100) : 0;

  if (loading) return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  if (!quiz) return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <Zap className="w-16 h-16 text-amber-400 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-slate-700">No quiz today yet</h2>
      <p className="text-slate-400 text-sm mt-2">Check back later — the admin will publish a quiz soon.</p>
    </div>
  );

  if (phase === 'done') return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="card p-10"><CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto mb-4" /><h2 className="text-2xl font-bold text-slate-800">Already Submitted!</h2><p className="text-slate-500 mt-2">You've already taken today's quiz. Come back tomorrow!</p></div>
    </div>
  );

  if (phase === 'result') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 animate-slide-up">
        <div className={`card p-8 text-center mb-6 ${pct >= 70 ? 'bg-emerald-50' : pct >= 40 ? 'bg-amber-50' : 'bg-red-50'}`}>
          <div className={`text-5xl font-extrabold mb-2 ${pct >= 70 ? 'text-emerald-600' : pct >= 40 ? 'text-amber-600' : 'text-red-500'}`}>{pct}%</div>
          <p className="text-lg font-bold text-slate-700">Quiz Complete!</p>
          <div className="flex justify-center gap-6 mt-4 text-sm">
            <span className="text-emerald-600 font-semibold">✓ {result.correct} Correct</span>
            <span className="text-red-500 font-semibold">✗ {result.total - result.correct} Wrong</span>
            <span className="text-slate-400">/ {result.total} Total</span>
          </div>
        </div>
        {questions.map((q, i) => {
          const sel = answers[q.id]; const cor = result.correct_answers?.[q.id];
          return (
            <div key={q.id} className={`card p-4 mb-3 border-l-4 ${sel === cor ? 'border-emerald-400' : 'border-red-400'}`}>
              <p className="text-sm font-semibold text-slate-800 mb-3">{i + 1}. {q.question_text}</p>
              <div className="grid grid-cols-2 gap-2">{KEYS.map((k, j) => (
                <div key={k} className={`px-3 py-2 rounded-lg text-xs font-medium ${j === cor ? 'bg-emerald-100 text-emerald-800' : j === sel && sel !== cor ? 'bg-red-100 text-red-700' : 'bg-slate-50 text-slate-500'}`}>
                  <span className="font-bold">{OPTIONS[j]}.</span> {q[k]}
                </div>
              ))}</div>
            </div>
          );
        })}
      </div>
    );
  }

  const q = questions[current];
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
      <div className="page-header mb-5 flex items-center justify-between">
        <div><h1 className="text-xl font-extrabold flex items-center gap-2"><Zap className="w-5 h-5" /> Daily Quiz</h1><p className="text-indigo-200 text-xs mt-0.5">{quiz.quiz_date}</p></div>
        <div className={`flex items-center gap-2 font-mono font-bold text-lg px-4 py-2 rounded-xl ${timeLeft < 60 ? 'bg-red-100 text-red-600' : 'bg-white/20 text-white'}`}>
          <Clock className="w-4 h-4" /> {mins}:{secs}
        </div>
      </div>
      <div className="flex gap-2 mb-5">{questions.map((_, i) => <div key={i} className={`flex-1 h-1.5 rounded-full transition-all ${i < current ? 'bg-primary' : i === current ? 'bg-primary/50' : 'bg-slate-200'}`} />)}</div>
      <div className="card p-6 space-y-5">
        <p className="text-xs text-slate-400 font-medium">Question {current + 1} of {questions.length}</p>
        <p className="text-base font-semibold text-slate-800">{q.question_text}</p>
        <div className="space-y-3">
          {KEYS.map((k, i) => (
            <button key={k} onClick={() => setAnswers(a => ({ ...a, [q.id]: i }))}
              className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${answers[q.id] === i ? 'border-primary bg-primary-50 text-primary' : 'border-slate-200 hover:border-primary/30 text-slate-700'}`}>
              <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center flex-shrink-0 ${answers[q.id] === i ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500'}`}>{OPTIONS[i]}</span>
              {q[k]}
            </button>
          ))}
        </div>
        <div className="flex gap-3 pt-2">
          {current < questions.length - 1
            ? <button onClick={() => setCurrent(c => c + 1)} className="btn-primary flex-1 justify-center">Next →</button>
            : <button onClick={handleSubmit} className="btn-primary flex-1 justify-center !bg-emerald-600">Submit Quiz</button>}
        </div>
      </div>
    </div>
  );
}
export default DailyQuiz;
