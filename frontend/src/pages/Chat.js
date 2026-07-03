import React, { useState, useRef, useEffect, useContext } from 'react';
import { AppContext, API, WS } from '../context/AppContext';

const STYLES = [
  { value: "detailed", label: "Detailed", icon: "description" },
  { value: "concise", label: "Concise", icon: "short_text" },
  { value: "bullets", label: "Bullet Points", icon: "format_list_bulleted" },
  { value: "action_items", label: "Action Items", icon: "checklist" },
];

export default function Chat() {
  const { token, addHistoryItem } = useContext(AppContext);
  
  const [dialogue, setDialogue] = useState("");
  const [summary, setSummary] = useState("");
  const [style, setStyle] = useState("detailed");
  const [status, setStatus] = useState("idle"); // idle, loading, streaming, done, error
  const [error, setError] = useState("");
  const [jobId, setJobId] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const wsRef = useRef(null);
  const summaryRef = useRef(null);

  useEffect(() => {
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  useEffect(() => {
    if (summaryRef.current) {
      summaryRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [summary, status]);

  useEffect(() => {
    const words = dialogue.trim() ? dialogue.trim().split(/\s+/).length : 0;
    setWordCount(words);
  }, [dialogue]);

  async function handleSubmit() {
    if (!dialogue.trim()) return;
    setError("");
    setSummary("");
    setStatus("loading");
    setCopied(false);
    const submittedText = dialogue;
    setDialogue("");
    setWordCount(0);
    
    try {
      const res = await fetch(`${API}/start?token=${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: submittedText, style: style }),
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Session expired. Please log in again.");
        throw new Error("Failed to start summarization.");
      }
      
      const { job_id } = await res.json();
      setJobId(job_id);
      setStatus("streaming");
      
      let finalSummary = "";
      const ws = new WebSocket(`${WS}/ws/${job_id}`);
      wsRef.current = ws;
      
      ws.onmessage = (e) => {
        const data = JSON.parse(e.data);
        if (data.error) {
          setError(data.error);
          setStatus("error");
          ws.close();
          return;
        }
        if (data.token) {
          finalSummary += (finalSummary ? " " : "") + data.token;
          setSummary(finalSummary);
        }
        if (data.done) {
          setStatus("done");
          ws.close();
          addHistoryItem({
            jobId: job_id,
            dialogue: submittedText,
            summary: finalSummary,
            style,
            time: new Date().toLocaleTimeString(),
            date: new Date().toLocaleDateString()
          });
        }
      };
      
      ws.onerror = () => {
        setError("Connection interrupted (WebSocket error).");
        setStatus("error");
      };
      
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  function handleStop() {
    if (wsRef.current) wsRef.current.close();
    setStatus("idle");
  }

  function handleClear() {
    setDialogue("");
    setSummary("");
    setError("");
    setJobId("");
    setStatus("idle");
    setCopied(false);
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex-1 mt-16 pb-44 px-6 md:px-12 max-w-5xl mx-auto w-full flex flex-col pt-8 lg:pt-16 relative">
      
      {/* Welcome Hero (idle state) */}
      {status === "idle" && !dialogue && !summary && !error && (
        <div className="py-16 text-center animate-fade-in-up">
          <div className="relative inline-block mb-6">
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse"></div>
            <div className="relative w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary/15 to-secondary/10 border border-primary/15 flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            </div>
          </div>
          <h2 className="text-4xl md:text-6xl font-headline leading-tight mb-4">
            <span className="gradient-text-subtle">Dialogue </span>
            <span className="gradient-text-emerald italic font-bold">Summarizer</span>
          </h2>
          <p className="text-on-surface-variant/70 max-w-lg mx-auto font-light leading-relaxed text-sm md:text-base">
            Paste any conversation below — customer support, meetings, interviews — and get an instant AI summary powered by fine-tuned Gemma 2B.
          </p>
        </div>
      )}

      {/* Message Thread */}
      <div className="space-y-8">
        
        {/* User Dialogue Bubble */}
        {(status !== "idle" || summary || error) && (
          <div className="flex justify-end items-start gap-3 animate-fade-in-up">
            <div className="max-w-[85%] glass-card p-6 rounded-2xl rounded-tr-sm border-secondary/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <p className="text-on-surface leading-relaxed font-light whitespace-pre-wrap text-sm">{dialogue}</p>
              <div className="mt-4 flex items-center justify-between gap-4">
                <span className="text-[10px] font-label uppercase tracking-widest text-secondary/50">Input Dialogue</span>
                <button onClick={handleClear} className="text-[10px] font-label uppercase text-on-surface-variant/40 hover:text-primary transition-colors duration-300" title="Clear">
                  <span className="material-symbols-outlined text-sm">refresh</span>
                </button>
              </div>
            </div>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-secondary/20 to-secondary/5 border border-secondary/20 flex items-center justify-center text-secondary font-bold text-xs flex-shrink-0">
               U
            </div>
          </div>
        )}

        {/* AI Response */}
        {(status === "streaming" || status === "done" || summary) && (
          <div className="flex justify-start items-start gap-3 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="relative flex-shrink-0">
              <div className={`absolute inset-0 bg-primary/30 blur-xl rounded-xl ${status === 'streaming' ? 'animate-pulse' : ''}`}></div>
              <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              </div>
            </div>
            <div className="max-w-[90%] glass-card p-8 rounded-2xl rounded-tl-sm shadow-[0_12px_48px_rgba(0,0,0,0.4)]">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="font-headline text-lg text-primary">
                    {style === "bullets" ? "Key Points" : style === "action_items" ? "Action Items" : style === "concise" ? "Quick Summary" : "Detailed Summary"}
                  </h3>
                  {status === "streaming" && (
                    <div className="flex gap-1 ml-2">
                      <div className="w-1 h-1 rounded-full bg-primary typing-dot"></div>
                      <div className="w-1 h-1 rounded-full bg-primary typing-dot"></div>
                      <div className="w-1 h-1 rounded-full bg-primary typing-dot"></div>
                    </div>
                  )}
                </div>
                <p className="text-on-surface-variant leading-relaxed" ref={summaryRef}>
                  {summary}
                  {status === "streaming" && (
                    <span className="inline-block w-0.5 h-4 ml-0.5 bg-primary animate-pulse align-middle rounded-full"></span>
                  )}
                </p>
              </div>
              
              {status === "done" && (
                <div className="mt-6 pt-4 border-t border-outline-variant/10 flex items-center justify-between">
                  <div className="flex gap-2">
                    <button 
                      onClick={copyToClipboard} 
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all duration-300 ${
                        copied 
                          ? 'bg-primary/15 text-primary' 
                          : 'text-on-surface-variant hover:text-primary hover:bg-primary/5'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">{copied ? 'check' : 'content_copy'}</span>
                      <span className="font-label uppercase tracking-wider text-[10px]">{copied ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                  <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/30">Gemma 2B · {style}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex justify-start items-center gap-3 animate-scale-in">
             <div className="w-8 h-8 flex-shrink-0"></div>
             <div className="bg-error-container/10 border border-error/20 text-error p-4 rounded-xl text-sm max-w-[80%] flex items-center gap-3">
               <span className="material-symbols-outlined text-lg">error</span>
               {error}
             </div>
          </div>
        )}

        {/* Thinking Indicator */}
        {status === "loading" && (
          <div className="flex justify-start items-center gap-3 ml-11 animate-fade-in">
            <div className="flex gap-1.5 px-5 py-3 rounded-2xl glass-card">
              <div className="w-2 h-2 rounded-full bg-primary typing-dot"></div>
              <div className="w-2 h-2 rounded-full bg-secondary typing-dot"></div>
              <div className="w-2 h-2 rounded-full bg-primary typing-dot"></div>
            </div>
            <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/50 italic">Analyzing dialogue...</span>
          </div>
        )}
      </div>

      {/* Sticky Input Area */}
      <div className="fixed bottom-0 right-0 w-full lg:w-[calc(100%-18rem)] p-4 md:p-6 z-40 bg-gradient-to-t from-[#05080a] via-[#05080a]/90 to-transparent pt-12">
        <div className="max-w-4xl mx-auto relative group">
          {/* Ambient glow behind input */}
          <div className={`absolute -inset-2 rounded-2xl blur-2xl transition-opacity duration-500 ${
            status === "streaming" || status === "loading" 
              ? "bg-gradient-to-r from-primary/20 via-secondary/10 to-primary/20 opacity-60" 
              : "bg-gradient-to-r from-primary/10 via-transparent to-primary/10 opacity-0 group-hover:opacity-30"
          }`}></div>
          
          <div className={`relative glass-card rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] p-2 flex flex-col transition-all duration-300 ${
            status === "streaming" || status === "loading" ? "border-primary/30" : ""
          }`}>
            
            {/* Style Selector Row */}
            <div className="flex items-center gap-1.5 px-3 pt-2 pb-1 border-b border-outline-variant/8 mb-1 overflow-x-auto">
              <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/40 mr-1 flex-shrink-0">Style:</span>
              {STYLES.map(s => (
                <button
                  key={s.value}
                  onClick={() => setStyle(s.value)}
                  disabled={status === "loading" || status === "streaming"}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-label uppercase tracking-wider transition-all duration-300 flex-shrink-0 ${
                    style === s.value
                      ? "bg-primary/12 text-primary border border-primary/20 shadow-[0_0_12px_rgba(78,222,163,0.1)]"
                      : "text-on-surface-variant/50 hover:text-on-surface-variant hover:bg-surface-container/50 border border-transparent"
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">{s.icon}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-end gap-3">
              <textarea 
                 value={dialogue}
                 onChange={(e) => setDialogue(e.target.value)}
                 disabled={status === "loading" || status === "streaming"}
                 className="flex-1 overflow-y-auto bg-transparent border-none focus:ring-0 text-on-surface py-3 px-4 resize-none placeholder:text-on-surface-variant/30 placeholder:italic font-light focus:outline-none min-h-[50px] max-h-[200px]" 
                 placeholder="Paste your conversation here..." 
                 rows={dialogue.split('\n').length > 1 ? Math.min(dialogue.split('\n').length, 8) : 1}
              ></textarea>
              
              <div className="flex items-center gap-1.5 mb-1.5 pr-1">
                {(status === "loading" || status === "streaming") ? (
                  <button onClick={handleStop} className="p-3 bg-error/90 text-on-error rounded-xl hover:bg-error hover:shadow-[0_0_20px_rgba(255,180,171,0.3)] transition-all duration-300 active:scale-95 flex items-center justify-center">
                    <span className="material-symbols-outlined">stop</span>
                  </button>
                ) : (
                  <button onClick={handleSubmit} disabled={!dialogue.trim()} className={`p-3 rounded-xl transition-all duration-300 flex items-center justify-center ${
                    dialogue.trim() 
                      ? "bg-primary text-on-primary shadow-[0_0_20px_rgba(78,222,163,0.2)] hover:shadow-[0_0_30px_rgba(78,222,163,0.4)] hover:scale-105 active:scale-95" 
                      : "bg-surface-variant/50 text-on-surface-variant/30 cursor-not-allowed"
                  }`}>
                    <span className="material-symbols-outlined">send</span>
                  </button>
                )}
              </div>
            </div>
          </div>
          
          {/* Status Bar */}
          <div className="mt-3 flex justify-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-[10px] font-label uppercase text-on-surface-variant/50">
              <span className={`w-1.5 h-1.5 rounded-full transition-colors ${
                status === "streaming" || status === "loading" ? "bg-primary animate-pulse" 
                : status === "done" ? "bg-primary" 
                : status === "error" ? "bg-error" 
                : "bg-outline-variant/50"
              }`}></span>
              {status === "idle" ? "Ready" : status.charAt(0).toUpperCase() + status.slice(1)}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-[10px] font-label uppercase text-on-surface-variant/50">
              <span className="material-symbols-outlined text-[12px]">notes</span>
              {wordCount} words
            </div>
            {jobId && (
               <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-[10px] font-label uppercase text-on-surface-variant/50">
                 <span className="material-symbols-outlined text-[12px]">tag</span>
                 {jobId.slice(0,8)}
               </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Background Atmospheric Blobs */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-secondary/3 rounded-full blur-[150px] pointer-events-none z-[-1]"></div>
      <div className="fixed top-1/4 right-0 w-[300px] h-[300px] bg-primary/3 rounded-full blur-[120px] pointer-events-none z-[-1]"></div>
    </div>
  );
}
