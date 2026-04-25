'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trophy, Target, BarChart3, Clock, Calendar, ChevronDown, ChevronRight, Info } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Area, AreaChart,
} from 'recharts';

interface ExamRecord {
  exam_id: string;
  mode: 'mini' | 'full';
  score: number;
  percentage: number;
  passed: boolean;
  section_scores: Record<string, { label: string; correct: number; total: number; percentage: number }>;
  time_expired: boolean;
  started_at: string;
  completed_at: string;
  total_questions: number;
  scored_questions: number;
}

type FilterTab = 'all' | 'mini' | 'full';

const SECTION_META: Record<string, string> = {
  S1: '📊 Market Knowledge', S2: '📈 Charts & Patterns', S3: '📉 Indicators',
  S4: '🛡️ Risk & Portfolio', S5: '🌐 Market Structure', S6: '⚖️ Ethics',
  A: '📊 Mechanics', B: '📈 Technicals', C: '🔢 Risk Math', D: '⚖️ Conduct',
};

export default function HistoryPage() {
  const [history, setHistory] = useState<ExamRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/exam/history')
      .then(r => r.json())
      .then(d => { setHistory(d.history || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'all') return history;
    return history.filter(e => e.mode === filter);
  }, [history, filter]);

  // Stats
  const stats = useMemo(() => {
    if (history.length === 0) return null;
    const passed = history.filter(e => e.passed).length;
    const best = Math.max(...history.map(e => e.percentage));
    const latest = history[0]?.percentage ?? 0;
    const miniCount = history.filter(e => e.mode === 'mini').length;
    const fullCount = history.filter(e => e.mode === 'full').length;
    const avgScore = Math.round(history.reduce((s, e) => s + e.percentage, 0) / history.length * 10) / 10;
    return { total: history.length, passed, best, latest, miniCount, fullCount, avgScore, passRate: Math.round((passed / history.length) * 100) };
  }, [history]);

  // Chart data (chronological)
  const chartData = useMemo(() => {
    return [...filtered]
      .reverse()
      .map((e, i) => ({
        attempt: i + 1,
        score: e.percentage,
        mode: e.mode,
        date: new Date(e.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        passed: e.passed,
      }));
  }, [filtered]);

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  function duration(start: string, end: string) {
    const ms = new Date(end).getTime() - new Date(start).getTime();
    const mins = Math.round(ms / 60000);
    return `${mins} min`;
  }

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />

      <header className="px-8 py-6 relative z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="inline-flex items-center gap-2 text-[10px] font-black tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
              <ArrowLeft size={14} /> Back
            </Link>
            <div className="w-px h-4 bg-slate-200" />
            <span className="text-xs font-black text-slate-900 tracking-tighter italic">
              Performance <span className="text-blue-600">Analytics</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-12 relative z-10">
        
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div className="space-y-4">
            <h1 className="j-heading-hero">
              Historical <br />
              <span className="text-blue-600">Verification.</span>
            </h1>
            <p className="text-slate-500 font-medium text-lg max-w-xl">
              Track your trajectory towards CMT Level I certification. Use data to identify weak sections before the real exam.
            </p>
          </div>

          <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
            {([
              { key: 'all' as FilterTab, label: 'All Attempts' },
              { key: 'mini' as FilterTab, label: 'Mini Tests' },
              { key: 'full' as FilterTab, label: 'Full Sims' },
            ]).map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${
                  filter === tab.key
                    ? 'bg-slate-900 text-white shadow-lg'
                    : 'text-slate-400 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse" />)}
            </div>
            <div className="h-64 bg-white rounded-[3rem] animate-pulse" />
          </div>
        ) : history.length === 0 ? (
          <div className="j-card p-20 bg-white border-none shadow-xl shadow-slate-200/50 text-center space-y-6">
            <div className="w-24 h-24 rounded-[2.5rem] bg-slate-50 flex items-center justify-center text-5xl mx-auto mb-4">📋</div>
            <h2 className="text-3xl font-black text-slate-900 italic">No Verification Data</h2>
            <p className="text-slate-500 font-medium max-w-sm mx-auto">Complete your first exam to initialize your performance tracking dashboard.</p>
            <Link href="/exam" className="j-btn-primary mt-8 inline-flex">
              Initialize Exam Terminal <ChevronRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            
            {/* ─── SUMMARY CARDS ─── */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Exams', value: stats?.total, color: 'text-slate-900' },
                { label: 'Pass Rate', value: `${stats?.passRate}%`, color: (stats?.passRate ?? 0) >= 70 ? 'text-emerald-600' : 'text-blue-600' },
                { label: 'Best Score', value: `${stats?.best}%`, color: 'text-blue-600' },
                { label: 'Average', value: `${stats?.avgScore}%`, color: 'text-slate-900' },
                { label: 'Mini Tests', value: stats?.miniCount, color: 'text-slate-400' },
                { label: 'Full Sims', value: stats?.fullCount, color: 'text-slate-400' },
              ].map(s => (
                <div key={s.label} className="j-card p-6 bg-white border-none shadow-sm flex flex-col items-center text-center">
                  <div className={`text-2xl font-black italic tabular-nums ${s.color}`}>{s.value}</div>
                  <div className="text-[8px] font-black text-slate-400 tracking-[0.2em] mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* ─── SCORE TREND CHART ─── */}
            {chartData.length >= 2 && (
              <div className="j-card p-10 bg-white border-none shadow-xl shadow-slate-200/50">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-[10px] font-black text-slate-400 tracking-widest flex items-center gap-2">
                    <BarChart3 size={14} /> Trajectory Analysis
                  </h3>
                  <div className="flex items-center gap-4">
                     <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500" /><span className="text-[9px] font-black text-slate-400">Pass</span></div>
                     <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500" /><span className="text-[9px] font-black text-slate-400">Fail</span></div>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} width={35} />
                    <ReferenceLine y={70} stroke="#10b981" strokeDasharray="6 4" strokeOpacity={0.5} label={{ value: 'PASS THRESHOLD', fill: '#10b981', fontSize: 8, fontWeight: 900, position: 'right' }} />
                    <Tooltip
                      contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '16px', fontSize: '10px', color: '#f8fafc', fontWeight: 700 }}
                      formatter={(value: any) => [`${value}%`, 'Score']}
                    />
                    <Area type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={3} fill="url(#scoreGrad)" dot={(props: any) => {
                      const { cx, cy, payload } = props;
                      return (
                        <circle
                          key={`dot-${payload.attempt}`}
                          cx={cx} cy={cy} r={5}
                          fill={payload.passed ? '#10b981' : '#ef4444'}
                          stroke="white" strokeWidth={2}
                          className="shadow-lg"
                        />
                      );
                    }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* ─── EXAM LIST ─── */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 tracking-widest px-4 flex items-center gap-2">
                <Calendar size={14} /> Full Log
              </h3>
              {filtered.map((exam, idx) => {
                const isExpanded = expandedId === exam.exam_id;
                const sections = exam.section_scores || {};

                return (
                  <div key={exam.exam_id} className={`j-card bg-white border-none transition-all duration-500 overflow-hidden ${isExpanded ? 'shadow-2xl shadow-slate-200 ring-2 ring-blue-100' : 'shadow-sm hover:shadow-md'}`}>
                    {/* Row */}
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : exam.exam_id)}
                      className="w-full flex items-center gap-6 px-8 py-6 text-left"
                    >
                      <span className="text-[10px] text-slate-300 font-black font-mono w-6 shrink-0 italic">
                        #{filtered.length - idx}
                      </span>

                      <span className={`text-[9px] font-black px-3 py-1 rounded-lg shrink-0 italic tracking-widest ${
                        exam.mode === 'mini'
                          ? 'bg-blue-50 text-blue-600'
                          : 'bg-slate-900 text-white'
                      }`}>
                        {exam.mode === 'mini' ? 'MINI' : 'FULL'}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-4 mb-2">
                          <span className="text-base font-black text-slate-900 italic tabular-nums leading-none">
                            {exam.score}/{exam.scored_questions}
                          </span>
                          <div className="flex-1 h-2 bg-slate-50 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-1000 ${
                                exam.passed ? 'bg-emerald-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${exam.percentage}%` }}
                            />
                          </div>
                          <span className={`text-base font-black italic tabular-nums leading-none ${
                            exam.passed ? 'text-emerald-600' : 'text-red-500'
                          }`}>
                            {exam.percentage}%
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-[9px] font-black text-slate-400 tracking-tighter">
                          <span className="flex items-center gap-1"><Calendar size={10} /> {formatDate(exam.completed_at)}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-200" />
                          <span className="flex items-center gap-1"><Clock size={10} /> {duration(exam.started_at, exam.completed_at)}</span>
                          {exam.time_expired && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-slate-200" />
                              <span className="text-red-400">Time Expired</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className={`text-[10px] font-black px-4 py-2 rounded-xl shrink-0 italic tracking-widest ${
                        exam.passed
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-red-50 text-red-600'
                      }`}>
                        {exam.passed ? 'PASS' : 'FAIL'}
                      </div>

                      <ChevronDown size={18} className={`text-slate-300 transition-transform duration-500 ${isExpanded ? 'rotate-180 text-blue-600' : ''}`} />
                    </button>

                    {/* Expanded detail */}
                    {isExpanded && (
                      <div className="px-8 pb-8 pt-4 bg-slate-50/50 border-t border-slate-100 space-y-8 animate-in slide-in-from-top-4 duration-500">
                        <div className="grid md:grid-cols-2 gap-12">
                           <div className="space-y-4">
                              <h4 className="text-[9px] font-black text-slate-400 tracking-widest flex items-center gap-2">
                                <Target size={12} /> Section Breakdown
                              </h4>
                              <div className="space-y-3">
                                {Object.entries(sections)
                                  .sort(([, a], [, b]) => b.percentage - a.percentage)
                                  .map(([id, s]) => (
                                    <div key={id} className="space-y-1.5">
                                      <div className="flex justify-between text-[10px] font-black italic tracking-tighter">
                                        <span className="text-slate-600 truncate max-w-[200px]">{SECTION_META[id] || s.label}</span>
                                        <span className="text-slate-900">{s.correct}/{s.total} ({s.percentage}%)</span>
                                      </div>
                                      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full rounded-full ${
                                            s.percentage >= 70 ? 'bg-emerald-500' : s.percentage >= 50 ? 'bg-blue-600' : 'bg-red-500'
                                          }`}
                                          style={{ width: `${s.percentage}%` }}
                                        />
                                      </div>
                                    </div>
                                  ))}
                              </div>
                           </div>

                           <div className="space-y-4">
                              <h4 className="text-[9px] font-black text-slate-400 tracking-widest flex items-center gap-2">
                                <Info size={12} /> Verification Insights
                              </h4>
                              <div className="j-card p-6 bg-white border-none shadow-inner space-y-4">
                                 {(() => {
                                    const weakest = Object.entries(sections).sort(([, a], [, b]) => a.percentage - b.percentage)[0];
                                    return (
                                       <div className="space-y-2">
                                          <div className="text-[10px] font-black text-slate-400 tracking-widest">Focus Area</div>
                                          <div className="text-sm font-black italic text-slate-900">{SECTION_META[weakest[0]] || weakest[1].label}</div>
                                          <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                                             Your performance in this section ({weakest[1].percentage}%) is below the certification threshold. Prioritize drilling this domain in the training center.
                                          </p>
                                       </div>
                                    );
                                 })()}
                                 <Link
                                    href="/training"
                                    className="j-btn-primary w-full py-3 text-[9px] tracking-widest italic justify-center"
                                  >
                                    Initialize Remediation
                                  </Link>
                              </div>
                           </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] text-slate-300 font-black font-mono tracking-widest">ID: {exam.exam_id}</span>
                          <div className="flex gap-4">
                             <Link href="/exam" className="text-[10px] font-black text-blue-600 italic tracking-widest flex items-center gap-2">Retake <ChevronRight size={14} /></Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom HUD */}
        <div className="mt-20 p-1 bg-slate-100 rounded-[2rem] flex flex-wrap justify-center gap-2">
           <Link href="/training" className="px-8 py-4 rounded-[1.5rem] bg-white text-[10px] font-black italic tracking-[0.2em] text-slate-900 hover:bg-slate-900 hover:text-white transition-all">
             Training Center
           </Link>
           <Link href="/exam" className="px-8 py-4 rounded-[1.5rem] bg-white text-[10px] font-black italic tracking-[0.2em] text-slate-900 hover:bg-slate-900 hover:text-white transition-all">
             Take Exam
           </Link>
           <Link href="/" className="px-8 py-4 rounded-[1.5rem] bg-slate-900 text-[10px] font-black italic tracking-[0.2em] text-white hover:bg-blue-600 transition-all">
             Home Base
           </Link>
        </div>
      </main>
    </div>
  );
}
