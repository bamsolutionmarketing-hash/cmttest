'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  BookOpen, 
  Target, 
  Zap, 
  ChevronRight, 
  Clock, 
  Layers, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Activity,
  Award,
  Info
} from 'lucide-react';

type Mode = 'select' | 'learn' | 'practice' | 'drill';

export default function TopicTrainingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const moduleId = params.moduleId as string;
  const topicId = params.topicId as string;
  const initialMode = (searchParams.get('mode') as Mode) || 'select';

  const [mode, setMode] = useState<Mode>(initialMode);

  useEffect(() => {
    const m = searchParams.get('mode') as Mode;
    if (m && ['learn', 'practice', 'drill'].includes(m)) {
      setMode(m);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />

      <header className="px-8 py-6 relative z-20">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href={`/training/${moduleId}`} className="inline-flex items-center gap-2 text-[10px] font-black tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
              <ArrowLeft size={14} /> Back to Module
            </Link>
            <div className="w-px h-4 bg-slate-200" />
            <span className="text-xs font-black text-slate-900 tracking-tighter italic">
              Topic <span className="text-blue-600">{topicId}</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-10 relative z-10">
        <AnimatePresence mode="wait">
          {mode === 'select' && (
            <motion.div 
              key="select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ModeSelector topicId={topicId} onSelect={setMode} />
            </motion.div>
          )}
          {mode === 'learn' && (
            <motion.div 
              key="learn"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <LearnMode topicId={topicId} onBack={() => setMode('select')} />
            </motion.div>
          )}
          {mode === 'practice' && (
            <motion.div 
              key="practice"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <PracticeMode topicId={topicId} onBack={() => setMode('select')} />
            </motion.div>
          )}
          {mode === 'drill' && (
            <motion.div 
              key="drill"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <DrillMode topicId={topicId} onBack={() => setMode('select')} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// ─── MODE SELECTOR ───────────────────────────────────────────

function ModeSelector({ topicId, onSelect }: { topicId: string; onSelect: (m: Mode) => void }) {
  const modes = [
    { 
      mode: 'learn' as Mode, 
      icon: <BookOpen className="text-blue-600" />, 
      title: 'Foundation', 
      desc: 'Theory cards — read and self-assess', 
      sub: '+5 XP per card',
      color: 'bg-blue-50'
    },
    { 
      mode: 'practice' as Mode, 
      icon: <Target className="text-emerald-600" />, 
      title: 'Calibration', 
      desc: '10-question quiz with detailed feedback', 
      sub: '+10 XP per correct',
      color: 'bg-emerald-50'
    },
    { 
      mode: 'drill' as Mode, 
      icon: <Zap className="text-amber-600" />, 
      title: 'Rapid Fire', 
      desc: '20 high-velocity questions', 
      sub: '15s limit · streak bonuses',
      color: 'bg-amber-50'
    },
  ];

  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="j-heading-hero">
          Operational <br />
          <span className="text-blue-600">Protocols.</span>
        </h1>
        <p className="text-slate-500 font-medium text-lg max-w-xl italic">
          Select a training methodology for Topic {topicId}.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {modes.map(m => (
          <button
            key={m.mode}
            onClick={() => onSelect(m.mode)}
            className="j-card p-8 bg-white border-none shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all group text-left flex flex-col h-full"
          >
            <div className={`w-14 h-14 rounded-[1.5rem] ${m.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500`}>
              {m.icon}
            </div>
            <div className="flex-1 space-y-2">
              <h3 className="text-xl font-black text-slate-900 italic tracking-tighter">{m.title}</h3>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">{m.desc}</p>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-50">
              <span className="text-[9px] font-black text-slate-400 tracking-[0.2em]">{m.sub}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── LEARN MODE ──────────────────────────────────────────────

function LearnMode({ topicId, onBack }: { topicId: string; onBack: () => void }) {
  const [cards, setCards] = useState<any[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    fetch('/api/training/learn/start', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic_id: topicId }),
    }).then(r => r.json()).then(d => {
      if (d.error) setCards([]);
      else setCards(d.cards || []);
    }).catch(() => setCards([]));
  }, [topicId]);

  function respond(type: 'got_it' | 'review') {
    const card = cards[idx];
    const newResponses = { ...responses, [card.card_id]: type };
    setResponses(newResponses);

    if (idx + 1 >= cards.length) {
      fetch('/api/training/learn/complete', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic_id: topicId, responses: newResponses, cards }),
      }).then(r => r.json()).then(d => { setResult(d); setDone(true); }).catch(() => setDone(true));
    } else {
      setIdx(idx + 1);
      setFlipped(false);
    }
  }

  if (cards.length === 0) {
    return (
      <div className="j-card p-12 text-center space-y-6">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <AlertCircle size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-slate-900 italic tracking-tighter">Protocol Data Unavailable</h2>
          <p className="text-sm text-slate-500 font-medium italic">Knowledge base for Topic {topicId} is currently offline or under maintenance.</p>
        </div>
        <button onClick={onBack} className="j-btn-primary px-8 py-3 italic text-[10px]">Return to Base</button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="j-card p-12 bg-white text-center space-y-8 shadow-2xl shadow-slate-200/50">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
           <CheckCircle2 size={40} />
        </div>
        <div>
           <h2 className="text-3xl font-black text-slate-900 italic tracking-tighter">Foundation Complete</h2>
           <p className="text-slate-400 font-medium mt-2">Iterative review verified for Topic {topicId}.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
           <div className="p-6 rounded-[1.5rem] bg-slate-50">
              <div className="text-[8px] font-black text-slate-400 tracking-widest mb-1">Mastery</div>
              <div className="text-2xl font-black italic text-slate-900">{result?.got_it_count}/{result?.total_cards}</div>
           </div>
           <div className="p-6 rounded-[1.5rem] bg-blue-50">
              <div className="text-[8px] font-black text-blue-400 tracking-widest mb-1">XP Earned</div>
              <div className="text-2xl font-black italic text-blue-600">+{result?.xp_earned}</div>
           </div>
        </div>
        <button onClick={onBack} className="j-btn-primary px-12 py-5 italic tracking-widest">Return to Base</button>
      </div>
    );
  }

  const card = cards[idx];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-[10px] font-black text-slate-400 tracking-widest flex items-center gap-2 hover:text-slate-900 transition-colors">
          <ArrowLeft size={14} /> Abort
        </button>
        <div className="flex flex-col items-end">
           <span className="text-[9px] font-black text-slate-400 tracking-widest">Card Index</span>
           <span className="text-xs font-black italic text-slate-900">{idx + 1} of {cards.length}</span>
        </div>
      </div>

      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-blue-600"
          initial={{ width: 0 }}
          animate={{ width: `${((idx + 1) / cards.length) * 100}%` }}
        />
      </div>

      <motion.div
        key={idx}
        layoutId={`card-${idx}`}
        onClick={() => setFlipped(!flipped)}
        className="j-card p-12 min-h-[350px] bg-white shadow-2xl shadow-slate-200/50 cursor-pointer flex flex-col items-center justify-center text-center group relative overflow-hidden"
      >
        <div className="absolute top-6 left-8 text-[8px] font-black text-slate-200 tracking-[0.3em]">Knowledge Module</div>
        
        <AnimatePresence mode="wait">
          {!flipped ? (
            <motion.div 
              key="front"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <p className="text-2xl font-black text-slate-900 italic tracking-tighter leading-tight max-w-xl">{card.front}</p>
              <div className="text-[9px] font-black text-blue-400 tracking-widest animate-pulse mt-8 flex items-center justify-center gap-2">
                 <Activity size={12} /> Tap to calibrate
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="back"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <p className="text-lg font-medium text-slate-600 leading-relaxed max-w-xl whitespace-pre-line">{card.back}</p>
              <div className="mt-8 p-6 rounded-2xl bg-blue-50 border border-blue-100 text-left">
                <div className="text-[8px] font-black text-blue-400 tracking-widest mb-2 flex items-center gap-2">
                  <Award size={12} /> Critical insight
                </div>
                <p className="text-sm font-black italic text-slate-900 tracking-tighter">{card.key_point}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="flex gap-4">
        <button
          onClick={() => respond('review')}
          className="flex-1 py-5 rounded-[1.5rem] bg-white border-2 border-slate-100 text-[10px] font-black italic tracking-widest text-slate-400 hover:border-slate-900 hover:text-slate-900 transition-all"
        >
          Review Required
        </button>
        <button
          onClick={() => respond('got_it')}
          className="flex-1 py-5 rounded-[1.5rem] bg-slate-900 text-white text-[10px] font-black italic tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10"
        >
          Calibrated →
        </button>
      </div>
    </div>
  );
}

// ─── PRACTICE MODE ───────────────────────────────────────────

function PracticeMode({ topicId, onBack }: { topicId: string; onBack: () => void }) {
  const [sessionId, setSessionId] = useState('');
  const [questions, setQuestions] = useState<any[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/training/practice/start', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic_id: topicId }),
    }).then(r => r.json()).then(d => {
      setSessionId(d.session_id);
      setQuestions(d.questions || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [topicId]);

  function selectAnswer(option: string) {
    const q = questions[idx];
    setAnswers(prev => ({ ...prev, [q.question_number]: option }));
  }

  function submitAll() {
    fetch('/api/training/practice/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, answers }),
    }).then(r => r.json()).then(d => setResults(d)).catch(() => {});
  }

  function nextQuestion() {
    if (idx + 1 >= questions.length) {
      submitAll();
    } else {
      setIdx(idx + 1);
    }
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <div className="text-slate-400 font-black italic tracking-widest text-[10px]">Initializing Simulation...</div>
    </div>
  );

  if (questions.length === 0) {
    return (
      <div className="j-card p-12 text-center space-y-6">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <AlertCircle size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-slate-900 italic tracking-tighter">Simulation Offline</h2>
          <p className="text-sm text-slate-500 font-medium italic">No practice questions found for Topic {topicId}.</p>
        </div>
        <button onClick={onBack} className="j-btn-primary px-8 py-3 italic text-[10px]">Return to Base</button>
      </div>
    );
  }

  if (results) {
    return (
      <div className="space-y-12">
        <div className="j-card p-12 bg-white text-center space-y-8 shadow-2xl shadow-slate-200/50 relative overflow-hidden">
           <div className={`absolute top-0 left-0 w-full h-2 ${results.passed ? 'bg-emerald-500' : 'bg-red-500'}`} />
           <div className="space-y-4">
              <div className={`text-6xl font-black italic leading-none tabular-nums ${results.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                {results.percentage}%
              </div>
              <h2 className="text-xl font-black text-slate-900 italic tracking-tighter">
                Session {results.passed ? 'Verified' : 'Unstable'}
              </h2>
           </div>
           
           <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50">
                 <div className="text-[8px] font-black text-slate-400 tracking-widest mb-1">Correct</div>
                 <div className="text-xl font-black italic text-slate-900">{results.score}/{results.total}</div>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50">
                 <div className="text-[8px] font-black text-blue-400 tracking-widest mb-1">XP</div>
                 <div className="text-xl font-black italic text-blue-600">+{results.xp_earned}</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 text-white">
                 <div className="text-[8px] font-black text-slate-500 tracking-widest mb-1">Status</div>
                 <div className={`text-[10px] font-black italic ${results.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                    {results.passed ? 'Passed' : 'Failed'}
                 </div>
              </div>
           </div>
           <button onClick={onBack} className="j-btn-primary px-12 py-5 italic tracking-widest">Return to Deck</button>
        </div>

        <div className="space-y-6">
          <h3 className="text-[10px] font-black text-slate-400 tracking-widest px-4 flex items-center gap-2">
            <Layers size={14} /> Session Review
          </h3>
          <div className="space-y-4">
            {(results.results || []).map((r: any) => {
              const qData = questions.find((q: any) => q.question_number === r.question_number);
              return (
                <div key={r.question_number} className={`j-card p-8 bg-white border-none shadow-sm ${r.is_correct ? 'border-l-4 border-emerald-500' : 'border-l-4 border-red-500'}`}>
                  <div className="flex items-start justify-between mb-4">
                     <span className="text-[10px] font-black text-slate-300 font-mono tracking-widest">Q{r.question_number}</span>
                     {r.is_correct ? <CheckCircle2 className="text-emerald-500" size={20} /> : <XCircle className="text-red-500" size={20} />}
                  </div>
                  <p className="text-sm font-black italic text-slate-900 tracking-tighter mb-6">{qData?.question}</p>
                  
                  <div className="grid md:grid-cols-2 gap-4 mb-6">
                    <div className={`p-4 rounded-2xl border ${r.is_correct ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                       <span className="text-[8px] font-black text-slate-400 tracking-widest block mb-1">Your Protocol</span>
                       <span className={`text-xs font-black italic ${r.is_correct ? 'text-emerald-600' : 'text-red-600'}`}>{r.user_answer}</span>
                    </div>
                    {!r.is_correct && (
                      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                        <span className="text-[8px] font-black text-slate-400 tracking-widest block mb-1">Target Protocol</span>
                        <span className="text-xs font-black italic text-emerald-600">{r.correct_option}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="p-6 rounded-[1.5rem] bg-slate-50 border border-slate-100">
                    <div className="text-[8px] font-black text-slate-400 tracking-widest mb-2 flex items-center gap-2">
                       <Info size={12} /> Calibration Analysis
                    </div>
                    <p className="text-xs font-medium text-slate-600 leading-relaxed italic">{r.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  const selected = answers[q?.question_number];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-[10px] font-black text-slate-400 tracking-widest flex items-center gap-2 hover:text-slate-900 transition-colors">
          <ArrowLeft size={14} /> Abort
        </button>
        <div className="flex flex-col items-end">
           <span className="text-[9px] font-black text-slate-400 tracking-widest">Protocol Index</span>
           <span className="text-xs font-black italic text-slate-900">{idx + 1} of {questions.length}</span>
        </div>
      </div>

      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-blue-600"
          initial={{ width: 0 }}
          animate={{ width: `${((idx + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="j-card p-10 md:p-14 bg-white shadow-2xl shadow-slate-200/50 space-y-10">
        <div className="space-y-4">
           <div className="text-[8px] font-black text-blue-400 tracking-[0.3em] flex items-center gap-2">
              <Activity size={12} /> Logic Verification
           </div>
           <p className="text-2xl font-black text-slate-900 italic tracking-tighter leading-tight">{q?.question}</p>
        </div>

        <div className="grid gap-3">
          {(q?.options || []).map((opt: string, i: number) => {
            const label = ['A', 'B', 'C', 'D'][i];
            const isSelected = selected === label;
            return (
              <button
                key={i}
                onClick={() => selectAnswer(label)}
                className={`w-full text-left p-6 rounded-[1.5rem] border-2 transition-all group flex items-center gap-6 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white shadow-xl shadow-slate-900/20'
                    : 'border-slate-50 bg-slate-50 hover:border-blue-200 hover:bg-white text-slate-900'
                }`}
              >
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black italic text-[10px] transition-colors ${
                   isSelected ? 'bg-white/10 text-white' : 'bg-white text-slate-400 group-hover:text-blue-600'
                }`}>{label}</span>
                <span className="text-sm font-black italic tracking-tighter flex-1">{opt}</span>
                {isSelected && <CheckCircle2 size={18} className="text-blue-400" />}
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={nextQuestion}
        disabled={!selected}
        className={`w-full py-5 rounded-[2rem] text-[10px] font-black italic tracking-widest transition-all ${
          selected ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20 hover:bg-blue-700 active:scale-[0.98]' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
        }`}
      >
        {idx + 1 >= questions.length ? 'Finalize Verification' : 'Proceed to Next Protocol'}
      </button>
    </div>
  );
}

// ─── DRILL MODE ──────────────────────────────────────────────

function DrillMode({ topicId, onBack }: { topicId: string; onBack: () => void }) {
  const [sessionId, setSessionId] = useState('');
  const [questions, setQuestions] = useState<any[]>([]);
  const [idx, setIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<any[]>([]);
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [startTime, setStartTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    fetch('/api/training/drill/start', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic_id: topicId }),
    }).then(r => r.json()).then(d => {
      setSessionId(d.session_id);
      setQuestions(d.questions || []);
      setStartTime(Date.now());
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [topicId]);

  useEffect(() => {
    if (loading || results) return;
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const left = Math.max(0, 15 - elapsed);
      setTimeLeft(left);
      if (left <= 0) {
        handleAnswer('TIMEOUT');
      }
    }, 100);
    return () => clearInterval(interval);
  }, [idx, startTime, loading, results]);

  const handleAnswer = useCallback((option: string) => {
    if (flash || results) return;
    const q = questions[idx];
    if (!q) return;

    const timeMs = Date.now() - startTime;
    const entry = { question_number: q.question_number, answer: option, time_ms: timeMs };
    const newAnswers = [...userAnswers, entry];
    setUserAnswers(newAnswers);

    setFlash('correct');

    setTimeout(() => {
      setFlash(null);
      if (idx + 1 >= questions.length) {
        fetch('/api/training/drill/submit', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session_id: sessionId, answers: newAnswers }),
        }).then(r => r.json()).then(d => setResults(d)).catch(() => {});
      } else {
        setIdx(idx + 1);
        setStartTime(Date.now());
        setTimeLeft(15);
      }
    }, 300);
  }, [idx, questions, startTime, userAnswers, flash, results, sessionId]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      <div className="text-slate-400 font-black italic tracking-widest text-[10px]">Initializing Rapid Drill...</div>
    </div>
  );

  if (results) {
    return (
      <div className="j-card p-12 bg-slate-900 text-white text-center space-y-10 shadow-2xl shadow-slate-900/40">
        <div className="w-20 h-20 bg-blue-500/10 text-blue-400 rounded-full flex items-center justify-center mx-auto">
           <Zap size={40} fill="currentColor" />
        </div>
        <div className="space-y-4">
           <div className="text-6xl font-black italic text-white tabular-nums leading-none">
             {results.percentage}%
           </div>
           <h2 className="text-xl font-black italic tracking-tighter text-slate-500">Rapid Protocol Complete</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           <div className="p-6 rounded-[1.5rem] bg-white/5 border border-white/10">
              <div className="text-[8px] font-black text-slate-500 tracking-widest mb-1">Score</div>
              <div className="text-2xl font-black italic">{results.score}/{results.total}</div>
           </div>
           <div className="p-6 rounded-[1.5rem] bg-emerald-500/10 border border-emerald-500/20">
              <div className="text-[8px] font-black text-emerald-500/60 tracking-widest mb-1">Streak</div>
              <div className="text-2xl font-black italic text-emerald-400">{results.best_streak}</div>
           </div>
           <div className="p-6 rounded-[1.5rem] bg-amber-500/10 border border-amber-500/20">
              <div className="text-[8px] font-black text-amber-500/60 tracking-widest mb-1">Avg Time</div>
              <div className="text-2xl font-black italic text-amber-400">{results.avg_time_seconds}s</div>
           </div>
           <div className="p-6 rounded-[1.5rem] bg-blue-500/10 border border-blue-500/20">
              <div className="text-[8px] font-black text-blue-500/60 tracking-widest mb-1">XP</div>
              <div className="text-2xl font-black italic text-blue-400">+{results.xp_earned}</div>
           </div>
        </div>
        <button onClick={onBack} className="j-btn-primary px-16 py-5 bg-white text-slate-900 hover:bg-slate-100 italic">Return</button>
      </div>
    );
  }

  const q = questions[idx];
  const timerPercent = (timeLeft / 15) * 100;

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
           <span className="text-[9px] font-black text-slate-400 tracking-widest">Protocol</span>
           <span className="text-xs font-black italic text-slate-900">{idx + 1} of {questions.length}</span>
        </div>
        <div className="flex flex-col items-end">
           <span className="text-[9px] font-black text-slate-400 tracking-widest">Velocity</span>
           <span className={`text-xl font-black italic tabular-nums ${timeLeft <= 3 ? 'text-red-500' : 'text-slate-900'}`}>{Math.ceil(timeLeft)}s</span>
        </div>
      </div>

      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          className={`h-full transition-all duration-100 ${
            timeLeft <= 3 ? 'bg-red-500' : timeLeft <= 7 ? 'bg-amber-500' : 'bg-blue-600'
          }`}
          style={{ width: `${timerPercent}%` }}
        />
      </div>

      <div className="j-card p-12 bg-white shadow-2xl shadow-slate-200/50 space-y-12 min-h-[400px] flex flex-col justify-center">
        <p className="text-3xl font-black text-slate-900 italic tracking-tighter leading-tight text-center max-w-2xl mx-auto">{q?.question}</p>

        <div className="grid grid-cols-2 gap-4">
          {(q?.options || []).map((opt: string, i: number) => {
            const label = ['A', 'B', 'C', 'D'][i];
            return (
              <button
                key={i}
                onClick={() => handleAnswer(label)}
                disabled={!!flash}
                className={`p-6 rounded-[1.5rem] border-2 transition-all flex items-center justify-center gap-4 group ${
                  flash ? 'opacity-50' : 'border-slate-50 bg-slate-50 hover:border-slate-900 hover:bg-white active:scale-95'
                }`}
              >
                <span className="text-sm font-black italic tracking-tighter text-slate-900">{opt}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
