import React from 'react';
import { Link } from 'react-router-dom';

export default function Welcome() {
  return (
    <div className="relative overflow-hidden obsidian-gradient dot-grid noise-overlay flex flex-col items-center justify-center flex-1 px-6 pt-16 min-h-[calc(100vh-4rem)] lg:min-h-screen">
      {/* Background Atmospheric Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 emerald-pulse -z-10 animate-float"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] amethyst-pulse -z-10" style={{ animationDelay: '3s' }}></div>
      <div className="absolute top-[10%] right-[15%] w-64 h-64 emerald-pulse -z-10 animate-float" style={{ animationDelay: '1.5s' }}></div>

      {/* Horizontal Light Beam */}
      <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent -z-10"></div>

      {/* Landing Hero Section */}
      <div className="max-w-4xl w-full text-center space-y-8 z-10">
        
        {/* Brand Mark */}
        <div className="flex flex-col items-center gap-4 mb-4 animate-fade-in-up">
          <div className="relative animate-float">
            <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full animate-pulse"></div>
            <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/10 border border-primary/20 flex items-center justify-center backdrop-blur-xl">
              <span className="material-symbols-outlined text-5xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            </div>
          </div>
          <h2 className="text-sm font-label uppercase tracking-[0.3em] text-primary">NexusAI</h2>
        </div>

        {/* Main Heading */}
        <div className="space-y-4 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          <h1 className="text-6xl md:text-8xl font-headline italic tracking-tight leading-none">
            <span className="gradient-text-subtle">Dialogue </span>
            <span className="gradient-text-emerald not-italic font-bold">Summarizer</span>
          </h1>
          <p className="text-xl md:text-2xl text-on-surface-variant/80 font-headline italic max-w-2xl mx-auto">
            AI-powered conversation summarization, instantly. 
          </p>
          <p className="text-sm text-on-surface-variant/50 max-w-lg mx-auto leading-relaxed">
            Powered by Google Gemma 2B fine-tuned on the SAMSum dataset with LoRA adapters. Paste any dialogue — meetings, chats, interviews — and get a concise summary in seconds.
          </p>
        </div>

        {/* CTA Button */}
        <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <Link to="/login" className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-semibold text-sm uppercase tracking-widest shadow-[0_0_30px_rgba(78,222,163,0.25)] hover:shadow-[0_0_50px_rgba(78,222,163,0.4)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 animate-pulse-glow">
            <span>Get Started</span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </Link>
        </div>

        {/* Bento Prompt Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-16 w-full px-4 stagger-children">
          <button className="group text-left p-6 rounded-2xl glass-card glass-card-hover flex flex-col justify-between h-48 animate-fade-in-up">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
              <span className="material-symbols-outlined text-primary">support_agent</span>
            </div>
            <div>
              <h3 className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-2 group-hover:text-primary transition-colors">Customer Support</h3>
              <p className="text-sm font-headline italic text-on-surface leading-tight">Summarize a support ticket conversation into key issues and resolution.</p>
            </div>
          </button>
          
          <button className="group text-left p-6 rounded-2xl glass-card glass-card-hover flex flex-col justify-between h-48 animate-fade-in-up">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 group-hover:scale-110 transition-all duration-300">
              <span className="material-symbols-outlined text-secondary">groups</span>
            </div>
            <div>
              <h3 className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-2 group-hover:text-secondary transition-colors">Team Meeting</h3>
              <p className="text-sm font-headline italic text-on-surface leading-tight">Extract action items and decisions from a team standup or sprint review.</p>
            </div>
          </button>
          
          <button className="group text-left p-6 rounded-2xl glass-card glass-card-hover flex flex-col justify-between h-48 animate-fade-in-up">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
              <span className="material-symbols-outlined text-primary">record_voice_over</span>
            </div>
            <div>
              <h3 className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-2 group-hover:text-primary transition-colors">Interview</h3>
              <p className="text-sm font-headline italic text-on-surface leading-tight">Distill a candidate interview into strengths, concerns, and next steps.</p>
            </div>
          </button>
          
          <button className="group text-left p-6 rounded-2xl glass-card glass-card-hover flex flex-col justify-between h-48 animate-fade-in-up">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 group-hover:scale-110 transition-all duration-300">
              <span className="material-symbols-outlined text-secondary">chat</span>
            </div>
            <div>
              <h3 className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-2 group-hover:text-secondary transition-colors">Chat Logs</h3>
              <p className="text-sm font-headline italic text-on-surface leading-tight">Condense long chat threads into a concise overview of what was discussed.</p>
            </div>
          </button>
        </div>

        {/* Tech Badge Strip */}
        <div className="flex justify-center gap-4 mt-12 pb-24 animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card text-[10px] font-label uppercase tracking-widest text-on-surface-variant/60">
            <span className="material-symbols-outlined text-primary text-sm">model_training</span>
            Gemma 2B + LoRA
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card text-[10px] font-label uppercase tracking-widest text-on-surface-variant/60">
            <span className="material-symbols-outlined text-secondary text-sm">dataset</span>
            SAMSum Fine-tuned
          </div>
          <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full glass-card text-[10px] font-label uppercase tracking-widest text-on-surface-variant/60">
            <span className="material-symbols-outlined text-tertiary text-sm">speed</span>
            Real-time Streaming
          </div>
        </div>

      </div>
    </div>
  );
}
