'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, BookOpen, Target, Zap, ChevronRight, Info } from 'lucide-react';

const MASTERY_LABELS = ['Not started', 'Beginner', 'Familiar', 'Competent', 'Proficient', 'Mastered'];
const MASTERY_COLORS = ['text-slate-400', 'text-red-600', 'text-orange-600', 'text-yellow-600', 'text-emerald-600', 'text-blue-600'];
const MASTERY_BG = ['bg-slate-100', 'bg-red-50', 'bg-orange-50', 'bg-yellow-50', 'bg-emerald-50', 'bg-blue-50'];

export default function ModuleDetailPage() {
  const params = useParams();
  const moduleId = params.moduleId as string;
  const [mod, setMod] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/training/modules')
      .then(r => r.json())
      .then(d => {
        const found = (d.modules || []).find((m: any) => m.id === moduleId);
        setMod(found);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [moduleId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <div className="animate-pulse text-slate-400 font-black tracking-widest text-[10px]">Loading Module...</div>
      </div>
    );
  }

  if (!mod) {
    return (
      <div className="min-h-screen bg-[#fafafa] p-10 flex flex-col items-center justify-center text-center">
        <div className="text-4xl mb-4">🔍</div>
        <p className="text-slate-500 font-bold italic">Module not found.</p>
        <Link href="/training" className="j-btn-primary mt-6">
          <ArrowLeft size={14} /> Back to Training
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />

      <header className="px-8 py-6 relative z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/training" className="inline-flex items-center gap-2 text-[10px] font-black tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
              <ArrowLeft size={14} /> Back to Center
            </Link>
            <div className="w-px h-4 bg-slate-200" />
            <span className="text-xs font-black text-slate-900 tracking-tighter italic">
              Module <span className="text-blue-600">{moduleId}</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-8 py-12 relative z-10">
        
        {/* Module Header HUD */}
        <div className="j-card p-10 bg-white border-none shadow-xl shadow-slate-200/50 mb-12 flex flex-col md:flex-row items-center gap-10">
          <div className="w-24 h-24 rounded-[2rem] bg-slate-50 flex items-center justify-center text-5xl shadow-inner">
            {mod.icon}
          </div>
          <div className="flex-1 space-y-2">
            <h1 className="text-3xl font-black text-slate-900 italic leading-none">{mod.label}</h1>
            <p className="text-slate-500 font-medium text-sm leading-relaxed max-w-xl italic">
              {mod.description}
            </p>
          </div>
          <div className="flex gap-8">
            <div className="text-center">
              <div className="text-[8px] font-black text-slate-400 tracking-widest">Weight</div>
              <div className="text-2xl font-black italic text-slate-900">{mod.weight}%</div>
            </div>
            <div className="text-center">
              <div className="text-[8px] font-black text-slate-400 tracking-widest">Topics</div>
              <div className="text-2xl font-black italic text-slate-900">{mod.topics.length}</div>
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <h2 className="text-[10px] font-black text-slate-400 tracking-widest mb-2 px-2 flex items-center gap-2">
            <Info size={12} /> Curriculum Breakdown
          </h2>
          {(mod.topics || []).map((topic: any) => {
            const lvl = topic.mastery_level || 0;
            const xp = topic.xp || 0;
            const nextXp = lvl < 5 ? [25, 75, 150, 300, 500][lvl] : 500;
            const progress = Math.min(100, (xp / nextXp) * 100);

            return (
              <div
                key={topic.id}
                className="j-card bg-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-8 group hover:border-blue-200 transition-all"
              >
                <div className="flex-1 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="space-y-1">
                        <Link href={`/training/${moduleId}/${topic.id}?mode=practice`}>
                           <h3 className="font-black text-slate-900 italic hover:text-blue-600 transition-colors">{topic.title}</h3>
                        </Link>
                        <p className="text-[11px] text-slate-400 font-medium italic">Precision mapping for standard protocols</p>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 tracking-tighter mt-2">
                        <span>{topic.count} Cards</span>
                        <div className="w-1 h-1 rounded-full bg-slate-200" />
                        <span>Ready</span>
                      </div>
                    </div>

                    <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black italic tracking-widest ${MASTERY_BG[lvl]} ${MASTERY_COLORS[lvl]}`}>
                      {MASTERY_LABELS[lvl]}
                    </div>
                  </div>

                  <div className="mt-8 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-400 tabular-nums">{xp} / {nextXp} XP</span>
                    </div>
                    <div className="h-1.5 bg-slate-50 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-700"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Actions HUD */}
                <div className="flex gap-3 pt-4">
                  <Link
                    href={`/training/${moduleId}/${topic.id}?mode=learn`}
                    className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-slate-900 text-white text-[10px] font-black italic tracking-widest hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-slate-900/10"
                  >
                    <BookOpen size={12} /> Learn
                  </Link>
                  <Link
                    href={`/training/${moduleId}/${topic.id}?mode=practice`}
                    className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white border-2 border-slate-900 text-slate-900 text-[10px] font-black italic tracking-widest hover:bg-slate-50 transition-all active:scale-95"
                  >
                    <Target size={12} /> Practice
                  </Link>
                  <Link
                    href={`/training/${moduleId}/${topic.id}?mode=drill`}
                    className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-blue-600 text-white text-[10px] font-black italic tracking-widest hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-600/20"
                  >
                    <Zap size={12} fill="currentColor" /> Drill
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
