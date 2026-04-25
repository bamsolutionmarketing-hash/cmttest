'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShieldCheck, Award, Calendar, Target, Activity, ChevronRight, Share2, Download, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

const generateWavyPath = () => {
  const points = [];
  const steps = 120;
  const rBase = 53;
  const amplitude = 2.5;
  const frequency = 28; // 28 scalloped ridges
  for (let i = 0; i <= steps; i++) {
    const angle = (i * 2 * Math.PI) / steps;
    const r = rBase + amplitude * Math.sin(angle * frequency);
    const x = 60 + r * Math.cos(angle);
    const y = 60 + r * Math.sin(angle);
    points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return points.join(' ') + ' Z';
};

export default function VerificationPage() {
  const params = useParams();
  const token = params.token as string;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  const verificationUrl = typeof window !== 'undefined' ? window.location.href : '';
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(verificationUrl)}`;

  useEffect(() => {
    fetch(`/api/verify/${token}`)
      .then(r => r.json())
      .then(d => {
        if (d.error) setError(d.error);
        else setData(d);
        setLoading(false);
      })
      .catch(() => {
        setError('Network error. Please try again.');
        setLoading(false);
      });
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] font-black tracking-widest text-slate-400 italic">Verifying Credentials...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-8">
        <div className="j-card max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center text-4xl mx-auto">⚠️</div>
          <h2 className="text-2xl font-black text-slate-900 italic">Invalid Certificate</h2>
          <p className="text-slate-500 text-sm font-medium">{error}</p>
          <Link href="/" className="j-btn-primary inline-flex">Return to Home Base</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] py-20 px-8 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-500/5 blur-[120px] rounded-full translate-y-1/3 -translate-x-1/4" />

      <div className="max-w-4xl mx-auto space-y-12 relative z-10">
        
        {/* Certificate Card */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="j-card bg-white border-none shadow-2xl shadow-slate-200/50 p-0 overflow-hidden"
        >
          {/* Top Banner */}
          <div className="bg-slate-900 px-16 py-14 flex flex-col md:flex-row md:items-center justify-between gap-12">
             <div className="space-y-3">
                <div className="flex items-center gap-3">
                   <ShieldCheck className="text-blue-500 animate-pulse" size={20} />
                   <span className="text-[10px] font-black tracking-[0.35em] text-slate-500 italic uppercase">VFCAPUT Verification Record</span>
                </div>
                <h1 className="text-6xl font-black text-white italic tracking-tighter leading-none mb-1">
                   CERTIFICATE
                </h1>
                <p className="text-lg font-black text-blue-500 italic tracking-wide">
                   CMT Level I Mastery & Certification
                </p>
             </div>
             <div className="flex items-center gap-8 bg-gradient-to-br from-emerald-500/20 via-emerald-600/10 to-blue-600/10 px-10 py-6 rounded-[2rem] border border-emerald-500/30 shadow-2xl shadow-emerald-500/10 backdrop-blur-md self-center md:self-auto animate-pulse duration-3000">
                <div className="text-right">
                   <div className="text-[10px] font-black text-slate-400 tracking-[0.2em] mb-1 uppercase">STATUS</div>
                   <div className="text-2xl font-black text-emerald-400 italic tracking-[0.1em] flex items-center gap-3 drop-shadow-[0_2px_10px_rgba(52,211,153,0.3)]">
                      <CheckCircle2 size={22} className="text-emerald-400" /> PASSED
                   </div>
                </div>
                <div className="w-px h-14 bg-white/10" />
                <div className="w-16 h-16 bg-emerald-500/20 rounded-[1.5rem] flex items-center justify-center shadow-inner text-emerald-400 border border-emerald-400/20">
                   <Award size={32} />
                </div>
             </div>
          </div>

          <div className="p-12 grid md:grid-cols-12 gap-12">
             <div className="md:col-span-8 space-y-10">
                <div className="space-y-4">
                   <div className="text-[10px] font-black text-slate-400 tracking-widest italic">Issued To</div>
                   <div className="text-4xl font-black text-slate-900 italic tracking-tighter underline decoration-blue-500/30 decoration-8 underline-offset-8">
                      {data.user_id === 'local-user' ? 'Thomas V.' : data.user_id}
                   </div>
                   <p className="text-slate-500 font-medium text-sm max-w-md leading-relaxed">
                      This document confirms that the candidate has successfully fulfilled the core knowledge domain evaluations administered independently via the VFCAPUT Certification protocols.
                   </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
                   <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 tracking-widest italic">
                         <Target size={12} className="text-blue-600" /> Score
                      </div>
                      <div className="text-3xl font-black text-slate-900 italic tabular-nums">{data.percentage}%</div>
                   </div>
                   <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 tracking-widest italic">
                         <Calendar size={12} className="text-blue-600" /> Date
                      </div>
                      <div className="text-lg font-black text-slate-900 italic">
                         {new Date(data.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                   </div>
                   <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 tracking-widest italic">
                         <Activity size={12} className="text-blue-600" /> Classification
                      </div>
                      <div className="text-lg font-black text-slate-900 italic uppercase">
                         {data.mode === 'full' ? 'Level I Core' : 'Level I Associate'}
                      </div>
                   </div>
                </div>

                <div className="pt-8 border-t border-slate-100">
                   <h3 className="text-[10px] font-black text-slate-400 tracking-widest mb-6 italic flex items-center gap-2">
                      <Award size={14} /> Knowledge Domain Mastery
                   </h3>
                   <div className="grid sm:grid-cols-2 gap-x-12 gap-y-6">
                      {Object.entries(data.section_scores || {}).map(([id, s]: any) => (
                         <div key={id} className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-black italic tracking-tighter">
                               <span className="text-slate-600 truncate max-w-[150px]">{s.label}</span>
                               <span className="text-slate-900">{s.percentage}%</span>
                            </div>
                            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                               <div 
                                  className="h-full bg-blue-600 rounded-full transition-all duration-1000" 
                                  style={{ width: `${s.percentage}%` }}
                               />
                            </div>
                         </div>
                      ))}
                   </div>
                </div>

                <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-start items-center gap-16">
                  <div className="space-y-3 text-center sm:text-left relative">
                    <div className="text-[10px] font-black text-slate-400 tracking-widest italic">Authorized Signature</div>
                    <div className="relative h-16 flex items-center justify-center sm:justify-start">
                      <style>{`
                        @import url('https://fonts.googleapis.com/css2?family=Mr+Dafoe&display=swap');
                        .ceo-signature {
                          font-family: 'Mr Dafoe', cursive;
                        }
                      `}</style>
                      <span className="ceo-signature text-5xl font-medium text-slate-800 tracking-wide -rotate-6 select-none">
                        Soren Borgas
                      </span>
                      <div className="absolute bottom-2 left-0 right-0 h-px bg-slate-200 max-w-[160px] mx-auto sm:mx-0" />
                    </div>
                    <div className="text-[9px] font-black text-slate-900 italic tracking-tighter">Soren Borgas</div>
                    <div className="text-[8px] font-black text-slate-400 tracking-widest">Chief Executive Officer</div>
                  </div>

                   <div className="relative select-none pointer-events-none group">
                     <svg width="140" height="140" viewBox="0 0 120 120" className="drop-shadow-lg">
                       {/* Outer Scalloped Edge */}
                       <path d={generateWavyPath()} fill="#D91E18" />
                       <circle cx="60" cy="60" r="49" fill="#FFFFFF" />

                       {/* Inner dashed & solid rings */}
                       <circle cx="60" cy="60" r="46" fill="none" stroke="#D91E18" strokeWidth="1.5" strokeDasharray="3 2" />
                       <circle cx="60" cy="60" r="43" fill="none" stroke="#D91E18" strokeWidth="1" />

                       {/* Arched Text TOP */}
                       <path id="textArchTop" d="M 24 60 A 36 36 0 0 1 96 60" fill="none" stroke="none" />
                       <text fill="#D91E18" fontSize="8.5" fontWeight="900" fontFamily="Arial Black, sans-serif" letterSpacing="2">
                         <textPath href="#textArchTop" startOffset="50%" textAnchor="middle">VFCAPUT</textPath>
                       </text>

                       {/* Arched Text BOTTOM */}
                       <path id="textArchBottom" d="M 96 60 A 36 36 0 0 1 24 60" fill="none" stroke="none" />
                       <text fill="#D91E18" fontSize="8.5" fontWeight="900" fontFamily="Arial Black, sans-serif" letterSpacing="2">
                         <textPath href="#textArchBottom" startOffset="50%" textAnchor="middle">MASTERY TEST</textPath>
                       </text>

                       {/* Stars above ribbon */}
                       <g fill="#D91E18">
                         <polygon points="60,28 61,31 64,31 62,33 63,36 60,34 57,36 58,33 56,31 59,31" />
                         <polygon points="50,29 51,32 54,32 52,34 53,37 50,35 47,37 48,34 46,32 49,32" />
                         <polygon points="70,29 71,32 74,32 72,34 73,37 70,35 67,37 68,34 66,32 69,32" />
                         <polygon points="41,33 42,36 45,36 43,38 44,41 41,39 38,41 39,38 37,36 40,36" />
                         <polygon points="79,33 80,36 83,36 81,38 82,41 79,39 76,41 77,38 75,36 78,36" />
                       </g>

                       {/* Stars below ribbon */}
                       <g fill="#D91E18">
                         <polygon points="60,88 61,91 64,91 62,93 63,96 60,94 57,96 58,93 56,91 59,91" />
                         <polygon points="50,87 51,90 54,90 52,92 53,95 50,93 47,95 48,92 46,90 49,90" />
                         <polygon points="70,87 71,90 74,90 72,92 73,95 70,93 67,95 68,92 66,90 69,90" />
                         <polygon points="41,83 42,86 45,86 43,88 44,91 41,89 38,91 39,88 37,86 40,86" />
                         <polygon points="79,83 80,86 83,86 81,88 82,91 79,89 76,91 77,88 75,86 78,86" />
                       </g>

                       {/* Center Ribbon with fish-tails */}
                       <path d="M 5,45 L 115,45 L 106,60 L 115,75 L 5,75 L 14,60 Z" fill="#D91E18" />
                       <line x1="10" y1="48" x2="110" y2="48" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="3 2" />
                       <line x1="10" y1="72" x2="110" y2="72" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="3 2" />
                       
                       <text x="60" y="65.5" fill="#FFFFFF" fontSize="18" fontWeight="900" fontFamily="Arial Black, Impact, sans-serif" textAnchor="middle" letterSpacing="0.5">
                         PASSED
                       </text>
                     </svg>
                   </div>
                </div>
             </div>

             <div className="md:col-span-4 flex flex-col items-center justify-center space-y-8 bg-slate-50/50 rounded-3xl p-8 border border-slate-100/50">
                <div className="text-center space-y-2">
                   <div className="text-[9px] font-black text-slate-400 tracking-widest italic">Verification ID</div>
                   <div className="text-[10px] font-mono font-bold text-slate-900 break-all bg-white px-3 py-1 rounded-lg border border-slate-200">
                      {token.startsWith('mock-') ? `VFC-${data?.id?.toUpperCase()?.slice(0,12) || 'UNKNOWN'}` : token}
                   </div>
                </div>
                
                <div className="w-40 h-40 bg-white p-3 rounded-2xl shadow-xl shadow-slate-200/50 flex items-center justify-center border-2 border-slate-100">
                    <img 
                      src={qrCodeUrl} 
                      alt="Verification QR Code" 
                      className="w-full h-full object-contain rounded-lg select-none" 
                    />
                </div>

                <p className="text-[9px] text-slate-400 text-center font-medium italic">
                   Scan to verify the authenticity of this document via the VFPilot Intelligence Network.
                </p>

                <div className="w-full pt-4 space-y-3 print:hidden">
                   <button 
                      onClick={() => window.print()}
                      className="w-full j-btn-primary justify-center text-[9px] py-3 italic"
                   >
                      <Download size={14} /> Download PDF
                   </button>
                    <button 
                       onClick={() => {
                          navigator.clipboard.writeText(window.location.href);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                       }}
                       className="w-full flex items-center justify-center gap-2 text-[9px] font-black text-slate-400 italic hover:text-slate-900 transition-colors py-2"
                    >
                       <Share2 size={14} /> {copied ? 'Copied Link!' : 'Share Credential'}
                    </button>
                </div>
             </div>
          </div>

          <div className="bg-slate-50 px-12 py-6 border-t border-slate-100 text-[9px] font-black text-slate-400 italic tracking-[0.2em] flex justify-between">
             <span>VFPilot Education System &copy; 2026</span>
             <span>Ref: VFCAPUT-L1-{data?.mode?.toUpperCase() || 'CORE'}-{data?.id?.slice(0,8)?.toUpperCase() || 'VERIFIED'}</span>
          </div>
        </motion.div>

        {/* Footer info */}
        <div className="text-center space-y-4 print:hidden">
           <Link href="/training" className="inline-flex items-center gap-2 text-xs font-black text-blue-600 italic hover:underline">
              Start Your Own Mastery Journey <ChevronRight size={16} />
           </Link>
        </div>

      </div>
    </div>
  );
}
