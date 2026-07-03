import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';

export default function History() {
  const { history, clearHistory } = useContext(AppContext);
  const [copiedIdx, setCopiedIdx] = useState(null);

  function copyItem(text, idx) {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  }

  return (
    <div className="pt-20 min-h-screen flex flex-col lg:flex-row w-full">
      <div className="flex-1 p-6 lg:p-10">
        {/* Header */}
        <header className="mb-10 flex justify-between items-end animate-fade-in-up">
          <div>
             <p className="text-xs font-label uppercase tracking-[0.2em] text-primary mb-3">Session Archives</p>
             <h1 className="text-4xl md:text-5xl font-headline leading-tight">
               <span className="gradient-text-subtle">Summary</span> <span className="gradient-text-emerald italic">History</span>
             </h1>
             <p className="text-on-surface-variant/60 max-w-xl leading-relaxed mt-3 text-sm">Review all your past summarization sessions. Each entry is stored locally in your browser.</p>
          </div>
          {history.length > 0 && (
             <button onClick={clearHistory} className="text-[10px] font-label uppercase tracking-widest text-error/70 hover:text-error transition-colors duration-300 py-2 px-4 rounded-xl border border-error/15 hover:border-error/30 hover:bg-error/5 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">delete_sweep</span>
                Clear All
             </button>
          )}
        </header>

        {/* Table */}
        <div className="glass-card rounded-2xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.3)] animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container/50 border-b border-outline-variant/8">
                  <th className="px-6 py-4 text-[10px] font-label uppercase tracking-widest text-on-surface-variant/60 w-1/2">Summary</th>
                  <th className="px-6 py-4 text-[10px] font-label uppercase tracking-widest text-on-surface-variant/60 hidden md:table-cell">Style</th>
                  <th className="px-6 py-4 text-[10px] font-label uppercase tracking-widest text-on-surface-variant/60">Time</th>
                  <th className="px-6 py-4 text-[10px] font-label uppercase tracking-widest text-on-surface-variant/60 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                {history.length === 0 ? (
                   <tr>
                     <td colSpan="4" className="px-6 py-20 text-center">
                       <div className="flex flex-col items-center gap-4">
                         <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center">
                           <span className="material-symbols-outlined text-3xl text-on-surface-variant/20">history</span>
                         </div>
                         <div>
                           <p className="text-on-surface-variant/50 font-medium text-sm">No summaries yet</p>
                           <p className="text-on-surface-variant/30 text-xs mt-1">Start a new chat to create your first summary.</p>
                         </div>
                         <Link to="/chat" className="mt-2 flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 text-primary text-xs font-label uppercase tracking-widest hover:bg-primary/20 transition-colors duration-300">
                           <span className="material-symbols-outlined text-sm">add</span>
                           New Chat
                         </Link>
                       </div>
                     </td>
                   </tr>
                ) : history.map((item, idx) => (
                  <tr key={idx} className="group hover:bg-surface-container/30 transition-colors duration-300">
                    <td className="px-6 py-5">
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 ${
                          idx % 3 === 0 ? 'bg-primary/10 text-primary' : idx % 3 === 1 ? 'bg-secondary/10 text-secondary' : 'bg-tertiary/10 text-tertiary'
                        }`}>
                          <span className="material-symbols-outlined text-sm">
                            {item.style === 'bullets' ? 'format_list_bulleted' : item.style === 'action_items' ? 'checklist' : item.style === 'concise' ? 'short_text' : 'description'}
                          </span>
                        </div>
                        <div className="min-w-0">
                           <div className="text-sm font-medium text-on-surface line-clamp-2 leading-relaxed">{item.summary}</div>
                           <div className="text-[10px] text-on-surface-variant/40 mt-1.5 line-clamp-1 italic">{item.dialogue}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 hidden md:table-cell">
                      <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/50 px-2 py-1 rounded-md bg-surface-container/50">
                        {item.style || 'detailed'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-xs text-on-surface font-medium">{item.date}</div>
                      <div className="text-[10px] text-on-surface-variant/40 uppercase mt-0.5">{item.time}</div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button 
                        onClick={() => copyItem(item.summary, idx)} 
                        className={`p-2 rounded-lg transition-all duration-300 ${
                          copiedIdx === idx 
                            ? 'bg-primary/15 text-primary' 
                            : 'hover:bg-surface-container text-on-surface-variant/40 hover:text-primary'
                        }`} 
                        title="Copy"
                      >
                        <span className="material-symbols-outlined text-base">{copiedIdx === idx ? 'check' : 'content_copy'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {history.length > 0 && (
            <footer className="p-5 border-t border-outline-variant/5 flex items-center justify-between">
              <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/40">
                {history.length} {history.length === 1 ? 'entry' : 'entries'}
              </span>
              <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/30">
                Stored locally
              </span>
            </footer>
          )}
        </div>
      </div>

      {/* Sidebar Stats */}
      <div className="w-full lg:w-80 glass-card border-l border-outline-variant/5 p-7 space-y-6 lg:min-h-screen animate-slide-right">
        <div>
          <h3 className="text-xs font-label uppercase tracking-[0.2em] text-primary mb-6">Quick Stats</h3>
          <div className="space-y-4 stagger-children">
            
            <div className="glass-card glass-card-hover p-5 rounded-xl animate-fade-in-up">
              <div className="flex justify-between items-start mb-3">
                <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-secondary text-lg">query_stats</span>
                </div>
                <span className="text-[9px] font-label uppercase text-on-surface-variant/40 px-2 py-0.5 rounded bg-secondary/5">Total</span>
              </div>
              <div className="text-3xl font-headline text-on-surface">{history.length}</div>
              <p className="text-[10px] text-on-surface-variant/40 mt-1 uppercase tracking-widest">Summaries saved</p>
            </div>

            <div className="glass-card glass-card-hover p-5 rounded-xl animate-fade-in-up">
              <div className="flex justify-between items-start mb-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-lg">model_training</span>
                </div>
                <span className="text-[9px] font-label uppercase text-on-surface-variant/40 px-2 py-0.5 rounded bg-primary/5">Model</span>
              </div>
              <div className="text-lg font-headline text-on-surface">Gemma 2B</div>
              <p className="text-[10px] text-on-surface-variant/40 mt-1 uppercase tracking-widest">LoRA · SAMSum</p>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
