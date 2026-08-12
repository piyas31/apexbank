'use client';

import React, { useState } from 'react';
import { 
  Landmark, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  CreditCard, 
  Coins, 
  Users, 
  Cpu,
  TrendingUp,
  Activity,
  ChevronDown,
  Terminal,
  Check,
  Lock,
  Server,
  RefreshCw,
  HelpCircle,
  Shield,
  Briefcase,
  Sparkles,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '@/lib/types';

interface LandingViewProps {
  user: User | null;
  setView: (view: string) => void;
  isRealDB: boolean;
}

export default function LandingView({ user, setView, isRealDB }: LandingViewProps) {
  // Local state for the interactive premium remittance widget
  const [testAmount, setTestAmount] = useState('15,000');
  const [testStatus, setTestStatus] = useState<'idle' | 'processing' | 'completed'>('idle');
  const [activeCardBlocked, setActiveCardBlocked] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Container variants for staggered entrance
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    }
  };

  const handleSimulateClearance = () => {
    setTestStatus('processing');
    setTimeout(() => {
      setTestStatus('completed');
    }, 1200);
  };

  const resetSimulation = () => {
    setTestStatus('idle');
  };

  // Frequently Asked Questions Data - Bank focused
  const faqs = [
    {
      question: "What is APEXBANK?",
      answer: "APEXBANK is an elite private wealth management and premier digital banking institution. We provide bespoke financial solutions to high-net-worth individuals, institutional clients, and businesses seeking premium wealth growth, high-yield deposits, and customized physical metal credit lines."
    },
    {
      question: "How secure is my financial portfolio at APEXBANK?",
      answer: "We employ Swiss-grade security protocols, multi-layer real-time ledger verification, and state-of-the-art encryption standards. All deposits are backed by Tier-1 liquid assets and robust treasury reserves to guarantee maximum security and uninterrupted liquidity."
    },
    {
      question: "Are the custom Visa® cards available internationally?",
      answer: "Absolutely. Our premium Visa Platinum and Physical Metal cards feature zero international transaction fees, global luxury lounge access, dedicated 24/7 concierge services, and high credit thresholds. You can issue virtual cards instantly or request a hand-polished physical metal card."
    },
    {
      question: "How can I access premium credit lines and loan desks?",
      answer: "Our private wealth clients can apply for customizable credit lines directly within the online banking portal. Simply configure your desired amount and repayment schedule, and our dedicated credit clearing desk will review your application for instant approval."
    }
  ];

  return (
    <div className="relative overflow-hidden bg-slate-950 text-white min-h-[calc(100vh-12rem)] font-sans">
      {/* Dynamic Ambient Glow Orbs */}
      <div className="absolute top-12 left-[10%] h-[500px] w-[500px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-24 right-[10%] h-[600px] w-[600px] rounded-full bg-teal-500/5 blur-[140px] pointer-events-none" />
      <div className="absolute top-[40%] left-[45%] h-96 w-96 rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none" />

      {/* Hero Section */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8 sm:py-32"
      >
        <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs text-emerald-400 font-mono tracking-wide">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Tier-1 Capital Certified • Global Wealth Management</span>
        </motion.div>

        <motion.h1 
          variants={itemVariants}
          className="mt-8 font-display text-5xl font-extrabold tracking-tight text-white sm:text-7xl lg:text-8xl"
        >
          APEX<span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent">BANK</span>
        </motion.h1>

        <motion.p 
          variants={itemVariants}
          className="mx-auto mt-8 max-w-3xl text-lg text-slate-400 sm:text-xl lg:text-2xl font-light leading-relaxed"
        >
          Redefining premium digital banking. Elevate your financial reach with absolute asset custody, high-yield investment term deposits, and elite physical metal Visa® credit lines.
        </motion.p>

        {/* Dynamic Call To Actions */}
        <motion.div 
          variants={itemVariants}
          className="mt-12 flex flex-col items-center justify-center gap-5 sm:flex-row"
        >
          {user ? (
            <div className="flex flex-col items-center gap-3">
              <p className="text-sm text-slate-400 font-mono">
                Welcome back, <span className="text-emerald-400 font-semibold">{user.name}</span>
              </p>
              <button
                onClick={() => setView('dashboard')}
                className="group flex items-center space-x-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-10 py-4 text-base font-bold text-slate-950 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-500/20 active:scale-95 cursor-pointer border-0"
              >
                <span>Access Digital Vault</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => setView('login')}
                className="group flex items-center space-x-2.5 rounded-xl bg-white px-9 py-4 text-base font-bold text-slate-950 transition-all hover:bg-slate-100 hover:scale-[1.02] active:scale-95 cursor-pointer border-0"
              >
                <span>Portal Sign In</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 text-slate-950" />
              </button>
              <button
                onClick={() => setView('register')}
                className="group flex items-center space-x-2.5 rounded-xl border border-white/10 bg-white/5 px-9 py-4 text-base font-semibold text-white transition-all hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] active:scale-95 cursor-pointer"
              >
                <span>Open Premium Account</span>
              </button>
            </>
          )}
        </motion.div>
      </motion.div>

      {/* Asset Custody & Security Banner */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-24">
        <div className="rounded-2xl border border-white/5 bg-gradient-to-b from-white/[0.02] to-transparent p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start space-x-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Shield className="h-6 w-6 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white flex items-center">
                  Sovereign Asset Protection Protocol
                  <span className="ml-2.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    Swiss-Grade Custody
                  </span>
                </h4>
                <p className="mt-1 text-sm text-slate-400 leading-relaxed max-w-2xl">
                  Your investments and capital are strictly isolated under premium multi-tier treasury vaults. Experience absolute financial confidentiality, immediate high-value liquidation, and automated wealth security.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-500">APEX SECURE • 256-bit AES Vault</span>
              <RefreshCw className="h-4 w-4 text-emerald-500 animate-spin" style={{ animationDuration: '4s' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Wealth Management Widget Showcase */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 mb-32">
        <div className="text-center mb-10">
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest">Active Portfolio Console</span>
          <h2 className="mt-2 text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
            Global Wealth Management Suite
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
            Experience the fluidity of our high-speed transaction routing and absolute credit control right from your interface.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Interactive Card 1: High-Value Remittance */}
          <div className="rounded-2xl border border-white/10 bg-[#0A0A0A]/80 backdrop-blur-sm p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Globe className="h-4 w-4 text-emerald-400" />
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">International Remittance Desk</span>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-1.5">Remittance Amount ($)</label>
                  <input 
                    type="text" 
                    value={testAmount}
                    onChange={(e) => setTestAmount(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-mono text-white text-lg focus:border-emerald-500/50 focus:outline-none"
                    placeholder="Enter amount..."
                  />
                </div>

                <div className="rounded-xl bg-white/[0.02] p-4 border border-white/5 font-mono text-xs text-slate-400 space-y-2">
                  <div className="flex justify-between">
                    <span>Sender Portfolio:</span>
                    <span className="text-emerald-400 font-semibold">Primary Wealth Vault</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Recipient Bank:</span>
                    <span className="text-teal-400 font-semibold">Institutional Custody - London</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Routing Protocol:</span>
                    {testStatus === 'idle' && <span className="text-amber-400">Ready to Settle</span>}
                    {testStatus === 'processing' && <span className="text-emerald-400 animate-pulse">Encrypting & Transmitting...</span>}
                    {testStatus === 'completed' && <span className="text-emerald-500 flex items-center"><Check className="h-3 w-3 mr-1" /> Settled (100% Cleared)</span>}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              {testStatus !== 'idle' ? (
                <button 
                  onClick={resetSimulation}
                  className="w-full py-3 rounded-xl border border-white/10 text-xs font-semibold hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Configure New Transfer
                </button>
              ) : (
                <button 
                  onClick={handleSimulateClearance}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs py-3 rounded-xl transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center space-x-1 cursor-pointer border-0"
                >
                  <span>Authorize Instant Settle</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Card 2: Visa Card Block */}
          <div className="rounded-2xl border border-white/10 bg-[#0A0A0A]/80 backdrop-blur-sm p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                <div className="flex items-center space-x-2">
                  <CreditCard className="h-4 w-4 text-emerald-400" />
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Premium Card Management</span>
                </div>
                <span className={`h-2 w-2 rounded-full ${activeCardBlocked ? 'bg-rose-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`} />
              </div>

              {/* Visa Card Design */}
              <div className={`relative overflow-hidden rounded-2xl p-5 border transition-all duration-500 ${activeCardBlocked ? 'bg-slate-900 border-rose-500/30' : 'bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 border-emerald-500/30'} h-44 flex flex-col justify-between`}>
                <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-emerald-400/5 blur-xl pointer-events-none" />
                
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] uppercase font-mono tracking-widest text-white/50">APEX PLATINUM</span>
                    <h5 className="text-sm font-semibold mt-1">Visa® Bespoke</h5>
                  </div>
                  <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${activeCardBlocked ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                    {activeCardBlocked ? 'LOCKED' : 'ACTIVE'}
                  </span>
                </div>

                <div>
                  <p className="font-mono text-sm tracking-widest text-white/80">4532  ••••  ••••  2440</p>
                  <div className="flex justify-between items-end mt-4">
                    <div>
                      <p className="text-[9px] text-white/40 uppercase font-mono">Card Holder</p>
                      <p className="text-xs font-mono tracking-wide text-white/90">PIYAS REZA</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-white/40 uppercase font-mono">Expiry</p>
                      <p className="text-xs font-mono text-white/90">08/30</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <button 
                onClick={() => setActiveCardBlocked(!activeCardBlocked)}
                className={`w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer border-0 ${activeCardBlocked ? 'bg-emerald-500 hover:bg-emerald-400 text-black' : 'bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400'}`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{activeCardBlocked ? 'Unlock Platinum Card' : 'Temporarily Lock Card'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Institutional Assets & Security Metrics */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 border-y border-white/5 bg-white/[0.01]">
        <div className="grid grid-cols-2 gap-y-10 text-center sm:grid-cols-4 sm:gap-x-6">
          <div className="flex flex-col items-center">
            <span className="text-4xl font-extrabold font-mono text-emerald-400 tracking-tight sm:text-5xl">$75B+</span>
            <span className="mt-2 text-xs uppercase tracking-widest text-slate-500 font-mono">Total Assets Under Management</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-4xl font-extrabold font-mono text-emerald-400 tracking-tight sm:text-5xl">99.99%</span>
            <span className="mt-2 text-xs uppercase tracking-widest text-slate-500 font-mono">Transaction Delivery Rate</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-4xl font-extrabold font-mono text-emerald-400 tracking-tight sm:text-5xl">&lt; 1.2s</span>
            <span className="mt-2 text-xs uppercase tracking-widest text-slate-500 font-mono">Instant Clearing Speeds</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-4xl font-extrabold font-mono text-teal-400 tracking-tight sm:text-5xl">AAA</span>
            <span className="mt-2 text-xs uppercase tracking-widest text-slate-500 font-mono">Liquidity Adequacy Grade</span>
          </div>
        </div>
      </div>

      {/* Premier Banking Offerings */}
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest">Premium Financial Services</span>
          <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Bespoke Sovereign Services
          </h2>
          <p className="mt-4 text-slate-400 text-base sm:text-lg font-light leading-relaxed">
            Elegantly designed tools structured for premium capital growth, seamless liquidity transfers, and tailored private credit lines.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {/* Service 1 */}
          <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#0F0F0F]/50 p-8 hover:border-emerald-500/20 transition-all hover:-translate-y-1 duration-300">
            <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-bl-full" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-6">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Bespoke Wealth Transfers</h3>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              Execute high-value transfers globally with zero frictional delay. Our advanced transaction processing updates balances instantly while ensuring comprehensive regulatory security.
            </p>
          </div>

          {/* Service 2 */}
          <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#0F0F0F]/50 p-8 hover:border-emerald-500/20 transition-all hover:-translate-y-1 duration-300">
            <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-bl-full" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-6">
              <CreditCard className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Elite Visa® Card Issuance</h3>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              Unlock extraordinary purchasing power. Design premium custom-branded virtual cards immediately or order a solid, hand-polished high-end physical metal Visa® card.
            </p>
          </div>

          {/* Service 3 */}
          <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#0F0F0F]/50 p-8 hover:border-emerald-500/20 transition-all hover:-translate-y-1 duration-300">
            <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-bl-full" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-6">
              <Coins className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">High-Yield Deposits & DPS</h3>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              Accelerate your capital. Create highly customized monthly savings structures and term deposits (DPS) yielding up to 7.50% annual percentage return, automatically compounded.
            </p>
          </div>

          {/* Service 4 */}
          <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#0F0F0F]/50 p-8 hover:border-emerald-500/20 transition-all hover:-translate-y-1 duration-300">
            <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-teal-500/5 to-transparent rounded-bl-full" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 mb-6">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Asset-Backed Private Loans</h3>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              Gain access to immediate institutional-grade credit. Secure flexible multi-year loans with competitive structures tailored specifically to your financial objectives.
            </p>
          </div>

          {/* Service 5 */}
          <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#0F0F0F]/50 p-8 hover:border-emerald-500/20 transition-all hover:-translate-y-1 duration-300">
            <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-teal-500/5 to-transparent rounded-bl-full" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 mb-6">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Automated Digital Vault Escrow</h3>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              Consolidate your bills and recurring expenditures. Set up secure automated escrow payments directly to international utility providers and telecommunication networks.
            </p>
          </div>

          {/* Service 6 */}
          <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#0F0F0F]/50 p-8 hover:border-emerald-500/20 transition-all hover:-translate-y-1 duration-300">
            <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-teal-500/5 to-transparent rounded-bl-full" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 mb-6">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Discreet Financial Custody</h3>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              Your security and privacy are paramount. We deploy state-of-the-art encryption algorithms and biometric checks to ensure only authorized delegates can ever access your statements.
            </p>
          </div>
        </div>
      </div>

      {/* Private Client Advisory Presentation */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/5 bg-gradient-to-r from-slate-950 via-[#0A0A0A] to-slate-950 p-8 sm:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-1/4 h-56 w-56 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest">Private Advisory</span>
              <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
                Bespoke Portfolio Integration
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                APEXBANK delivers seamless private banking capabilities that match the sophisticated demands of modern wealth accumulators and family offices.
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-center space-x-3 text-slate-300">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-emerald-500/10 text-emerald-400">
                    <Check className="h-3 w-3" />
                  </div>
                  <span className="text-xs">Tailored Investment Portfolios & DPS Milestones</span>
                </div>
                <div className="flex items-center space-x-3 text-slate-300">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-emerald-500/10 text-emerald-400">
                    <Check className="h-3 w-3" />
                  </div>
                  <span className="text-xs">Advanced Credit Allocation with Instant Verification</span>
                </div>
                <div className="flex items-center space-x-3 text-slate-300">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-emerald-500/10 text-emerald-400">
                    <Check className="h-3 w-3" />
                  </div>
                  <span className="text-xs">Discreet High-Limit Card Configurations</span>
                </div>
                <div className="flex items-center space-x-3 text-slate-300">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-emerald-500/10 text-emerald-400">
                    <Check className="h-3 w-3" />
                  </div>
                  <span className="text-xs">24/7 Priority Administrative Clearance Processing</span>
                </div>
              </div>
            </div>

            {/* Integration Pillars */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs text-slate-400">
              <div className="p-5 rounded-2xl bg-white/[0.01] border border-white/5 space-y-2.5">
                <span className="text-emerald-500">01 / ELITE ACCESS</span>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Stunning high-contrast responsive interface, custom metallic Visa dashboards, and fluid animations.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.01] border border-white/5 space-y-2.5">
                <span className="text-emerald-500">02 / INTEGRITY ENGINE</span>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Real-time transaction authorization queues, multi-account ledger routing, and protected data protection.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.01] border border-white/5 space-y-2.5">
                <span className="text-emerald-500">03 / GLOBAL COVERAGE</span>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Enjoy absolute global settlement power, zero international friction, and premium escrow coordination.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Frequently Asked Questions Section (Faq) */}
      <div className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <HelpCircle className="mx-auto h-8 w-8 text-emerald-400 mb-3" />
          <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base">
            Everything you need to know about our elite private digital banking services.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx}
              className="rounded-xl border border-white/10 bg-white/[0.01] overflow-hidden"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between p-5 text-left font-semibold text-white hover:bg-white/5 transition-all cursor-pointer"
              >
                <span>{faq.question}</span>
                <ChevronDown className={`h-4 w-4 text-emerald-400 transition-transform duration-300 ${activeFaq === idx ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence initial={false}>
                {activeFaq === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="p-5 pt-0 text-xs sm:text-sm text-slate-400 border-t border-white/5 leading-relaxed bg-black/20">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Section */}
      <footer className="border-t border-white/5 bg-slate-950/80 py-12 text-center text-slate-500 text-xs font-mono relative z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex justify-center space-x-2 items-center text-white/40 mb-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-sm rotate-45" />
            <span className="font-bold tracking-tight text-white">APEX<span className="text-emerald-500">BANK</span></span>
          </div>
          <p>© 2026 APEXBANK Labs. Registered Premium Wealth Custodian.</p>
          <p className="text-[10px] text-white/20 leading-relaxed max-w-3xl mx-auto">
            This platform operates under premium private financial presentation standards. Assets under custody are subject to verified credit clearances and elite risk protocols. All trademarks and services are managed securely.
          </p>
        </div>
      </footer>

    </div>
  );
}
