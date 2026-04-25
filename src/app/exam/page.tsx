'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Target, Trophy, Clock, ChevronRight, ShieldCheck, Zap } from 'lucide-react';

export default function ExamPage() {
  const router = useRouter();
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function startExam(mode: 'mini' | 'full') {
    setStarting(mode);
    setError('');
    try {
      const res = await fetch('/api/exam/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to start exam');
        setStarting(null);
        return;
      }

      // Store exam data in sessionStorage for the exam page
      sessionStorage.setItem('activeExam', JSON.stringify(data));
      router.push(`/exam/${data.exam_id}`);
    } catch {
      setError('Network error');
      setStarting(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />

      <header className="px-8 py-6 relative z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="inline-flex items-center gap-2 text-[10px] font-black tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
              <ArrowLeft size={14} /> Back to Deck
            </Link>
            <div className="w-px h-4 bg-slate-200" />
            <span className="text-xs font-black text-slate-900 tracking-tighter italic">
              Examination <span className="text-blue-600">Terminal</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-8 py-12 lg:py-20 relative z-10">
        
        {/* Header Section */}
        <div className="text-center mb-16 space-y-4">
          <h1 className="j-heading-hero">
            Select Your <br />
            <span className="text-blue-600">Verification Mode.</span>
          </h1>
          <p className="text-slate-500 font-medium text-lg max-w-xl mx-auto">
            Both exams are randomly generated from a bank of 1,074 questions. Every attempt is a unique challenge.
          </p>
        </div>

        {error && (
          <div className="mb-10 p-5 rounded-2xl bg-red-50 border border-red-100 flex items-center gap-4 text-sm text-red-600 font-bold italic tracking-tighter mx-auto max-w-2xl">
            <span className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-black">!</span>
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Mini */}
          <div className="j-card p-10 bg-white border-none shadow-xl shadow-slate-200/50 flex flex-col hover:scale-[1.02] transition-transform duration-500 group">
            <div className="flex items-start justify-between mb-10">
              <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 flex items-center justify-center text-3xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-500">
                🎯
              </div>
              <div className="text-right">
                <div className="text-[10px] font-black text-slate-400 tracking-widest">Type</div>
                <div className="text-sm font-black italic text-blue-600">Training Mode</div>
              </div>
            </div>

            <div className="space-y-2 mb-8">
              <h2 className="text-3xl font-black text-slate-900 italic">Mini CMT Test</h2>
              <p className="text-[11px] text-slate-400 font-bold tracking-widest">Curated benchmark for daily tracking</p>
            </div>

            <div className="space-y-4 mb-10">
              {[
                { icon: <Zap size={14} />, label: 'Questions', value: '60' },
                { icon: <Clock size={14} />, label: 'Time Limit', value: '90 Minutes' },
                { icon: <ShieldCheck size={14} />, label: 'Pass Mark', value: '70% (42/60)' },
                { icon: <ChevronRight size={14} />, label: 'Review', value: 'Answers Included', color: 'text-emerald-600' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-50">
                  <div className="flex items-center gap-3 text-slate-400">
                    {item.icon}
                    <span className="text-[10px] font-black tracking-widest">{item.label}</span>
                  </div>
                  <span className={`text-xs font-black italic ${item.color || 'text-slate-900'}`}>{item.value}</span>
                </div>
              ))}
            </div>

            <div className="flex-1" />

            <button
              onClick={() => startExam('mini')}
              disabled={!!starting}
              className="j-btn-primary w-full py-5 text-sm italic tracking-[0.2em]"
            >
              {starting === 'mini' ? 'Calibrating Questions...' : 'Start Mini Test'}
            </button>
          </div>

          {/* Full */}
          <div className="j-card p-10 bg-slate-900 text-white border-none shadow-2xl shadow-slate-900/20 flex flex-col hover:scale-[1.02] transition-transform duration-500 group">
            <div className="flex items-start justify-between mb-10">
              <div className="w-16 h-16 rounded-[1.5rem] bg-white/10 flex items-center justify-center text-3xl group-hover:bg-blue-600 transition-colors duration-500">
                🏆
              </div>
              <div className="text-right">
                <div className="text-[10px] font-black text-slate-500 tracking-widest">Type</div>
                <div className="text-sm font-black italic text-emerald-400">Exam Mode</div>
              </div>
            </div>

            <div className="space-y-2 mb-8">
              <h2 className="text-3xl font-black text-white italic">Full CMT Simulation</h2>
              <p className="text-[11px] text-slate-500 font-bold tracking-widest">Real-world duration and pressure</p>
            </div>

            <div className="space-y-4 mb-10">
              {[
                { icon: <Zap size={14} />, label: 'Questions', value: '132' },
                { icon: <Clock size={14} />, label: 'Time Limit', value: '120 Minutes' },
                { icon: <ShieldCheck size={14} />, label: 'Pass Mark', value: '70% (84/120)' },
                { icon: <ChevronRight size={14} />, label: 'Review', value: 'Results Only', color: 'text-red-400' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-white/5">
                  <div className="flex items-center gap-3 text-slate-500">
                    {item.icon}
                    <span className="text-[10px] font-black tracking-widest">{item.label}</span>
                  </div>
                  <span className={`text-xs font-black italic ${item.color || 'text-white'}`}>{item.value}</span>
                </div>
              ))}
            </div>

            <div className="flex-1" />

            <button
              onClick={() => startExam('full')}
              disabled={!!starting}
              className="w-full py-5 rounded-[1.5rem] bg-blue-600 hover:bg-blue-700 text-white text-sm font-black italic tracking-[0.2em] transition-all active:scale-95 shadow-lg shadow-blue-600/30"
            >
              {starting === 'full' ? 'Initializing Simulation...' : 'Start Full Simulation'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
