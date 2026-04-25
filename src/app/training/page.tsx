'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  ArrowLeft, 
  ArrowRight,
  ChevronRight, 
  BarChart3, 
  Target,
  Clock,
  Layers,
  Activity,
  Zap
} from 'lucide-react';

const MASTERY_COLORS: Record<number, string> = {
  0: 'bg-slate-200', 1: 'bg-red-500', 2: 'bg-orange-500',
  3: 'bg-yellow-500', 4: 'bg-emerald-500', 5: 'bg-blue-500',
};

export default function TrainingPage() {
  const [modules, setModules] = useState<any[]>([]);
  const [readiness, setReadiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/training/modules').then(r => r.json()),
      fetch('/api/training/progress').then(r => r.json()),
    ]).then(([modData, progData]) => {
      setModules(modData.modules || []);
      setReadiness(progData.readiness || null);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  function getModuleProgress(mod: any) {
    const topics = mod.topics || [];
    if (topics.length === 0) return 0;
    const totalXp = topics.reduce((sum: number, t: any) => sum + (t.xp || 0), 0);
    const maxXp = topics.length * 500;
    return Math.round((totalXp / maxXp) * 100);
  }

  function getAvgMastery(mod: any) {
    const topics = mod.topics || [];
    if (topics.length === 0) return 0;
    return Math.round(topics.reduce((sum: number, t: any) => sum + (t.mastery_level || 0), 0) / topics.length * 10) / 10;
  }

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />

      <header className="px-8 py-6 relative z-20">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="inline-flex items-center gap-2 text-[10px] font-black tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
              <ArrowLeft size={14} /> Back to Deck
            </Link>
            <div className="w-px h-4 bg-slate-200" />
            <span className="text-xs font-black text-slate-900 tracking-tighter italic">
              Training <span className="text-blue-600">Center</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-12 lg:py-20 relative z-10 space-y-12">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4">
            <h1 className="j-heading-hero">
              Knowledge <br />
              <span className="text-blue-600">Infrastructure.</span>
            </h1>
            <p className="text-slate-500 font-medium text-lg max-w-xl">
              6 core modules covering the entire CMT Level I curriculum. Build your technical foundation through iterative drilling.
            </p>
          </div>

          {/* Readiness Card */}
          {readiness && (
            <Link href="/training/readiness" className="j-card p-8 bg-slate-900 text-white border-none shadow-2xl shadow-slate-900/20 hover:scale-[1.02] active:scale-95 transition-all">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-blue-400">
                  <BarChart3 size={28} />
                </div>
                <div>
                  <div className="j-data-label text-slate-400 mb-1">Global Readiness</div>
                  <div className="text-[9px] font-black text-slate-500 tracking-widest mt-1 flex items-center gap-1 italic">
                    <Activity size={10} className="text-blue-600" /> Curriculum Mastery
                  </div>
                  <div className="text-2xl font-black text-white italic tracking-tighter">74% Complete</div>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Modules Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-white rounded-[2.5rem] animate-pulse" />)}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {modules.map(mod => {
              const progress = getModuleProgress(mod);
              const avgMastery = getAvgMastery(mod);

              return (
                <Link key={mod.id} href={`/training/${mod.id}`} className="group">
                  <div className="j-card j-card-hover bg-white/60 backdrop-blur-sm p-8 flex flex-col h-full space-y-6">
                    <div className="flex items-start justify-between">
                      <div className="w-14 h-14 rounded-[1.5rem] bg-slate-100 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-500">
                        {mod.icon}
                      </div>
                      <div className="text-right">
                        <div className="j-data-label">Weight</div>
                        <div className="text-sm font-black italic text-slate-900">{mod.cmt_weight}%</div>
                      </div>
                    </div>

                    <div className="space-y-2 flex-1">
                      <h3 className="text-xl font-black text-slate-900 italic group-hover:text-blue-600 transition-colors">
                        {mod.label}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-medium leading-relaxed line-clamp-2">
                        {mod.description}
                      </p>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full shadow-[0_0_8px_rgba(37,99,235,0.3)] transition-all duration-1000"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-black text-slate-400 tabular-nums">{progress}%</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex gap-1">
                          {(mod.topics || []).map((t: any) => (
                            <div
                              key={t.id}
                              className={`w-3 h-3 rounded-sm ${MASTERY_COLORS[t.mastery_level || 0]} shadow-sm transition-transform hover:scale-125`}
                              title={`${t.title}: Lv${t.mastery_level || 0}`}
                            />
                          ))}
                        </div>
                        <div className="j-btn-primary py-2 px-4 !text-[8px] !rounded-xl">
                          Drill Now <ArrowRight size={10} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Footer HUD info */}
        <div className="j-card bg-slate-900 text-white border-none p-10 flex flex-col md:flex-row items-center gap-10 shadow-2xl shadow-slate-900/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2" />
            
            <div className="flex-1 space-y-6 relative z-10">
              <div className="space-y-2">
                <h4 className="font-black italic text-sm">Adaptive Intelligence</h4>
                <p className="text-[10px] text-slate-500 font-bold tracking-widest mt-1 italic">
                  Calibrating module readiness based on current metadata
                </p>
              </div>
              
              <div className="flex gap-8">
                <div>
                  <div className="text-[8px] font-black text-slate-500 tracking-widest italic">Topics</div>
                  <div className="text-xl font-black italic">30/30</div>
                </div>
                <div>
                  <div className="text-[8px] font-black text-slate-500 tracking-widest italic">Cards</div>
                  <div className="text-xl font-black italic">421</div>
                </div>
                <div>
                  <div className="text-[8px] font-black text-slate-500 tracking-widest italic">Accuracy</div>
                  <div className="text-xl font-black italic text-emerald-400">92.4%</div>
                </div>
              </div>
            </div>
        </div>
      </main>
    </div>
  );
}
