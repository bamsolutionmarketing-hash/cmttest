'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Trophy, 
  History, 
  ArrowRight, 
  Zap, 
  Target,
  ShieldCheck,
  ChevronRight,
  User
} from 'lucide-react';

export default function HomePage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/training/progress').then(r => r.json()).then(setData).catch(() => {});
  }, []);

  const score = data?.readiness?.overall ?? 0;

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/5 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/4" />

      <header className="px-8 py-6 relative z-20">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-xs italic shadow-xl shadow-slate-900/20">
              VF
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tighter italic">
              CMT <span className="text-blue-600">Test</span>
            </span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/training" className="text-[10px] font-black text-slate-400 hover:text-blue-600 tracking-widest transition-colors">Training</Link>
            <Link href="/exam" className="text-[10px] font-black text-slate-400 hover:text-blue-600 tracking-widest transition-colors">Exam</Link>
            <Link href="/history" className="text-[10px] font-black text-slate-400 hover:text-blue-600 tracking-widest transition-colors">History</Link>
            <div className="w-px h-4 bg-slate-200" />
            <button className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all">
              <User size={16} />
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-16 lg:py-24 relative z-10 space-y-20">
        
        {/* Hero Section */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          <div className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black tracking-widest border border-blue-100"
            >
              <Zap size={12} fill="currentColor" /> System Ready
            </motion.div>
            <h1 className="j-heading-hero">
              Master the <br />
              <span className="text-blue-600">Markets.</span>
            </h1>
            <p className="text-slate-500 font-medium text-lg max-w-xl leading-relaxed">
              Accelerate your CMT Level I preparation with high-fidelity simulations and rule-based insights.
            </p>
          </div>

          {/* Readiness HUD */}
          <div className="flex flex-wrap gap-4">
            <div className="j-card p-10 flex items-center gap-8 bg-slate-900 text-white border-none shadow-2xl shadow-slate-900/30">
              <div className="relative w-20 h-20">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800" />
                  <circle 
                    cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" 
                    strokeDasharray={2 * Math.PI * 36}
                    strokeDashoffset={2 * Math.PI * 36 * (1 - score / 100)}
                    className="text-blue-500 transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-black text-2xl italic tracking-tighter">
                  {score}<span className="text-[10px] text-slate-500 mt-1">%</span>
                </div>
              </div>
              <div>
                <div className="j-data-label text-slate-400 mb-1">Overall Readiness</div>
                <div className="j-data-value text-white text-3xl">Ready for <span className="text-blue-400">Mini</span></div>
                <div className="text-[10px] font-bold text-slate-500 tracking-widest mt-2 flex items-center gap-2">
                  <ShieldCheck size={12} className="text-emerald-500" /> System Verified
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modules Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          <Link href="/training" className="group block">
            <div className="j-card j-card-hover bg-white/40 backdrop-blur-sm p-12 space-y-8">
              <div className="flex items-center justify-between">
                <div className="w-16 h-16 rounded-[2rem] bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                  <BookOpen size={32} />
                </div>
                <div className="text-right">
                  <div className="j-data-label">Curriculum</div>
                  <div className="j-data-value">6 Modules</div>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-black text-slate-900 italic">Training Center</h2>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">
                  Deep dive into the 30 core topics of technical analysis. Learn the mechanics, drill the concepts.
                </p>
              </div>
              <div className="pt-4 flex items-center justify-between">
                <div className="flex-1 max-w-[200px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${score}%` }} />
                </div>
                <span className="j-btn-primary py-3 px-6">
                  Start Training <ArrowRight size={14} />
                </span>
              </div>
            </div>
          </Link>

          <Link href="/exam" className="group block">
            <div className="j-card j-card-hover bg-white/40 backdrop-blur-sm p-12 space-y-8">
              <div className="flex items-center justify-between">
                <div className="w-16 h-16 rounded-[2rem] bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                  <Target size={32} />
                </div>
                <div className="flex flex-wrap gap-4 pt-4 justify-center md:justify-start">
                  <Link href="/training" className="j-btn-primary italic">
                    Access training center
                  </Link>
                  <Link href="/training/readiness" className="j-btn-outline italic">
                    Analyze readiness
                  </Link>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-black text-slate-900 italic">CMT Examination</h2>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">
                  High-fidelity exam simulations. Test your endurance and operational accuracy under time pressure.
                </p>
              </div>
              <div className="pt-4 flex gap-4">
                <span className="flex-1 flex items-center justify-center gap-2 py-4 rounded-[1.5rem] bg-slate-900 text-white font-black text-[10px] tracking-widest hover:bg-slate-800 transition-all">
                  Mini Exam <ChevronRight size={14} />
                </span>
                <span className="flex-1 flex items-center justify-center gap-2 py-4 rounded-[1.5rem] border border-slate-200 text-slate-400 font-black text-[10px] tracking-widest hover:border-blue-500 hover:text-blue-600 transition-all">
                  Full Sim <Trophy size={14} />
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Secondary Navigation */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-12 border-t border-slate-100 max-w-2xl mx-auto w-full">
          <Link 
            href="/history" 
            className="flex-1 flex items-center justify-center gap-4 px-8 py-5 bg-white border border-slate-200 rounded-[1.5rem] text-slate-600 hover:text-blue-600 hover:border-blue-500/20 hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-300 group w-full"
          >
            <History size={22} className="group-hover:rotate-[-20deg] transition-transform text-blue-600" />
            <span className="text-sm font-black tracking-[0.15em] uppercase italic">Performance History</span>
          </Link>
          
          <Link 
            href="/settings" 
            className="flex-1 flex items-center justify-center gap-4 px-8 py-5 bg-white border border-slate-200 rounded-[1.5rem] text-slate-600 hover:text-blue-600 hover:border-blue-500/20 hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-300 group w-full"
          >
            <ShieldCheck size={22} className="group-hover:scale-110 transition-transform text-blue-600" />
            <span className="text-sm font-black tracking-[0.15em] uppercase italic">Operational Settings</span>
          </Link>
        </div>

      </main>

      {/* Footer Branding */}
      <footer className="px-8 py-12 text-center opacity-20">
        <span className="text-[10px] font-black tracking-[0.5em] text-slate-900 italic">
          VFPilot Intelligence Systems &copy; 2026
        </span>
      </footer>
    </div>
  );
}

