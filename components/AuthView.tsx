'use client';

import React, { useState } from 'react';
import { Landmark, Eye, EyeOff, UserPlus, LogIn, ArrowRight, Wallet, Check } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthViewProps {
  onAuthSuccess: (user: any) => void;
  isRealDB: boolean;
  initialTab?: 'login' | 'register';
  key?: string;
}

export default function AuthView({ onAuthSuccess, isRealDB, initialTab = 'login' }: AuthViewProps) {
  const [isLogin, setIsLogin] = useState(initialTab === 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [registrationSuccess, setRegistrationSuccess] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin 
        ? { email, password } 
        : { name, email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      if (!isLogin) {
        // Show success registration screen first with their new unique account number!
        setRegistrationSuccess(data.user);
      } else {
        onAuthSuccess(data.user);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  const handleUseAdminDemo = () => {
    setEmail('admin@apexbank.com');
    setPassword('admin');
    setIsLogin(true);
  };

  const handleUseUserDemo = () => {
    setEmail('piyasreza244@gmail.com');
    setPassword('piyas');
    setIsLogin(true);
  };

  if (registrationSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(16,185,129,0.04),transparent_50%)]" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-emerald-500/30 bg-[#111111] p-8 text-center shadow-2xl"
        >
          {/* Success Ring */}
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-6">
            <Check className="h-8 w-8 stroke-[2.5]" />
          </div>

          <h2 className="font-display text-2xl font-bold tracking-tight text-white mb-2">
            Account Created Successfully!
          </h2>
          <p className="text-sm text-slate-400 mb-6">
            Welcome to Apex Bank. Your high-integrity sandbox ledger account is now active.
          </p>

          {/* Account Details Box */}
          <div className="rounded-2xl bg-black/40 border border-white/5 p-5 text-left mb-8 space-y-3.5">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Account Holder</p>
              <p className="text-sm font-semibold text-white mt-0.5">{registrationSuccess.name}</p>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Unique Account Number</p>
              <p className="font-mono text-lg font-bold text-emerald-400 mt-0.5 tracking-wider">
                {registrationSuccess.accountNo}
              </p>
            </div>
            <div className="flex justify-between items-center border-t border-white/5 pt-3">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Opening Balance</p>
                <p className="text-sm font-mono font-semibold text-white mt-0.5">
                  ${registrationSuccess.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase text-emerald-400">
                CREDITED
              </span>
            </div>
          </div>

          <button
            onClick={() => onAuthSuccess(registrationSuccess)}
            className="group flex w-full items-center justify-center space-x-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-black hover:bg-emerald-400 transition-all hover:shadow-lg hover:shadow-emerald-500/10 active:scale-[0.98]"
          >
            <span>Enter Dashboard</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12 font-sans relative overflow-hidden">
      {/* Visual background flourishes */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(16,185,129,0.03),transparent_40%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(20,184,166,0.02),transparent_45%)]" />

      <div className="relative w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black shadow-lg shadow-emerald-500/15 mb-4">
            <Landmark className="h-6 w-6 stroke-[2]" />
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white uppercase">
            Apex<span className="text-emerald-400">Bank</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400 uppercase tracking-widest font-mono">
            Institutional Clearing Sandbox
          </p>
        </div>

        {/* Main Card */}
        <motion.div 
          layout
          className="overflow-hidden rounded-3xl border border-white/5 bg-[#111111] p-8 shadow-2xl relative"
        >
          {/* Tab Selector */}
          <div className="mb-6 flex rounded-xl bg-black/40 p-1 border border-white/5">
            <button
              onClick={() => { setIsLogin(true); setError(''); }}
              className={`flex-1 py-2 text-center text-xs font-semibold rounded-lg transition-all ${
                isLogin 
                  ? 'bg-white/5 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`flex-1 py-2 text-center text-xs font-semibold rounded-lg transition-all ${
                !isLogin 
                  ? 'bg-white/5 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Open Account
            </button>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300"
            >
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tarek Zia"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none placeholder:text-white/20 focus:border-emerald-500/40"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Email Address</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none placeholder:text-white/20 focus:border-emerald-500/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 pl-4 pr-10 py-2.5 text-sm text-white outline-none placeholder:text-white/20 focus:border-emerald-500/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative mt-6 flex w-full items-center justify-center space-x-1.5 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-black hover:bg-emerald-400 disabled:bg-emerald-500/50 transition-colors cursor-pointer"
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
              ) : (
                <>
                  <span>{isLogin ? 'Sign In Securely' : 'Generate Account'}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Panel */}
         
        </motion.div>
      </div>
    </div>
  );
}
