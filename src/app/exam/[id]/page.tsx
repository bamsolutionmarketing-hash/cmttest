'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useExamTimer } from '@/hooks/useExamTimer';
import { 
  AlertCircle, 
  CheckCircle2, 
  XCircle,
  LayoutGrid,
  Send,
  Flag,
  ChevronRight,
  ChevronLeft,
  Info,
  Activity,
  Award,
  Zap,
  BookOpen,
  Layers,
  ArrowRight,
  Target
} from 'lucide-react';

export default function ActiveExamPage() {
  const params = useParams();
  const router = useRouter();
  const examId = params.id as string;

  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showNav, setShowNav] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [cheatAlert, setCheatAlert] = useState<string | null>(null);

  // Load exam from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem('activeExam');
    if (stored) {
      const data = JSON.parse(stored);
      setExam(data);
      setQuestions(data.questions || []);
    }
  }, []);

  const timeLimit = (exam?.metadata?.time_limit_minutes || 90) * 60;

  const submitExam = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/exam/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam_id: examId, answers }),
      });
      const data = await res.json();
      setResults(data);
      sessionStorage.removeItem('activeExam');
    } catch {
      setSubmitting(false);
    }
  }, [examId, answers, submitting]);

  useEffect(() => {
    if (results) return;

    const handleBlur = () => {
      setTabSwitches((prev) => {
        const updated = prev + 1;
        if (updated >= 3) {
          setCheatAlert("MAX tab switches exceeded. System locking...");
          submitExam();
        } else {
          setCheatAlert(`Warning: Focus loss detected (${updated}/3). Please stay inside the terminal.`);
        }
        return updated;
      });
    };

    const handleContext = (e: MouseEvent) => e.preventDefault();
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.ctrlKey && 
        (e.key === 'c' || e.key === 'v' || e.key === 'x' || e.key === 'u' || e.key === 'a')
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('contextmenu', handleContext);
    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('contextmenu', handleContext);
      window.removeEventListener('keydown', handleKey);
    };
  }, [results, submitExam]);

  const timer = useExamTimer(timeLimit, submitExam);

  // Start timer when exam loads
  useEffect(() => {
    if (exam && !timer.isRunning && !results) {
      timer.start();
    }
  }, [exam, timer, results]);

  if (!exam) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center text-2xl mx-auto">🔍</div>
          <p className="text-slate-500 font-bold uppercase italic text-sm">No active session found.</p>
          <Link href="/exam" className="j-btn-primary inline-flex">Start New Verification</Link>
        </div>
      </div>
    );
  }

  // ─── RESULTS SCREEN ──────────────────────────────────────

  if (results) {
    const sections = results.section_scores || {};

    return (
      <div className="min-h-screen bg-[#fafafa] relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />

        <header className="px-8 py-6 relative z-20">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <span className="text-xs font-black text-slate-900 tracking-tighter italic">
              Verification <span className="text-blue-600">Report</span>
            </span>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-8 py-12 relative z-10 space-y-12">
          <div className="text-center space-y-6">
            <div className={`w-24 h-24 rounded-[2.5rem] flex items-center justify-center text-5xl mx-auto shadow-xl ${results.passed ? 'bg-emerald-50 text-emerald-600 shadow-emerald-200/50' : 'bg-red-50 text-red-600 shadow-red-200/50'}`}>
              {results.passed ? '🏆' : '📊'}
            </div>
            
            <div className="space-y-2">
              <h1 className="text-5xl font-black text-slate-900 italic">
                {results.score}<span className="text-slate-300">/</span>{results.total_scored}
              </h1>
              <div className={`text-6xl font-black italic tabular-nums ${results.passed ? 'text-emerald-500' : 'text-red-500'}`}>
                {results.percentage}%
              </div>
            </div>

            <div className={`inline-flex px-8 py-3 rounded-2xl text-sm font-black italic tracking-widest ${results.passed ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-red-600 text-white shadow-lg shadow-red-600/20'}`}>
              {results.passed ? 'VERIFIED' : 'NOT VERIFIED'}
            </div>
            
            <p className="text-slate-400 font-bold tracking-widest text-[10px] italic">
              Pass Threshold: {results.pass_threshold}% · {results.time_expired ? 'Time Expired' : 'Normal Submission'}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Section breakdown */}
            <div className="j-card p-8 bg-white border-none shadow-xl shadow-slate-200/50 space-y-6">
              <h3 className="text-[10px] font-black text-slate-400 tracking-widest flex items-center gap-2">
                <Target size={14} /> Domain Performance
              </h3>
              <div className="space-y-4">
                {Object.entries(sections).map(([id, s]: any) => (
                  <div key={id} className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-black italic tracking-tighter">
                      <span className="text-slate-600 truncate max-w-[180px]">{s.label}</span>
                      <span className="text-slate-900">{s.correct}/{s.total} ({s.percentage}%)</span>
                    </div>
                    <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${
                          s.percentage >= 70 ? 'bg-emerald-500' : s.percentage >= 50 ? 'bg-blue-600' : 'bg-red-500'
                        }`}
                        style={{ width: `${s.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Insights / Action */}
            <div className="space-y-6">
               <div className="j-card p-8 bg-slate-900 text-white border-none shadow-2xl shadow-slate-900/20">
                  <h3 className="text-[10px] font-black text-slate-500 tracking-widest mb-4 italic">Post-Exam Analysis</h3>
                  <p className="text-sm font-medium leading-relaxed mb-6 italic text-slate-300">
                    {results.passed 
                      ? "Excellent performance. Your readiness for the actual CMT Level I is statistically high."
                      : "Performance below certification threshold. Focus on weak domains identified in the report."}
                  </p>
                  <Link href="/history" className="j-btn-primary w-full justify-center !rounded-2xl py-4 italic font-black text-[10px] tracking-widest">
                    View Full Analytics <ChevronRight size={14} />
                  </Link>
               </div>

               {results.passed && results.mode === 'full' && (
                 <div className="j-card p-8 bg-blue-600 text-white border-none shadow-2xl shadow-blue-600/20 space-y-6">
                    <div className="flex items-center gap-3">
                       <Award className="text-white" size={24} />
                       <h3 className="text-[10px] font-black text-blue-100 tracking-widest italic">Digital Certificate</h3>
                    </div>
                    <p className="text-sm font-medium italic text-blue-50 leading-relaxed">
                       Your performance meets certification standards. Claim your official digital credential and verification QR code.
                    </p>
                    
                    <div className="space-y-4">
                       <div className="relative">
                          <input 
                             type="email" 
                             id="cert-email"
                             placeholder="Enter your email" 
                             className="w-full bg-blue-700/50 border border-blue-500 rounded-2xl px-5 py-4 text-sm font-black italic text-white placeholder:text-blue-300 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
                          />
                       </div>
                       <button 
                          onClick={async () => {
                             const email = (document.getElementById('cert-email') as HTMLInputElement).value;
                             if (!email) return alert('Please enter a valid email.');
                             
                             const btn = document.getElementById('claim-btn') as HTMLButtonElement;
                             btn.disabled = true;
                             btn.innerText = 'Transmitting...';

                             try {
                                const res = await fetch('/api/automation/certificate', {
                                   method: 'POST',
                                   headers: { 'Content-Type': 'application/json' },
                                   body: JSON.stringify({
                                      token: results.certificate_token,
                                      email,
                                      name: 'Thomas V.',
                                      score: results.percentage,
                                      date: new Date().toLocaleDateString()
                                   })
                                });
                                const data = await res.json();
                                if (data.success) {
                                   btn.innerText = 'Certificate Sent!';
                                   btn.classList.replace('bg-white', 'bg-emerald-500');
                                   btn.classList.replace('text-blue-600', 'text-white');
                                } else {
                                   btn.innerText = 'Error. Try again.';
                                   btn.disabled = false;
                                }
                             } catch {
                                btn.innerText = 'Error. Try again.';
                                btn.disabled = false;
                             }
                          }}
                          id="claim-btn"
                          className="w-full py-4 rounded-2xl bg-white text-blue-600 text-[10px] font-black italic tracking-widest hover:bg-blue-50 transition-all active:scale-95 shadow-xl shadow-blue-900/10"
                       >
                          Claim Certificate
                       </button>
                    </div>
                 </div>
               )}

               <div className="flex gap-4">
                  <Link href="/exam" className="flex-1 flex items-center justify-center gap-2 px-4 py-4 rounded-[1.5rem] bg-white border-2 border-slate-900 text-slate-900 text-[10px] font-black italic tracking-widest hover:bg-slate-50 transition-all">
                    Retake Exam
                  </Link>
                  <Link href="/" className="flex-1 flex items-center justify-center gap-2 px-4 py-4 rounded-[1.5rem] bg-slate-900 text-white text-[10px] font-black italic tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10">
                    Home Base
                  </Link>
               </div>
            </div>
          </div>

          {/* Review section for Mini mode */}
          {results.review && (
            <div className="space-y-6">
              <h3 className="text-[10px] font-black text-slate-400 tracking-widest px-4 italic">Detailed Review ({results.missed_count} Missed)</h3>
              <div className="grid gap-4">
                {Object.entries(results.review)
                  .filter(([, r]: any) => !r.is_correct)
                  .map(([qNum, r]: any) => {
                    const q = questions.find((q: any) => q.question_number === parseInt(qNum));
                    return (
                      <div key={qNum} className="j-card p-6 bg-white border-l-4 border-red-500 shadow-sm space-y-4">
                        <div className="flex items-start justify-between">
                          <span className="text-[10px] font-black text-slate-300 font-mono italic">Q{qNum}</span>
                          <span className="text-[9px] font-black px-2 py-0.5 bg-slate-100 text-slate-400 rounded italic">{q?.section_id}</span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 italic leading-snug">{q?.question}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                           <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-[11px] font-bold text-red-600 italic">
                              <div className="italic text-[8px] tracking-widest mb-1 opacity-50">Your Answer</div>
                              {r.user_answer}
                           </div>
                           <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-[11px] font-bold text-emerald-600 italic">
                              <div className="italic text-[8px] tracking-widest mb-1 opacity-50">Correct Answer ({r.correct_option})</div>
                              {r.correct_answer}
                           </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ─── EXAM SCREEN ──────────────────────────────────────────

  const q = questions[currentIdx];
  const total = questions.length;
  const answered = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />

      {/* Top bar HUD */}
      <div className="bg-white border-b border-slate-100 px-8 py-4 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
               <span className="text-[8px] font-black text-slate-400 tracking-widest mb-1">Time Remaining</span>
               <span className={`text-2xl font-black italic tabular-nums leading-none ${
                 timer.isCritical ? 'text-red-500 animate-pulse' : timer.isWarning ? 'text-blue-600' : 'text-slate-900'
               }`}>
                 {timer.formatted}
               </span>
            </div>
            <div className="w-px h-8 bg-slate-100 hidden md:block" />
            <div className="flex flex-col hidden md:flex">
               <span className="text-[8px] font-black text-slate-400 tracking-widest mb-1">Mode</span>
               <span className="text-xs font-black italic text-slate-900 tracking-tighter">{exam.mode} SIMULATION</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right mr-4 hidden sm:block">
               <div className="text-[8px] font-black text-slate-400 tracking-widest">Progress</div>
               <div className="text-xs font-black italic text-slate-900 tabular-nums">{answered}/{total}</div>
            </div>
            <button
              onClick={() => setShowNav(!showNav)}
              className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all active:scale-90"
              title="Navigator"
            >
              <LayoutGrid size={20} />
            </button>
            <button
              onClick={() => setShowConfirm(true)}
              className="px-6 py-3 rounded-2xl bg-blue-600 text-white text-[10px] font-black italic tracking-widest hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-600/20 flex items-center gap-2"
            >
              <Send size={14} /> Submit
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-4xl mx-auto px-8 py-12 w-full relative z-10">
        
        {/* Question Panel */}
        <div className="j-card p-10 bg-white border-none shadow-xl shadow-slate-200/50 space-y-8 min-h-[400px] flex flex-col">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-black text-slate-300 font-mono italic">QUESTION {currentIdx + 1} OF {total}</span>
               <span className="bg-slate-50 text-slate-400 text-[8px] font-black px-2 py-0.5 rounded italic tracking-widest">{q?.section_id}</span>
            </div>
            <button
              onClick={() => {
                const next = new Set(flagged);
                next.has(q?.question_number) ? next.delete(q?.question_number) : next.add(q?.question_number);
                setFlagged(next);
              }}
              className={`flex items-center gap-2 text-[10px] font-black italic tracking-widest transition-colors ${flagged.has(q?.question_number) ? 'text-blue-600' : 'text-slate-300 hover:text-slate-900'}`}
            >
              <Flag size={14} fill={flagged.has(q?.question_number) ? 'currentColor' : 'none'} /> {flagged.has(q?.question_number) ? 'Flagged' : 'Flag for Review'}
            </button>
          </div>

          <h2 className="text-2xl font-black text-slate-900 italic leading-snug flex-1">
            {q?.question}
          </h2>

          <div className="grid gap-3">
            {(q?.options || []).map((opt: string, i: number) => {
              const label = ['A', 'B', 'C', 'D'][i];
              const isSelected = answers[q?.question_number] === label;
              return (
                <button
                  key={i}
                  onClick={() => setAnswers(prev => ({ ...prev, [q.question_number]: label }))}
                  className={`w-full text-left px-6 py-5 rounded-[1.5rem] border-2 transition-all duration-300 flex items-center gap-4 group ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 text-slate-900 shadow-lg shadow-blue-600/5'
                      : 'border-slate-50 bg-[#fafafa] hover:border-slate-200 text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <span className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black italic transition-colors ${isSelected ? 'bg-blue-600 text-white' : 'bg-white text-slate-300 group-hover:text-slate-900 shadow-sm'}`}>
                    {label}
                  </span>
                  <span className="text-sm font-bold italic flex-1">{opt}</span>
                  {isSelected && <CheckCircle2 size={20} className="text-blue-600" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between mt-8">
           <button
            onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
            disabled={currentIdx === 0}
            className="flex items-center gap-3 px-8 py-4 rounded-[1.5rem] text-[10px] font-black text-slate-400 italic tracking-widest hover:text-slate-900 disabled:opacity-0 transition-all"
          >
            <ChevronLeft size={16} /> Previous Question
          </button>
          <div className="flex gap-2">
             {/* Progress Bubbles for the neighborhood */}
             <div className="hidden sm:flex items-center gap-1.5 bg-white p-2 rounded-full shadow-sm">
                {[...Array(5)].map((_, i) => {
                   const idx = currentIdx - 2 + i;
                   if (idx < 0 || idx >= total) return null;
                   const isCurrent = idx === currentIdx;
                   const isAnswered = !!answers[questions[idx].question_number];
                   return (
                      <div key={idx} className={`w-2 h-2 rounded-full transition-all ${isCurrent ? 'w-6 bg-blue-600' : isAnswered ? 'bg-slate-900' : 'bg-slate-100'}`} />
                   );
                })}
             </div>
          </div>
          <button
            onClick={() => setCurrentIdx(Math.min(total - 1, currentIdx + 1))}
            disabled={currentIdx >= total - 1}
            className="flex items-center gap-3 px-8 py-4 rounded-[1.5rem] bg-slate-900 text-white text-[10px] font-black italic tracking-widest hover:bg-blue-600 transition-all active:scale-95 shadow-xl shadow-slate-900/10 disabled:opacity-0"
          >
            Next Question <ChevronRight size={16} />
          </button>
        </div>
      </main>

      {/* Navigator panel HUD */}
      {showNav && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-md z-40 animate-in fade-in duration-500" onClick={() => setShowNav(false)}>
          <div className="absolute right-0 top-0 bottom-0 w-96 bg-white border-l border-slate-100 p-10 flex flex-col animate-in slide-in-from-right-full duration-500" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-8">
               <h3 className="text-xl font-black text-slate-900 italic">Navigator</h3>
               <button onClick={() => setShowNav(false)} className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors">✕</button>
            </div>

            <div className="flex-1 overflow-y-auto pr-4 -mr-4 space-y-8">
               <div className="grid grid-cols-5 gap-3">
                 {questions.map((q: any, i: number) => {
                   const isAnswered = !!answers[q.question_number];
                   const isFlagged = flagged.has(q.question_number);
                   const isCurrent = i === currentIdx;
                   return (
                     <button
                       key={i}
                       onClick={() => { setCurrentIdx(i); setShowNav(false); }}
                       className={`w-full aspect-square rounded-2xl text-[10px] font-black italic flex items-center justify-center transition-all ${
                         isCurrent ? 'ring-2 ring-blue-600 bg-blue-50 text-blue-600 shadow-lg' :
                         isFlagged ? 'bg-slate-900 text-white shadow-md' :
                         isAnswered ? 'bg-blue-600 text-white shadow-md' :
                         'bg-slate-50 text-slate-300 hover:bg-slate-100'
                       }`}
                     >
                       {i + 1}
                     </button>
                   );
                 })}
               </div>

               <div className="space-y-3 pt-6 border-t border-slate-50">
                  <h4 className="text-[9px] font-black text-slate-400 tracking-widest">Key</h4>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-lg bg-blue-600" /><span className="text-[10px] font-bold text-slate-500 tracking-tighter">Answered</span></div>
                     <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-lg bg-slate-900" /><span className="text-[10px] font-bold text-slate-500 tracking-tighter">Flagged</span></div>
                     <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-lg bg-slate-50" /><span className="text-[10px] font-bold text-slate-500 tracking-tighter">Remaining</span></div>
                     <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-lg ring-2 ring-blue-600 bg-blue-50" /><span className="text-[10px] font-bold text-slate-500 tracking-tighter">Current</span></div>
                  </div>
               </div>
            </div>

            <button
               onClick={() => setShowConfirm(true)}
               className="mt-10 j-btn-primary w-full py-5 !rounded-[1.5rem] justify-center text-sm"
            >
               Finalize Verification
            </button>
          </div>
        </div>
      )}

      {/* Submit confirm modal HUD */}
      {showConfirm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-lg z-50 flex items-center justify-center p-8 animate-in zoom-in-95 duration-300" onClick={() => setShowConfirm(false)}>
          <div className="bg-white rounded-[3rem] p-12 max-w-md w-full shadow-2xl space-y-8 text-center" onClick={e => e.stopPropagation()}>
            <div className="w-20 h-20 rounded-[2rem] bg-blue-50 text-blue-600 flex items-center justify-center text-3xl mx-auto shadow-inner">
               🚀
            </div>
            <div className="space-y-2">
               <h3 className="text-3xl font-black text-slate-900 italic">Confirm Report?</h3>
               <p className="text-slate-500 font-medium text-sm">Review your session metrics before generating the final performance report.</p>
            </div>
            
            <div className="grid grid-cols-3 gap-2 py-4">
               <div className="bg-slate-50 p-4 rounded-2xl">
                  <div className="text-xl font-black italic text-slate-900 leading-none">{answered}</div>
                  <div className="text-[8px] font-black text-slate-400 mt-1">Answered</div>
               </div>
               <div className="bg-slate-50 p-4 rounded-2xl">
                  <div className="text-xl font-black italic text-slate-900 leading-none">{total - answered}</div>
                  <div className="text-[8px] font-black text-slate-400 mt-1">Open</div>
               </div>
               <div className="bg-slate-50 p-4 rounded-2xl">
                  <div className="text-xl font-black italic text-slate-900 leading-none">{flagged.size}</div>
                  <div className="text-[8px] font-black text-slate-400 mt-1">Flagged</div>
               </div>
            </div>

            {total - answered > 0 && (
              <div className="flex items-center gap-2 justify-center p-3 rounded-xl bg-red-50 text-red-600 text-[10px] font-black italic tracking-widest border border-red-100">
                <AlertCircle size={14} /> {total - answered} Questions require input
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                onClick={() => { setShowConfirm(false); submitExam(); }}
                disabled={submitting}
                className="w-full py-5 rounded-[1.5rem] bg-blue-600 text-white text-sm font-black italic tracking-widest hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-600/30"
              >
                {submitting ? 'Calibrating Report...' : 'Generate Report'}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="w-full py-5 rounded-[1.5rem] bg-white border-2 border-slate-900 text-slate-900 text-sm font-black italic tracking-widest hover:bg-slate-50 transition-all active:scale-95"
              >
                Return to Simulation
              </button>
            </div>
          </div>
        </div>
      )}

      {cheatAlert && (
        <div className="fixed bottom-8 right-8 max-w-md bg-slate-900 text-white p-6 rounded-[2rem] shadow-2xl z-[100] border border-red-500/30 flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center flex-shrink-0">
             <AlertCircle size={20} />
          </div>
          <div className="flex-1">
             <div className="text-[10px] font-black text-red-400 tracking-widest mb-1">ANTI-CHEAT PROTOCOL</div>
             <p className="text-xs font-medium text-slate-200 tracking-tight leading-relaxed">{cheatAlert}</p>
             {tabSwitches < 3 && (
               <button 
                 onClick={() => setCheatAlert(null)} 
                 className="mt-3 text-[8px] font-black tracking-[0.2em] uppercase text-slate-400 hover:text-white transition-colors border-b border-slate-800 pb-0.5"
               >
                 Acknowledge Warning
               </button>
             )}
          </div>
        </div>
      )}
    </div>
  );
}
