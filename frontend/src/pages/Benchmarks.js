import React from 'react';

const ROUGE_DATA = [
  { metric: "ROUGE-1", base: 28.0, finetuned: 42.0, color: "primary" },
  { metric: "ROUGE-2", base: 12.0, finetuned: 19.0, color: "secondary" },
  { metric: "ROUGE-L", base: 24.0, finetuned: 38.0, color: "tertiary" },
];

function BarChart({ label, base, finetuned, color, maxVal = 50 }) {
  const baseWidth = (base / maxVal) * 100;
  const ftWidth = (finetuned / maxVal) * 100;
  const improvement = Math.round(((finetuned - base) / base) * 100);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className={`font-headline text-lg text-${color}`}>{label}</span>
        <span className={`px-3 py-1 bg-${color}/10 text-${color} rounded-full text-xs font-bold`}>+{improvement}%</span>
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/50 w-20">Base</span>
          <div className="flex-1 h-6 bg-surface-container/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-on-surface-variant/20 rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-2"
              style={{ width: `${baseWidth}%` }}
            >
              <span className="text-[10px] font-bold text-on-surface-variant/60">~{base}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/50 w-20">Fine-tuned</span>
          <div className="flex-1 h-6 bg-surface-container/50 rounded-full overflow-hidden">
            <div
              className={`h-full bg-${color}/30 rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-2 animate-fade-in`}
              style={{ width: `${ftWidth}%`, animationDelay: '0.3s' }}
            >
              <span className={`text-[10px] font-bold text-${color}`}>~{finetuned}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Benchmarks() {
  return (
    <div className="pt-24 pb-12 px-6 lg:px-8 min-h-screen w-full relative">
      {/* Atmospheric */}
      <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] emerald-pulse -z-10 pointer-events-none animate-float"></div>
      <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] amethyst-pulse -z-10 pointer-events-none" style={{ animationDelay: '3s' }}></div>

      {/* Header */}
      <section className="max-w-6xl mx-auto mb-14 animate-fade-in-up">
        <p className="text-xs font-label uppercase tracking-[0.2em] text-primary mb-3">Model Evaluation</p>
        <h1 className="font-headline text-5xl md:text-6xl leading-tight mb-4">
          <span className="gradient-text-subtle">Performance</span> <span className="gradient-text-emerald italic">Benchmarks</span>
        </h1>
        <p className="max-w-2xl text-on-surface-variant/70 text-base font-light leading-relaxed">
          Comparative analysis of base Gemma 2B vs fine-tuned Gemma 2B (LoRA on SAMSum). Evaluating ROUGE metrics, training efficiency, and summarization quality.
        </p>
      </section>

      <div className="max-w-6xl mx-auto space-y-8">

        {/* ROUGE Score Comparison — Visual Bars */}
        <section className="glass-card rounded-2xl p-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">analytics</span>
            </div>
            <div>
              <h3 className="font-headline text-xl">ROUGE Score Comparison</h3>
              <p className="text-xs text-on-surface-variant/50">Base Gemma 2B vs Fine-tuned (LoRA)</p>
            </div>
          </div>

          <div className="space-y-8">
            {ROUGE_DATA.map(d => (
              <BarChart key={d.metric} label={d.metric} base={d.base} finetuned={d.finetuned} color={d.color} />
            ))}
          </div>
        </section>

        {/* ROUGE Table + Radar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Table */}
          <div className="glass-card rounded-2xl p-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h3 className="font-headline text-lg mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-lg">table_chart</span>
              Detailed Scores
            </h3>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-outline-variant/10">
                  <th className="pb-3 text-[10px] font-label uppercase tracking-widest text-on-surface-variant/50">Metric</th>
                  <th className="pb-3 text-[10px] font-label uppercase tracking-widest text-on-surface-variant/50">Base</th>
                  <th className="pb-3 text-[10px] font-label uppercase tracking-widest text-on-surface-variant/50">Fine-tuned</th>
                  <th className="pb-3 text-[10px] font-label uppercase tracking-widest text-on-surface-variant/50 text-right">Δ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                {ROUGE_DATA.map(d => (
                  <tr key={d.metric} className="group">
                    <td className={`py-4 font-headline text-${d.color}`}>{d.metric}</td>
                    <td className="py-4 text-sm text-on-surface-variant">~{d.base}</td>
                    <td className="py-4 text-sm font-bold text-on-surface">~{d.finetuned}</td>
                    <td className="py-4 text-right">
                      <span className={`text-xs font-bold text-${d.color}`}>+{Math.round(((d.finetuned - d.base) / d.base) * 100)}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Radar Chart */}
          <div className="glass-card rounded-2xl p-8 flex flex-col animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <h3 className="font-headline text-lg mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">radar</span>
              Quality Radar
            </h3>
            <div className="flex-1 flex items-center justify-center relative">
              <svg className="w-56 h-56 opacity-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" fill="none" r="45" stroke="rgba(78,222,163,0.05)" strokeWidth="0.5"/>
                <circle cx="50" cy="50" fill="none" r="30" stroke="rgba(78,222,163,0.05)" strokeWidth="0.5"/>
                <circle cx="50" cy="50" fill="none" r="15" stroke="rgba(78,222,163,0.05)" strokeWidth="0.5"/>
                <line x1="50" x2="50" y1="5" y2="95" stroke="rgba(78,222,163,0.05)" strokeWidth="0.3"/>
                <line x1="5" x2="95" y1="50" y2="50" stroke="rgba(78,222,163,0.05)" strokeWidth="0.3"/>
                <line x1="18" x2="82" y1="18" y2="82" stroke="rgba(78,222,163,0.05)" strokeWidth="0.3"/>
                <line x1="82" x2="18" y1="18" y2="82" stroke="rgba(78,222,163,0.05)" strokeWidth="0.3"/>
                {/* Fine-tuned (larger) */}
                <path d="M50 12 L82 35 L75 75 L25 75 L18 35 Z" fill="rgba(78,222,163,0.15)" stroke="#4edea3" strokeWidth="1.5" className="animate-draw"/>
                {/* Base (smaller) */}
                <path d="M50 28 L68 40 L63 63 L37 63 L32 40 Z" fill="rgba(221,183,255,0.1)" stroke="#ddb7ff" strokeWidth="1" strokeDasharray="3 2"/>
              </svg>
              <div className="absolute bottom-2 flex gap-6 text-[10px] font-label uppercase tracking-widest">
                <span className="flex items-center gap-1.5"><i className="w-2 h-2 bg-primary rounded-full block"></i> Fine-tuned</span>
                <span className="flex items-center gap-1.5"><i className="w-2 h-2 bg-secondary rounded-full block"></i> Base</span>
              </div>
            </div>
          </div>
        </div>

        {/* Training Loss Curve */}
        <section className="glass-card rounded-2xl p-8 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-headline text-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">trending_down</span>
                Training Loss Curve
              </h3>
              <p className="text-xs text-on-surface-variant/50 mt-1">Fine-tuning convergence over epochs</p>
            </div>
            <div className="flex items-center gap-3 glass-card px-4 py-2 rounded-full">
              <span className="text-[10px] font-label uppercase tracking-tighter text-primary font-bold">Best ROUGE-1: ~42</span>
            </div>
          </div>
          <div className="h-48 relative">
            <svg className="w-full h-full" viewBox="0 0 200 100" preserveAspectRatio="none">
              {/* Grid */}
              {[0, 25, 50, 75, 100].map(y => (
                <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="rgba(78,222,163,0.03)" strokeWidth="0.5"/>
              ))}
              {/* Fine-tuned loss (best) */}
              <path d="M0 85 Q 30 80, 60 45 T 120 20 T 200 8" fill="none" stroke="#4edea3" strokeWidth="2" className="animate-draw"/>
              {/* Base model loss */}
              <path d="M0 85 Q 50 75, 100 55 T 200 40" fill="none" stroke="rgba(224,227,230,0.3)" strokeWidth="1.5" strokeDasharray="4 3"/>
              {/* Validation loss */}
              <path d="M0 85 Q 40 78, 80 50 T 160 25 T 200 15" fill="none" stroke="#ddb7ff" strokeWidth="1.5" className="animate-draw" style={{ animationDelay: '0.5s' }}/>
              {/* Axis */}
              <line x1="0" x2="200" y1="100" y2="100" stroke="rgba(224,227,230,0.1)" strokeWidth="0.5"/>
              <line x1="0" x2="0" y1="0" y2="100" stroke="rgba(224,227,230,0.1)" strokeWidth="0.5"/>
            </svg>
            {/* Legend */}
            <div className="absolute bottom-0 right-0 flex gap-4 text-[10px] font-label uppercase tracking-widest">
              <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-primary rounded block"></span> Fine-tuned</span>
              <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-secondary rounded block"></span> Validation</span>
              <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-on-surface-variant/30 rounded block"></span> Base</span>
            </div>
          </div>
        </section>

        {/* Info Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 stagger-children">
          <div className="glass-card glass-card-hover p-7 rounded-2xl animate-fade-in-up">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
              <span className="material-symbols-outlined text-primary">psychology</span>
            </div>
            <h4 className="font-headline text-lg mb-2">LoRA Efficiency</h4>
            <p className="text-on-surface-variant/60 text-sm leading-relaxed">
              Only 0.5% of parameters are trainable via Low-Rank Adaptation, keeping fine-tuning fast and memory-efficient while achieving strong ROUGE gains.
            </p>
            <div className="mt-4 pt-3 border-t border-outline-variant/5">
              <span className="text-[10px] font-label uppercase tracking-widest text-primary/50">~0.5% trainable params</span>
            </div>
          </div>

          <div className="glass-card glass-card-hover p-7 rounded-2xl animate-fade-in-up">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center mb-5">
              <span className="material-symbols-outlined text-secondary">dataset</span>
            </div>
            <h4 className="font-headline text-lg mb-2">SAMSum Dataset</h4>
            <p className="text-on-surface-variant/60 text-sm leading-relaxed">
              16k messenger-like conversations with human-written summaries. The gold standard for dialogue summarization benchmarking and fine-tuning.
            </p>
            <div className="mt-4 pt-3 border-t border-outline-variant/5">
              <span className="text-[10px] font-label uppercase tracking-widest text-secondary/50">16,369 dialogues</span>
            </div>
          </div>

          <div className="glass-card glass-card-hover p-7 rounded-2xl animate-fade-in-up">
            <div className="w-10 h-10 rounded-xl bg-tertiary/10 flex items-center justify-center mb-5">
              <span className="material-symbols-outlined text-tertiary">memory</span>
            </div>
            <h4 className="font-headline text-lg mb-2">Gemma 2B Architecture</h4>
            <p className="text-on-surface-variant/60 text-sm leading-relaxed">
              Google's lightweight causal LM with instruction tuning. 2.5B parameters deliver strong generation quality with ~5GB RAM footprint in float16.
            </p>
            <div className="mt-4 pt-3 border-t border-outline-variant/5">
              <span className="text-[10px] font-label uppercase tracking-widest text-tertiary/50">2.5B params · ~5GB RAM</span>
            </div>
          </div>
        </section>

        {/* Training Config */}
        <section className="glass-card rounded-2xl p-8 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <h3 className="font-headline text-lg mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-lg">tune</span>
            Training Configuration
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Base Model", value: "Gemma 2B IT", icon: "model_training" },
              { label: "Adapter", value: "LoRA (r=8)", icon: "settings_suggest" },
              { label: "Learning Rate", value: "2e-4", icon: "speed" },
              { label: "Epochs", value: "3", icon: "repeat" },
              { label: "Batch Size", value: "4", icon: "view_module" },
              { label: "Max Length", value: "1024 tokens", icon: "straighten" },
              { label: "Precision", value: "float16", icon: "memory" },
              { label: "Dataset", value: "SAMSum", icon: "dataset" },
            ].map(item => (
              <div key={item.label} className="p-4 rounded-xl bg-surface-container/30 border border-outline-variant/5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-primary/50 text-sm">{item.icon}</span>
                  <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/40">{item.label}</span>
                </div>
                <span className="text-sm font-medium text-on-surface">{item.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
