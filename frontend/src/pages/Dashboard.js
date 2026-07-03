import React, { useContext, useState, useEffect } from 'react';
import { AppContext, API } from '../context/AppContext';

function AnimatedNumber({ value, duration = 800 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    const start = performance.now();
    const from = 0;
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value, duration]);
  return <>{display}</>;
}

export default function Dashboard() {
  const { history } = useContext(AppContext);
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    fetch(`${API}/health`)
      .then(r => r.json())
      .then(data => setMetrics(data))
      .catch(() => setMetrics(null));
  }, []);

  const avgWords = history.length > 0
    ? Math.round(history.reduce((sum, h) => sum + (h.summary?.split(/\s+/).length || 0), 0) / history.length)
    : 0;

  return (
    <div className="pt-24 px-8 pb-12 relative min-h-screen w-full">
      {/* Atmospheric Background */}
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] emerald-pulse -z-10 pointer-events-none animate-float"></div>
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] amethyst-pulse -z-10 pointer-events-none" style={{ animationDelay: '3s' }}></div>

      {/* Header */}
      <header className="mb-12 flex items-end justify-between animate-fade-in-up">
        <div className="max-w-2xl">
          <p className="text-xs font-label uppercase tracking-[0.2em] text-primary mb-4">Performance Insights</p>
          <h1 className="text-5xl md:text-6xl font-headline leading-tight">
            <span className="gradient-text-subtle">Dialogue</span> <span className="gradient-text-emerald italic">Analytics</span>
          </h1>
        </div>
        <div className="flex gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="text-right">
            <p className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant mb-1">Status</p>
            <div className="flex items-center gap-2 text-primary font-semibold text-sm">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              {metrics?.status === "ok" ? "Operational" : "Checking..."}
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-6 stagger-children">
        {/* Stat Cards */}
        <div className="col-span-12 lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Total Summaries */}
          <div className="glass-card glass-card-hover p-7 rounded-2xl flex flex-col justify-between group animate-fade-in-up">
            <div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
                <span className="material-symbols-outlined text-primary">summarize</span>
              </div>
              <p className="text-[10px] font-label uppercase tracking-[0.1em] text-on-surface-variant">Total Summaries</p>
            </div>
            <div className="mt-6">
              <span className="text-4xl font-headline text-on-surface"><AnimatedNumber value={history.length} /></span>
              <p className="text-xs text-primary/70 mt-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">trending_up</span>
                Sessions completed
              </p>
            </div>
          </div>

          {/* Avg Length */}
          <div className="glass-card glass-card-hover p-7 rounded-2xl flex flex-col justify-between group animate-fade-in-up">
            <div>
              <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center mb-4 group-hover:bg-secondary/20 group-hover:scale-110 transition-all duration-300">
                <span className="material-symbols-outlined text-secondary">notes</span>
              </div>
              <p className="text-[10px] font-label uppercase tracking-[0.1em] text-on-surface-variant">Avg Summary Length</p>
            </div>
            <div className="mt-6">
              <span className="text-4xl font-headline text-on-surface"><AnimatedNumber value={avgWords} /></span>
              <p className="text-xs text-secondary/70 mt-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">edit_note</span>
                Words per summary
              </p>
            </div>
          </div>

          {/* Active Model */}
          <div className="glass-card glass-card-hover p-7 rounded-2xl flex flex-col justify-between group animate-fade-in-up">
            <div>
              <div className="w-10 h-10 rounded-xl bg-tertiary/10 flex items-center justify-center mb-4 group-hover:bg-tertiary/20 group-hover:scale-110 transition-all duration-300">
                <span className="material-symbols-outlined text-tertiary">model_training</span>
              </div>
              <p className="text-[10px] font-label uppercase tracking-[0.1em] text-on-surface-variant">Active Model</p>
            </div>
            <div className="mt-6">
              <span className="text-2xl font-headline text-on-surface">Gemma 2B</span>
              <p className="text-xs text-on-surface-variant/60 mt-2">LoRA · SAMSum</p>
            </div>
          </div>

          {/* Chart Module */}
          <div className="col-span-1 md:col-span-3 glass-card rounded-2xl p-8 relative overflow-hidden h-[350px] animate-fade-in-up">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-xl font-headline text-on-surface">Summarization Activity</h3>
                <p className="text-xs font-label text-on-surface-variant/50 uppercase tracking-widest mt-1">Sessions over time</p>
              </div>
              <div className="flex items-center gap-3 glass-card px-4 py-2 rounded-full">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  <span className="text-[10px] font-label uppercase tracking-tighter text-on-surface-variant/60">Activity</span>
                </div>
                <div className="w-px h-3 bg-outline-variant/20"></div>
                <span className="text-[10px] font-label uppercase tracking-tighter text-on-surface-variant/40">Last 30 Days</span>
              </div>
            </div>

            {/* SVG Chart with draw animation */}
            <div className="absolute bottom-0 left-0 w-full h-56 px-8 overflow-hidden">
              <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 200">
                <defs>
                  <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#4edea3" stopOpacity="0.15"></stop>
                    <stop offset="100%" stopColor="#4edea3" stopOpacity="0"></stop>
                  </linearGradient>
                </defs>
                <path d="M0,150 Q50,140 100,160 T200,120 T300,140 T400,80 T500,100 T600,40 T700,70 T800,30 T900,60 T1000,20 V200 H0 Z" fill="url(#chartFill)" className="animate-fade-in" style={{ animationDelay: '0.5s' }}></path>
                <path d="M0,150 Q50,140 100,160 T200,120 T300,140 T400,80 T500,100 T600,40 T700,70 T800,30 T900,60 T1000,20" fill="none" stroke="#4edea3" strokeWidth="2.5" className="animate-draw" style={{ animationDelay: '0.3s' }}></path>
                <circle cx="600" cy="40" fill="#4edea3" r="4" className="animate-scale-in" style={{ animationDelay: '1.5s' }}></circle>
                <circle cx="800" cy="30" fill="#4edea3" r="4" className="animate-scale-in" style={{ animationDelay: '1.8s' }}></circle>
                <circle cx="1000" cy="20" fill="#4edea3" r="5" className="animate-pulse-glow" style={{ animationDelay: '2s' }}></circle>
              </svg>
            </div>

            {/* Grid Lines */}
            <div className="absolute inset-x-8 bottom-8 top-28 flex flex-col justify-between pointer-events-none opacity-5">
              <div className="border-t border-on-surface"></div>
              <div className="border-t border-on-surface"></div>
              <div className="border-t border-on-surface"></div>
              <div className="border-t border-on-surface"></div>
            </div>
          </div>
        </div>

        {/* Sidebar Panel */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-5">
          {/* Recent Summaries */}
          <div className="glass-card p-7 rounded-2xl animate-slide-right">
            <h4 className="text-xs font-label uppercase tracking-[0.2em] text-secondary mb-6">Recent Summaries</h4>
            <div className="space-y-6">
              {history.slice(0, 3).map((item, idx) => (
                <div key={idx} className="flex gap-4 group animate-fade-in-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="w-px h-12 bg-outline-variant/20 group-hover:bg-secondary transition-colors duration-300 relative">
                    <div className="absolute -top-1 -left-[3px] w-2 h-2 rounded-full bg-secondary/50 group-hover:bg-secondary group-hover:shadow-[0_0_8px_rgba(221,183,255,0.4)] transition-all duration-300"></div>
                  </div>
                  <div>
                    <p className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/50 mb-1">{item.time}</p>
                    <h5 className="text-sm font-medium text-on-surface leading-snug line-clamp-2">{item.summary}</h5>
                    <p className="text-xs text-on-surface-variant/40 mt-1 italic line-clamp-1">{item.dialogue}</p>
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                 <div className="text-center py-8">
                   <span className="material-symbols-outlined text-3xl text-on-surface-variant/20 mb-2 block">history</span>
                   <p className="text-xs text-on-surface-variant/40 italic">No summaries yet. Start a chat!</p>
                 </div>
              )}
            </div>
          </div>

          {/* System Status */}
          <div className="glass-card p-7 rounded-2xl border-primary/10 animate-slide-right" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-lg">monitor_heart</span>
              </div>
              <h4 className="text-sm font-label uppercase tracking-widest text-primary">System Status</h4>
            </div>
            <div className="space-y-3 mt-4">
              <div className="flex items-center justify-between py-2 border-b border-outline-variant/5">
                <span className="text-xs text-on-surface-variant">Backend</span>
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${metrics?.status === "ok" ? "bg-primary" : "bg-on-surface-variant/30"}`}></span>
                  <span className="text-xs text-on-surface">{metrics?.status === "ok" ? "Online" : "..."}</span>
                </div>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-outline-variant/5">
                <span className="text-xs text-on-surface-variant">Redis</span>
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${metrics?.redis === "connected" ? "bg-primary" : "bg-on-surface-variant/30"}`}></span>
                  <span className="text-xs text-on-surface">{metrics?.redis || "..."}</span>
                </div>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs text-on-surface-variant">Model</span>
                <span className="text-xs text-primary font-medium">Gemma 2B · LoRA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
