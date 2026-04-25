'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Target, 
  ShieldCheck, 
  Activity, 
  BarChart3, 
  ChevronRight, 
  Zap,
  Info,
  TrendingUp,
  Award
} from 'lucide-react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip,
} from 'recharts';

interface TopicProgress {
  topic_id: string;
  module_id: string;
  xp: number;
  mastery_level: number;
  best_practice_score: number;
  best_drill_score: number;
  cards_completed: number;
  cards_total: number;
  last_practiced: string | null;
}

interface ReadinessData {
  overall: number;
  per_section: Record<string, number>;
  recommendation: string;
  ready_for_mini: boolean;
  ready_for_full: boolean;
  weak_topics: string[];
}

const SECTION_META: Record<string, { label: string; icon: string; weight: number }> = {
  S1: { label: 'Market Knowledge', icon: '📊', weight: 20 },
  S2: { label: 'Charts & Patterns', icon: '📈', weight: 30 },
  S3: { label: 'Indicators & Quant', icon: '📉', weight: 17 },
  S4: { label: 'Risk & Portfolio', icon: '🛡️', weight: 13 },
  S5: { label: 'Market Structure', icon: '🌐', weight: 10 },
  S6: { label: 'Ethics & Standards', icon: '⚖️', weight: 10 },
};

const TOPIC_NAMES: Record<string, string> = {
  '1.1': 'What is TA', '1.2': 'EMH', '1.3': 'Behavioral finance',
  '1.4': 'Market participants', '1.5': 'Market structure',
  '2.1': 'Chart types', '2.2': 'Trend & Dow Theory', '2.3': 'S/R & trendlines',
  '2.4': 'Candlestick patterns', '2.5': 'Chart patterns',
  '3.1': 'Moving averages', '3.2': 'Oscillators', '3.3': 'Divergence',
  '3.4': 'Volume analysis', '3.5': 'Statistics',
  '4.1': 'Position sizing', '4.2': 'R:R & expectancy', '4.3': 'Drawdown math',
  '4.4': 'Money management', '4.5': 'Backtesting',
  '5.1': 'Exchange types', '5.2': 'Order execution', '5.3': 'Settlement',
  '5.4': 'Instruments', '5.5': 'Regulation',
  '6.1': 'Code of ethics', '6.2': 'Market integrity', '6.3': 'Prof. standards',
  '6.4': 'Trading psychology', '6.5': 'Trader ethics',
};

const MASTERY_COLORS = ['#f1f5f9', '#fee2e2', '#ffedd5', '#fef9c3', '#dcfce7', '#dbeafe'];
const MASTERY_TEXT = ['#94a3b8', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'];

export default function ReadinessPage() {
  const [readiness, setReadiness] = useState<ReadinessData | null>(null);
  const [progress, setProgress] = useState<TopicProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/training/progress')
      .then(r => r.json())
      .then(d => {
        setReadiness(d.readiness);
        setProgress(d.progress || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const radarData = useMemo(() => {
    if (!readiness) return [];
    return Object.entries(readiness.per_section).map(([id, value]) => ({
      subject: id,
      A: value,
      fullMark: 100,
    }));
  }, [readiness]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <div className="text-slate-400 font-black italic tracking-widest animate-pulse">Initializing Calibration...</div>
      </div>
    );
  }

  const score = readiness?.overall ?? 0;
  const totalXp = progress.reduce((sum, p) => sum + (p.xp || 0), 0);
  const avgMastery = progress.length > 0
    ? Math.round(progress.reduce((sum, p) => sum + (p.mastery_level || 0), 0) / progress.length * 10) / 10
    : 0;

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />

      <header className="px-8 py-6 relative z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/training" className="inline-flex items-center gap-2 text-[10px] font-black tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
              <ArrowLeft size={14} /> Back to Training
            </Link>
            <div className="w-px h-4 bg-slate-200" />
            <span className="text-xs font-black text-slate-900 tracking-tighter italic">
              Certification <span className="text-blue-600">Readiness</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-12 lg:py-20 relative z-10">
        
        <div className="flex flex-col lg:flex-row gap-16 mb-20">
          <div className="flex-1 space-y-8">
             <h1 className="j-heading-hero">
               Mastery <br />
               <span className="text-blue-600">Calibration.</span>
             </h1>
             <p className="text-slate-500 font-medium text-lg max-w-xl">
               Real-time visualization of your domain competency. Our algorithm maps your training history against the CMT Level I curriculum.
             </p>
             
             <div className="flex flex-wrap gap-4 pt-4">
                <div className="j-card px-10 py-8 bg-white shadow-xl shadow-slate-200/50 flex flex-col items-center min-w-[200px]">
                   <span className="text-[9px] font-black text-slate-400 tracking-widest mb-1">Overall Readiness</span>
                   <span className={`text-6xl font-black italic leading-none tabular-nums ${score >= 70 ? 'text-emerald-600' : 'text-blue-600'}`}>
                      {score}%
                   </span>
                </div>
                <div className="j-card px-10 py-8 bg-slate-900 text-white shadow-xl shadow-slate-900/20 flex flex-col items-center min-w-[200px]">
                   <span className="text-[9px] font-black text-slate-500 tracking-widest mb-1">Certification Status</span>
                   <span className="text-lg font-black italic text-blue-400">
                      {score >= 80 ? 'Optimal' : score >= 70 ? 'Target' : 'Improving'}
                   </span>
                </div>
             </div>

             <div className="p-8 rounded-[2rem] bg-blue-50 border border-blue-100 flex gap-4 items-start max-w-2xl">
                <Info size={24} className="text-blue-600 shrink-0" />
                <p className="text-sm font-medium text-slate-600 leading-relaxed italic">
                   {readiness?.recommendation}
                </p>
             </div>
          </div>

          {/* Radar HUD */}
          <div className="w-full lg:w-[450px] shrink-0">
             <div className="j-card p-8 bg-white shadow-2xl shadow-slate-200/50 relative overflow-hidden h-full flex flex-col items-center justify-center">
                <div className="absolute top-6 left-8 text-[9px] font-black text-slate-300 tracking-widest flex items-center gap-2">
                   <Activity size={14} /> Spectral Performance Map
                </div>
                
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                      <PolarGrid stroke="#f1f5f9" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} />
                      <Radar
                        name="Readiness"
                        dataKey="A"
                        stroke="#2563eb"
                        fill="#2563eb"
                        fillOpacity={0.1}
                        strokeWidth={4}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-8 w-full mt-8 pt-8 border-t border-slate-50">
                   <div className="text-center">
                      <div className="text-2xl font-black italic text-slate-900 tabular-nums">{totalXp.toLocaleString()}</div>
                      <div className="text-[8px] font-black text-slate-400 tracking-widest mt-1">Total XP</div>
                   </div>
                   <div className="text-center">
                      <div className="text-2xl font-black italic text-slate-900 tabular-nums">LVL {avgMastery}</div>
                      <div className="text-[8px] font-black text-slate-400 tracking-widest mt-1">Avg Mastery</div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* Section Bars */}
        <div className="space-y-6 mb-20">
           <h3 className="text-[10px] font-black text-slate-400 tracking-widest px-4 flex items-center gap-2">
              <BarChart3 size={14} /> Domain Breakdown
           </h3>
           <div className="grid md:grid-cols-2 gap-8">
              {Object.entries(readiness?.per_section || {}).map(([id, sScore]) => {
                 const meta = SECTION_META[id];
                 const isHigh = sScore >= 75;
                 const isLow = sScore < 50;
                 return (
                    <div key={id} className="j-card p-8 bg-white border-none shadow-sm hover:shadow-md transition-all">
                       <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-4">
                             <span className="text-2xl">{meta?.icon}</span>
                             <div className="flex flex-col">
                                <span className="text-xs font-black italic text-slate-900">{meta?.label}</span>
                                <span className="text-[8px] font-black text-slate-400 tracking-widest">Weight: {meta?.weight}%</span>
                             </div>
                          </div>
                          <div className={`text-2xl font-black italic tabular-nums ${isHigh ? 'text-emerald-600' : isLow ? 'text-red-500' : 'text-blue-600'}`}>
                             {sScore}%
                          </div>
                       </div>
                       <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                          <div 
                             className={`h-full rounded-full transition-all duration-1000 ${isHigh ? 'bg-emerald-500' : isLow ? 'bg-red-500' : 'bg-blue-600'}`}
                             style={{ width: `${sScore}%` }}
                          />
                       </div>
                    </div>
                 );
              })}
           </div>
        </div>

        {/* Weak Topics */}
        {readiness?.weak_topics && readiness.weak_topics.length > 0 && (
          <div className="space-y-6 mb-20">
             <h3 className="text-[10px] font-black text-red-400 tracking-widest px-4 flex items-center gap-2">
                <ShieldCheck size={14} /> Critical Weaknesses
             </h3>
             <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {readiness.weak_topics.map(tid => {
                   const p = progress.find(pr => pr.topic_id === tid);
                   return (
                      <Link
                         key={tid}
                         href={`/training/${p?.module_id || 'S1'}/${tid}?mode=practice`}
                         className="j-card p-6 bg-white border-l-4 border-red-500 shadow-sm hover:shadow-md transition-all group"
                      >
                         <div className="text-[10px] font-black text-slate-300 font-mono italic mb-2">{p?.module_id} · {tid}</div>
                         <h4 className="text-sm font-black italic text-slate-900 mb-4 leading-tight group-hover:text-blue-600 transition-colors">{TOPIC_NAMES[tid] || tid}</h4>
                         <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black px-2 py-1 bg-red-50 text-red-600 rounded tracking-tighter italic">Low Mastery</span>
                            <ChevronRight size={14} className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                         </div>
                      </Link>
                   );
                })}
             </div>
          </div>
        )}

        {/* Mastery Map */}
        <div className="space-y-6">
           <h3 className="text-[10px] font-black text-slate-400 tracking-widest px-4 flex items-center gap-2">
              <TrendingUp size={14} /> Curriculum Mastery Map
           </h3>
           <div className="j-card p-10 bg-white border-none shadow-xl shadow-slate-200/50">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                 {Object.entries(SECTION_META).map(([sid, meta]) => (
                    <div key={sid} className="space-y-4">
                       <div className="flex flex-col items-center text-center">
                          <span className="text-xl mb-1">{meta.icon}</span>
                          <span className="text-[9px] font-black text-slate-400 tracking-widest">{sid}</span>
                       </div>
                       <div className="flex flex-col gap-2">
                          {progress
                             .filter(p => p.module_id === sid)
                             .sort((a, b) => a.topic_id.localeCompare(b.topic_id))
                             .map(p => (
                                <Link
                                   key={p.topic_id}
                                   href={`/training/${p.module_id}/${p.topic_id}?mode=practice`}
                                   className="group relative"
                                >
                                   <div 
                                      className="h-8 rounded-xl transition-all duration-300 hover:scale-[1.1] hover:shadow-lg border border-slate-100 flex items-center justify-center"
                                      style={{ backgroundColor: MASTERY_COLORS[p.mastery_level || 0] }}
                                   >
                                      <span className="text-[9px] font-black italic" style={{ color: MASTERY_TEXT[p.mastery_level || 0] }}>
                                         {p.topic_id}
                                      </span>
                                   </div>
                                </Link>
                             ))}
                       </div>
                    </div>
                 ))}
              </div>

              {/* Legend HUD */}
              <div className="mt-12 pt-8 border-t border-slate-50 flex flex-wrap justify-center gap-6">
                 {['Not started','Beginner','Familiar','Competent','Proficient','Mastered'].map((label, i) => (
                    <div key={i} className="flex items-center gap-2">
                       <div className="w-3 h-3 rounded-md shadow-inner" style={{ backgroundColor: MASTERY_COLORS[i] }} />
                       <span className="text-[9px] font-black text-slate-400 tracking-widest">{label}</span>
                    </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Final CTA HUD */}
        <div className="mt-20 p-1 bg-slate-100 rounded-[2rem] flex flex-wrap justify-center gap-2">
           <Link href="/exam" className="px-10 py-5 rounded-[1.5rem] bg-blue-600 text-[10px] font-black italic tracking-[0.2em] text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2">
             Initialize Full Simulation <ChevronRight size={14} />
           </Link>
           <Link href="/" className="px-10 py-5 rounded-[1.5rem] bg-slate-900 text-[10px] font-black italic tracking-[0.2em] text-white hover:bg-slate-800 transition-all">
             Return to Home Base
           </Link>
        </div>
      </main>
    </div>
  );
}
