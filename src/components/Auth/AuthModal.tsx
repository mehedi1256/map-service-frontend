'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode: 'login' | 'register';
}

export function AuthModal({ isOpen, onClose, initialMode }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  
  // Sync mode if initialMode changes
  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, { email, password });
        localStorage.setItem('token', res.data.access_token);
        alert('Logged in successfully!');
        onClose();
        // Trigger a reload to update UI state if needed
        window.dispatchEvent(new Event('auth-change'));
      } else {
        await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, { name, email, password });
        alert('Registered successfully! You can now log in.');
        setMode('login');
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Authentication failed';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md">
      <div className="bg-slate-900 border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white text-xl">✕</button>
        <h2 className="text-3xl font-extrabold mb-6 text-white tracking-tight">{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
        
        {error && <div className="bg-red-500/10 text-red-400 p-3 rounded-lg mb-6 text-sm border border-red-500/20 font-medium">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1">Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none transition" placeholder="John Doe" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1">Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none transition" placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none transition" placeholder="••••••••" />
          </div>
          <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold py-3 mt-2 rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)]">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
        
        <div className="mt-6 text-center text-sm text-white/50">
          {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
          <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors">
            {mode === 'login' ? 'Register here' : 'Sign in here'}
          </button>
        </div>
      </div>
    </div>
  );
}
