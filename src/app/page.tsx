'use client';

import { useState, useEffect } from 'react';
import { BaseMap } from '@/components/Map/BaseMap';
import { MapProvider } from '@/components/Map/MapProvider';
import { AuthModal } from '@/components/Auth/AuthModal';

export default function Home() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };
    
    checkAuth();
    window.addEventListener('auth-change', checkAuth);
    return () => window.removeEventListener('auth-change', checkAuth);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8 font-sans selection:bg-cyan-500/30">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent drop-shadow-sm">
            Map Services
          </h1>
          <nav className="space-x-4">
            {isAuthenticated ? (
              <button onClick={handleLogout} className="px-5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all font-medium backdrop-blur-md text-sm ring-1 ring-red-500/20 shadow-lg">
                Logout
              </button>
            ) : (
              <>
                <button 
                  onClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }} 
                  className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-all font-medium backdrop-blur-md text-sm ring-1 ring-white/10 shadow-lg">
                  Sign In
                </button>
                <button 
                  onClick={() => { setAuthMode('register'); setIsAuthModalOpen(true); }} 
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-900 transition-all font-bold shadow-[0_0_20px_rgba(6,182,212,0.4)] text-sm">
                  Register
                </button>
              </>
            )}
          </nav>
        </header>

        <section className="relative">
          {/* Decorative background glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-transparent blur-3xl -z-10" />
          
          <MapProvider>
            <BaseMap />
          </MapProvider>
        </section>
      </div>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        initialMode={authMode} 
      />
    </main>
  );
}
