import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext, API } from '../context/AppContext';

export default function Login() {
  const { login } = useContext(AppContext);
  const navigate = useNavigate();
  
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    if (e) e.preventDefault();
    if (!username.trim() || !password.trim()) {
      return setError("Username and password are required.");
    }
    
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        const res = await fetch(`${API}/register`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Registration failed.");
        setMode("login");
        setError("Account created! Please sign in.");
        setPassword("");
      } else {
        const res = await fetch(`${API}/login`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Access denied.");
        login(data.token, username);
        navigate('/chat');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-6 bg-[#05080a] text-[#e0e3e6] selection:bg-primary/30 selection:text-primary overflow-hidden dot-grid">
      
      {/* Background Atmospheric Layer */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] emerald-pulse blur-[120px] rounded-full animate-float"></div>
        <div className="absolute top-[40%] -right-[15%] w-[50%] h-[70%] amethyst-pulse blur-[100px] rounded-full opacity-60" style={{ animationDelay: '2s' }}></div>
        <div className="absolute -bottom-[10%] left-[20%] w-[40%] h-[40%] opacity-40 blur-[80px] rounded-full bg-primary/10 animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Horizontal Light Beam */}
      <div className="fixed top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent pointer-events-none z-0"></div>
      
      {/* Brand Header */}
      <header className="mb-12 text-center z-10 animate-fade-in-up">
        <div className="relative inline-block mb-4">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse"></div>
          <div className="relative w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/10 border border-primary/20 flex items-center justify-center backdrop-blur-xl">
            <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
          </div>
        </div>
        <h1 className="font-headline text-4xl font-bold tracking-tight gradient-text-emerald">NexusAI</h1>
        <p className="font-label text-xs uppercase tracking-[0.2em] text-on-surface-variant mt-2 opacity-60">Dialogue Summarizer</p>
      </header>

      {/* Authentication Card */}
      <div className="w-full max-w-md glass-card rounded-2xl p-8 shadow-[0_40px_100px_rgba(0,0,0,0.8)] z-10 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
        <div className="mb-8">
          <h2 className="font-headline text-3xl text-on-surface mb-2">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-on-surface-variant text-sm font-light">
            {mode === 'login' ? 'Sign in to continue summarizing dialogues.' : 'Register to start using the summarizer.'}
          </p>
        </div>

        <div className="flex gap-2 mb-8 bg-surface-container/50 p-1 rounded-xl border border-outline-variant/10">
          <button 
            type="button"
            onClick={() => { setMode('login'); setError(''); }} 
            className={`flex-1 py-2.5 text-[10px] font-label uppercase tracking-widest rounded-lg transition-all duration-300 ${mode === 'login' ? 'bg-primary/20 text-primary shadow-sm shadow-primary/10' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            Sign In
          </button>
          <button 
            type="button"
            onClick={() => { setMode('register'); setError(''); }} 
            className={`flex-1 py-2.5 text-[10px] font-label uppercase tracking-widest rounded-lg transition-all duration-300 ${mode === 'register' ? 'bg-primary/20 text-primary shadow-sm shadow-primary/10' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className={`mb-6 p-4 rounded-xl text-xs font-label uppercase tracking-widest animate-scale-in ${error.includes('created') ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-error-container/20 text-error border border-error/20'}`}>
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant ml-1">Username</label>
            <div className="relative group flex items-center bg-surface-container-lowest rounded-xl border border-transparent focus-within:border-primary/30 focus-within:shadow-[0_0_20px_rgba(78,222,163,0.1)] transition-all duration-300">
              <div className="pl-4 flex items-center pointer-events-none text-on-surface-variant group-focus-within:text-primary transition-colors duration-300">
                <span className="material-symbols-outlined text-xl">person</span>
              </div>
              <input 
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-transparent py-4 pl-3 pr-4 text-on-surface placeholder:text-on-surface-variant/30 focus:ring-0 focus:outline-none transition-all duration-300" 
                placeholder="your_username" 
                type="text" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Password</label>
            </div>
            <div className="relative group flex items-center bg-surface-container-lowest rounded-xl border border-transparent focus-within:border-primary/30 focus-within:shadow-[0_0_20px_rgba(78,222,163,0.1)] transition-all duration-300">
              <div className="pl-4 flex items-center pointer-events-none text-on-surface-variant group-focus-within:text-primary transition-colors duration-300">
                <span className="material-symbols-outlined text-xl">lock</span>
              </div>
              <input 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-transparent py-4 pl-3 pr-12 text-on-surface placeholder:text-on-surface-variant/30 focus:ring-0 focus:outline-none transition-all duration-300" 
                placeholder="••••••••" 
                type="password" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 rounded-full font-label text-xs uppercase font-bold tracking-widest text-on-primary bg-gradient-to-r from-primary to-primary-container shadow-[0_0_30px_rgba(78,222,163,0.25)] hover:shadow-[0_0_50px_rgba(78,222,163,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-on-primary typing-dot"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-on-primary typing-dot"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-on-primary typing-dot"></div>
                </div>
                <span>Processing</span>
              </div>
            ) : (
              <>
                {mode === 'login' ? 'Sign In' : 'Create Account'}
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Footer Meta */}
      <footer className="mt-12 flex gap-8 z-10 animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant/30">Gemma 2B · LoRA · SAMSum</span>
      </footer>
    </div>
  );
}
