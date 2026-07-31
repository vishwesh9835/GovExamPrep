import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { testService } from '../lib/api';
import { Clock, ChevronLeft, ChevronRight, CheckCircle2, XCircle, AlertCircle, Flag, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const OPTIONS = ['A', 'B', 'C', 'D'];
const OPTION_KEYS = ['option_a', 'option_b', 'option_c', 'option_d'];

/* ── Result screen ──────────────────────────────────────────── */
function ResultScreen({ result, test, answers, questions, onReview }) {
  const pct = Math.round((result.correct / result.total) * 100);
  const grade = pct >= 80 ? { label: 'Excellent!', color: 'text-emerald-600', bg: 'bg-emerald-50' }
              : pct >= 60 ? { label: 'Good Job!',  color: 'text-primary',     bg: 'bg-primary-50' }
              : pct >= 40 ? { label: 'Keep Going!', color: 'text-amber-600',   bg: 'bg-amber-50'  }
              :              { label: 'Need More Practice', color: 'text-red-500', bg: 'bg-red-50' };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 animate-slide-up">
      <div className={`card p-8 text-center mb-6 ${grade.bg}`}>
        <div className={`text-5xl font-extrabold ${grade.color} mb-1`}>{pct}%</div>
        <div className="text-2xl font-bold text-slate-800 mt-1">{grade.label}</div>
        <p className="text-slate-500 text-sm mt-2">{test?.test_name}</p>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Score',       value: Number(result.score).toFixed(1), color: 'text-primary' },
          { label: 'Correct',     value: result.correct,   color: 'text-emerald-600' },
          { label: 'Wrong',       value: result.wrong,     color: 'text-red-500'     },
          { label: 'Skipped',     value: result.unanswered,color: 'text-slate-500'   },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4 text-center">
            <div className={`text-2xl font-extrabold ${color}`}>{value}</div>
            <div className="text-xs text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={onReview} className="btn-primary flex-1 justify-center">Review Answers</button>
        <Link to="/mock-tests" className="btn-secondary flex-1 justify-center">Back to Tests</Link>
      </div>
    </div>
  );
}

/* ── Review screen ──────────────────────────────────────────── */
function ReviewScreen({ questions, answers, correctAnswers }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4 animate-fade-in">
      <h2 className="text-xl font-bold text-slate-800">Answer Review</h2>
      {questions.map((q, idx) => {
        const selected = answers[q.id];
        const correct  = correctAnswers[q.id];
        const isRight  = selected === correct;
        const skipped  = selected === undefined || selected === null;
        return (
          <div key={q.id} className={`card p-5 border-l-4 ${skipped ? 'border-slate-300' : isRight ? 'border-emerald-500' : 'border-red-400'}`}>
            <div className="flex items-start gap-3 mb-3">
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{idx + 1}</span>
              <p className="text-sm font-medium text-slate-800">{q.question_text}</p>
              {skipped ? <AlertCircle className="w-4 h-4 text-slate-400 ml-auto flex-shrink-0" />
                : isRight ? <CheckCircle2 className="w-4 h-4 text-emerald-500 ml-auto flex-shrink-0" />
                : <XCircle className="w-4 h-4 text-red-400 ml-auto flex-shrink-0" />}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ml-9">
              {OPTION_KEYS.map((key, i) => {
                const isCorrectOpt = i === correct;
                const isSelectedOpt = i === selected;
                return (
                  <div key={key} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm
                    ${isCorrectOpt ? 'bg-emerald-100 text-emerald-800 font-semibold border border-emerald-300'
                      : isSelectedOpt && !isCorrectOpt ? 'bg-red-100 text-red-700 border border-red-300'
                      : 'bg-slate-50 text-slate-600'}`}>
                    <span className="font-bold w-4">{OPTIONS[i]}.</span>
                    <span className="truncate">{q[key]}</span>
                  </div>
                );
              })}
            </div>
            {q.explanation && (
              <div className="mt-3 ml-9 px-3 py-2 bg-blue-50 text-blue-800 text-xs rounded-lg border border-blue-200">
                💡 {q.explanation}
              </div>
            )}
          </div>
        );
      })}
      <Link to="/mock-tests" className="btn-primary w-full justify-center mt-4">
        Back to Tests
      </Link>
    </div>
  );
}

/* ── Main attempt component ─────────────────────────────────── */
export default function MockTestAttempt() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [test,    setTest]    = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});   // { questionId: optionIndex }
  const [flagged, setFlagged] = useState(new Set());
  const [timeLeft,setTimeLeft]= useState(null);
  const [phase,   setPhase]   = useState('loading'); // loading | attempt | result | review
  const [result,  setResult]  = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const startTime = useRef(Date.now());
  const timerRef  = useRef(null);

  // Load test
  useEffect(() => {
    testService.get(id)
      .then(r => {
        setTest(r.data);
        setTimeLeft(r.data.time_limit * 60);
        setPhase('attempt');
        startTime.current = Date.now();
      })
      .catch(() => { toast.error('Test not found'); navigate('/mock-tests'); });
  }, [id]);

  // Timer
  useEffect(() => {
    if (phase !== 'attempt' || timeLeft === null) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleSubmit(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, timeLeft === null]);

  const handleSubmit = useCallback(async (auto = false) => {
    if (submitting) return;
    clearInterval(timerRef.current);
    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTime.current) / 1000);
    const answerPayload = (test?.questions || []).map(q => ({
      question_id:     q.id,
      selected_answer: answers[q.id] ?? null,
    }));
    try {
      const r = await testService.submit(id, { answers: answerPayload, time_taken: timeTaken });
      setResult(r.data);
      setPhase('result');
      if (auto) toast('⏰ Time up! Test auto-submitted.');
      else toast.success('Test submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submit failed');
      setSubmitting(false);
    }
  }, [answers, id, test, submitting]);

  if (phase === 'loading') return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (phase === 'result')  return <ResultScreen result={result} test={test} answers={answers} questions={test.questions} onReview={() => setPhase('review')} />;
  if (phase === 'review')  return <ReviewScreen questions={test.questions} answers={answers} correctAnswers={result.correct_answers} />;

  const questions   = test.questions || [];
  const q           = questions[current];
  const totalQ      = questions.length;
  const answered    = Object.keys(answers).length;
  const mins        = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs        = String(timeLeft % 60).padStart(2, '0');
  const timeWarning = timeLeft < 120;

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 animate-fade-in">
      {/* Top bar */}
      <div className="flex items-center justify-between bg-white border border-slate-100 rounded-2xl px-5 py-3 mb-5 shadow-card">
        <div className="min-w-0">
          <p className="font-bold text-slate-800 truncate">{test.test_name}</p>
          <p className="text-xs text-slate-400">{answered}/{totalQ} answered</p>
        </div>
        <div className={`flex items-center gap-2 text-lg font-mono font-bold px-4 py-2 rounded-xl ${timeWarning ? 'bg-red-100 text-red-600 animate-pulse-slow' : 'bg-slate-100 text-slate-700'}`}>
          <Clock className="w-4 h-4" /> {mins}:{secs}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_260px] gap-5">
        {/* Question panel */}
        <div className="card p-6 space-y-5">
          {/* Q header */}
          <div className="flex items-center justify-between">
            <span className="badge badge-primary">Q {current + 1} / {totalQ}</span>
            <div className="flex items-center gap-2">
              {flagged.has(q.id) && <span className="badge badge-warning"><Flag className="w-3 h-3" /> Flagged</span>}
              <span className={`badge ${q.difficulty === 'easy' ? 'badge-success' : q.difficulty === 'hard' ? 'badge-danger' : 'badge-warning'}`}>
                {q.difficulty}
              </span>
            </div>
          </div>

          <p className="text-base font-semibold text-slate-800 leading-relaxed">{q.question_text}</p>

          <div className="space-y-3">
            {OPTION_KEYS.map((key, i) => {
              const selected = answers[q.id] === i;
              return (
                <button
                  key={key}
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: i }))}
                  className={`w-full text-left flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 text-sm font-medium transition-all
                    ${selected ? 'border-primary bg-primary-50 text-primary shadow-sm'
                              : 'border-slate-200 hover:border-primary/40 hover:bg-slate-50 text-slate-700'}`}
                >
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0
                    ${selected ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {OPTIONS[i]}
                  </span>
                  {q[key]}
                </button>
              );
            })}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button disabled={current === 0} onClick={() => setCurrent(c => c - 1)} className="btn-secondary btn-sm disabled:opacity-40">
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => setFlagged(f => { const n = new Set(f); n.has(q.id) ? n.delete(q.id) : n.add(q.id); return n; })}
                className={`btn-sm flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-medium text-xs transition-all
                  ${flagged.has(q.id) ? 'bg-amber-100 text-amber-700 border-amber-300' : 'border-slate-200 text-slate-500 hover:bg-amber-50'}`}>
                <Flag className="w-3.5 h-3.5" /> {flagged.has(q.id) ? 'Unflag' : 'Flag'}
              </button>
              {answers[q.id] !== undefined && (
                <button onClick={() => setAnswers(a => { const n = { ...a }; delete n[q.id]; return n; })}
                  className="btn-sm border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-500 px-3 py-1.5 rounded-lg text-xs font-medium">
                  Clear
                </button>
              )}
            </div>
            {current < totalQ - 1 ? (
              <button onClick={() => setCurrent(c => c + 1)} className="btn-primary btn-sm">
                Next <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={() => handleSubmit(false)} disabled={submitting} className="btn-primary btn-sm !bg-emerald-600 hover:!bg-emerald-700">
                <Send className="w-4 h-4" /> Submit
              </button>
            )}
          </div>
        </div>

        {/* Question palette */}
        <div className="card p-4 h-fit sticky top-20">
          <p className="text-sm font-bold text-slate-700 mb-3">Question Palette</p>
          <div className="grid grid-cols-5 gap-1.5 mb-4">
            {questions.map((ques, i) => {
              const isDone    = answers[ques.id] !== undefined;
              const isFlagged = flagged.has(ques.id);
              const isCurrent = i === current;
              return (
                <button key={ques.id} onClick={() => setCurrent(i)}
                  className={`w-full aspect-square rounded-lg text-xs font-bold transition-all
                    ${isCurrent ? 'ring-2 ring-primary ring-offset-1' : ''}
                    ${isFlagged ? 'bg-amber-400 text-white'
                      : isDone   ? 'bg-emerald-500 text-white'
                      :            'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="space-y-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-emerald-500" /> Answered ({answered})</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-slate-200" /> Not answered ({totalQ - answered})</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-amber-400" /> Flagged ({flagged.size})</div>
          </div>
          <button onClick={() => handleSubmit(false)} disabled={submitting}
            className="btn-primary w-full justify-center mt-4 !bg-emerald-600 hover:!bg-emerald-700">
            {submitting ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><Send className="w-4 h-4" /> Submit Test</>}
          </button>
        </div>
      </div>
    </div>
  );
}
