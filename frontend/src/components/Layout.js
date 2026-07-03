import React, { useContext } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const NAV_ITEMS = [
  { to: '/', icon: 'home', label: 'Home' },
  { to: '/chat', icon: 'chat', label: 'Chat' },
  { to: '/dashboard', icon: 'analytics', label: 'Analytics' },
  { to: '/benchmarks', icon: 'speed', label: 'Benchmarks' },
  { to: '/history', icon: 'history', label: 'History' },
  { to: '/settings', icon: 'settings', label: 'Settings' },
];

export default function Layout() {
  const { username, logout } = useContext(AppContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="bg-surface-dim text-on-surface font-body selection:bg-primary/30 min-h-screen flex flex-col">
      {/* Side Navigation */}
      <aside className="fixed left-0 top-0 h-full w-72 p-6 z-40 bg-[#05080a]/95 backdrop-blur-xl border-r border-primary/5 hidden lg:flex lg:flex-col">
        {/* Logo */}
        <div className="flex items-center space-x-3 mb-10">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-lg animate-pulse"></div>
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/10 flex items-center justify-center border border-primary/20">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            </div>
          </div>
          <div>
            <h1 className="text-xl font-headline gradient-text-emerald font-bold">NexusAI</h1>
            <p className="text-[10px] font-label uppercase tracking-[0.05em] text-on-surface-variant/50">Dialogue Summarizer</p>
          </div>
        </div>

        {/* New Chat Button */}
        <Link to="/chat" className="mb-8 w-full py-3 px-4 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-medium flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(78,222,163,0.3)] active:scale-[0.98] shadow-[0_0_20px_rgba(78,222,163,0.15)]">
          <span className="material-symbols-outlined text-sm">add</span>
          New Chat
        </Link>

        {/* Nav Links */}
        <nav className="flex-1 space-y-1">
          <p className="text-[10px] font-label uppercase tracking-[0.1em] text-on-surface-variant/40 px-4 mb-4">Navigation</p>
          {NAV_ITEMS.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                isActive(item.to)
                  ? 'bg-primary/10 text-primary font-semibold shadow-[inset_3px_0_0_#4edea3]'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50 hover:translate-x-1'
              }`}
            >
              <span className={`material-symbols-outlined transition-all duration-300 ${isActive(item.to) ? 'text-primary' : 'group-hover:scale-110'}`} style={isActive(item.to) ? { fontVariationSettings: "'FILL' 1" } : {}}>{item.icon}</span>
              <span className="text-sm">{item.label}</span>
              {isActive(item.to) && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>}
            </Link>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="mt-auto pt-6 border-t border-outline-variant/10 space-y-1">
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:text-tertiary hover:bg-tertiary/5 transition-all duration-300 text-sm cursor-pointer group w-full">
            <span className="material-symbols-outlined text-sm group-hover:rotate-12 transition-transform">logout</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Top Navigation */}
      <header className="fixed top-0 right-0 w-full lg:w-[calc(100%-18rem)] z-50 flex justify-between items-center px-8 h-16 bg-[#05080a]/80 backdrop-blur-2xl border-b border-primary/8 shadow-[0_20px_60px_rgba(5,8,10,0.5)]">
        <div className="flex items-center gap-6">
          <span className="text-2xl font-headline gradient-text-emerald font-bold tracking-tight lg:hidden">NexusAI</span>
          <div className="hidden lg:flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-card">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
              <span className="text-[10px] font-label uppercase tracking-widest text-primary">Gemma 2B</span>
            </div>
            <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/30">Fine-tuned on SAMSum</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-primary/10 transition-all duration-300 group">
            <span className="material-symbols-outlined text-on-surface-variant text-xl group-hover:text-primary transition-colors">notifications</span>
          </button>
          <div className="hidden md:flex flex-col items-end mr-1">
             <span className="text-sm font-semibold text-on-surface">{username}</span>
             <span className="text-[9px] font-label uppercase tracking-widest text-primary/70">Active</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm">
            {username ? username[0].toUpperCase() : 'U'}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="lg:ml-72 flex-1 relative flex flex-col">
        <Outlet />
      </div>

      {/* Bottom Navigation (Mobile Only) */}
      <nav className="lg:hidden fixed bottom-0 left-0 w-full h-16 bg-[#05080a]/90 backdrop-blur-2xl flex items-center justify-around px-4 z-50 border-t border-primary/8">
        {[
          { to: '/', icon: 'home', label: 'Home' },
          { to: '/chat', icon: 'chat', label: 'Chat' },
          { to: '/dashboard', icon: 'analytics', label: 'Data' },
          { to: '/history', icon: 'history', label: 'History' },
        ].map(item => (
          <Link key={item.to} to={item.to} className={`flex flex-col items-center gap-1 transition-all duration-300 ${isActive(item.to) ? 'text-primary' : 'text-on-surface-variant'}`}>
            <span className={`material-symbols-outlined text-xl ${isActive(item.to) ? '' : ''}`} style={isActive(item.to) ? { fontVariationSettings: "'FILL' 1" } : {}}>{item.icon}</span>
            <span className="text-[9px] font-label uppercase tracking-tighter">{item.label}</span>
            {isActive(item.to) && <div className="w-4 h-0.5 rounded-full bg-primary -mt-0.5"></div>}
          </Link>
        ))}
      </nav>
    </div>
  );
}
