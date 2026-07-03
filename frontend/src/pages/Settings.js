import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';

export default function Settings() {
  const { username } = useContext(AppContext);
  return (
    <div className="pt-24 pb-12 px-8 min-h-screen grid grid-cols-1 xl:grid-cols-12 gap-12 w-full">
      
      {/* Settings Form Area */}
      <div className="xl:col-span-8 space-y-16">
        <header>
          <h1 className="font-headline text-5xl text-on-surface mb-2">Control Panel</h1>
          <p className="text-on-surface-variant max-w-lg">Calibrate the intelligence engine and aesthetic parameters of your Nexus environment.</p>
        </header>

        {/* Section: Appearance */}
        <section className="space-y-8">
          <div className="flex items-end justify-between">
            <h2 className="font-headline text-2xl text-secondary">Appearance</h2>
            <span className="font-label text-[10px] uppercase tracking-[0.2em] text-outline">Refractive UI v2.4</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Dark Mode Toggle Card */}
            <div className="p-6 bg-surface-container-low rounded-xl refractive-edge relative overflow-hidden group">
              <div className="relative z-10 flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-on-surface mb-1">Dark Mode</h3>
                  <p className="text-xs text-on-surface-variant">The signature Obsidian Obsidian experience.</p>
                </div>
                <div className="w-12 h-6 bg-primary/20 rounded-full relative flex items-center px-1">
                  <div className="w-4 h-4 bg-primary rounded-full translate-x-6 shadow-[0_0_8px_rgba(78,222,163,0.5)] transition-transform"></div>
                </div>
              </div>
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>

            {/* Theme Preset Selection */}
            <div className="p-6 bg-surface-container-low rounded-xl refractive-edge">
              <h3 className="font-medium text-on-surface mb-4">Theme Presets</h3>
              <div className="flex gap-4">
                <button className="w-10 h-10 rounded-full border-2 border-primary bg-background ring-offset-2 ring-offset-background ring-2 ring-primary/20"></button>
                <button className="w-10 h-10 rounded-full bg-secondary-container/40 border-2 border-transparent hover:border-secondary transition-all"></button>
                <button className="w-10 h-10 rounded-full bg-surface-variant border-2 border-transparent hover:border-on-surface-variant transition-all"></button>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Intelligence Engine */}
        <section className="space-y-8">
          <div className="flex items-end justify-between">
            <h2 className="font-headline text-2xl text-primary">Intelligence Engine</h2>
            <span className="font-label text-[10px] uppercase tracking-[0.2em] text-outline">Active Model: Gemma 2B</span>
          </div>
          <div className="space-y-6">
            
            {/* Model Selection */}
            <div className="bg-surface-container-low p-8 rounded-xl refractive-edge space-y-6">
              <div>
                <label className="font-label text-[10px] uppercase tracking-[0.1em] text-on-surface-variant block mb-4">Default Model Selection</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button className="p-4 rounded-lg bg-surface-container-highest ring-1 ring-primary/30 text-primary text-left transition-all">
                    <span className="block font-bold">Gemma 2B</span>
                    <span className="text-[10px] opacity-60">LoRA fine-tuned on SAMSum</span>
                  </button>
                  <button className="p-4 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant text-left transition-all opacity-50 cursor-not-allowed" disabled>
                    <span className="block font-bold">Gemma 7B</span>
                    <span className="text-[10px] opacity-60">Coming soon</span>
                  </button>
                  <button className="p-4 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant text-left transition-all opacity-50 cursor-not-allowed" disabled>
                    <span className="block font-bold">Gemma 9B</span>
                    <span className="text-[10px] opacity-60">Coming soon</span>
                  </button>
                </div>
              </div>

              {/* Creativity Temperature Slider */}
              <div className="pt-6 border-t border-outline-variant/10">
                <div className="flex justify-between items-center mb-4">
                  <label className="font-label text-[10px] uppercase tracking-[0.1em] text-on-surface-variant">Creativity Temperature</label>
                  <span className="text-secondary font-mono text-sm">0.72</span>
                </div>
                <div className="relative w-full h-1.5 bg-surface-container-highest rounded-full">
                  <div className="absolute top-0 left-0 h-full w-[72%] bg-gradient-to-r from-secondary to-primary rounded-full"></div>
                  <div className="absolute top-1/2 left-[72%] -translate-y-1/2 w-4 h-4 bg-on-surface border-2 border-secondary rounded-full cursor-pointer shadow-[0_0_15px_rgba(221,183,255,0.4)]"></div>
                </div>
                <div className="flex justify-between mt-3 text-[10px] text-outline uppercase tracking-wider">
                  <span>Precise</span>
                  <span>Balanced</span>
                  <span>Inventive</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Localization */}
        <section className="space-y-8">
          <div className="flex items-end justify-between">
            <h2 className="font-headline text-2xl text-secondary">Localization</h2>
          </div>
          <div className="bg-surface-container-low p-6 rounded-xl refractive-edge max-w-md">
            <label className="font-label text-[10px] uppercase tracking-[0.1em] text-on-surface-variant block mb-3">System Language</label>
            <div className="relative">
              <select className="w-full bg-surface-container-lowest border-none ring-1 ring-outline-variant/20 rounded-lg p-3 text-sm focus:ring-primary/50 appearance-none transition-all">
                <option>English (United Kingdom)</option>
                <option>Français (Édition)</option>
                <option>Deutsch (Kuration)</option>
                <option>日本語 (デジタル)</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">unfold_more</span>
            </div>
          </div>
        </section>
      </div>

      {/* Right Sidebar: Profile & Metrics */}
      <aside className="xl:col-span-4 space-y-8">
        {/* Profile Card */}
        <div className="bg-surface-container p-8 rounded-2xl refractive-edge obsidian-gradient text-center space-y-4">
          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full"></div>
            <img alt="Profile" className="relative z-10 w-full h-full object-cover rounded-full border-2 border-primary/30" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDJtB2UjTFOOa76UKmm8_1sbRz9C3jXCwJe-otbtremjWjqqljgJmEXx17DryXGo-yB9TMXE1JeUrUxECkze2vNTcWfH_pK9r516E0AKibmwACzJBP_Fhsk25Qdtt7xvyXDv8-LmG2Fv4rPsL_offOF1evRavvqb4pEnxJgOeY5Q3a6HSfLybyJjh2mfpMgqMDP_nqTiov7YvwIsDcC-MUdilRYztWSoD0KDXnjdEul2efql9V87bXPGWaJhICipHP4zYjs5TkxrQk"/>
          </div>
          <div>
            <h3 className="font-headline text-2xl">{username || 'Unknown Curator'}</h3>
            <p className="font-label text-[10px] uppercase tracking-widest text-primary">Elite Curator Tier</p>
          </div>
          <button className="w-full py-2 bg-surface-container-high rounded-lg text-xs font-medium hover:bg-surface-bright transition-colors">Edit Identity</button>
        </div>

        {/* Session Metrics */}
        <div className="bg-surface-container-low rounded-2xl p-6 space-y-6">
          <h4 className="font-label text-[10px] uppercase tracking-[0.2em] text-outline border-b border-outline-variant/10 pb-4">Session Usage</h4>
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <span className="text-[10px] text-on-surface-variant block uppercase">Tokens Processed</span>
                <span className="text-xl font-mono">1.2M</span>
              </div>
              <span className="text-primary text-[10px]">+12% vs last week</span>
            </div>
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <span className="text-[10px] text-on-surface-variant block uppercase">Creative Cycles</span>
                <span className="text-xl font-mono">482</span>
              </div>
              <span className="text-secondary text-[10px]">Optimal Efficiency</span>
            </div>
            
            <div className="pt-4">
              <div className="flex justify-between text-[10px] uppercase tracking-tighter mb-2">
                <span>Monthly Limit</span>
                <span>84%</span>
              </div>
              <div className="w-full h-1 bg-surface-container-highest rounded-full overflow-hidden">
                <div className="w-[84%] h-full bg-primary shadow-[0_0_8px_rgba(78,222,163,0.5)]"></div>
              </div>
            </div>
          </div>
          <div className="p-4 bg-surface-container-lowest rounded-xl border-l-2 border-secondary/40">
            <p className="text-[10px] leading-relaxed italic text-on-surface-variant">"Intelligence is the ultimate art form. Refine your parameters carefully."</p>
          </div>
        </div>
      </aside>

      {/* Ambient Pulse Background */}
      <div className="fixed top-0 left-0 w-full h-full -z-50 pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "2s" }}></div>
      </div>
    </div>
  );
}
