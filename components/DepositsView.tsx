'use client';

import React, { useState } from 'react';
import { PiggyBank, Sparkles, PlusCircle, ArrowRight, CheckCircle, AlertCircle, TrendingUp, Calendar, ChevronRight } from 'lucide-react';
import { User, Deposit } from '@/lib/types';

interface DepositsViewProps {
  user: User;
  deposits: Deposit[];
  onCreateDeposit: (type: 'fixed' | 'savings_goal', amount: number, termMonths: number, targetAmount?: number) => Promise<{ success: boolean; error?: string }>;
  onWithdrawDeposit: (depositId: string) => Promise<{ success: boolean; payout?: number; interestEarned?: number; error?: string }>;
}

export default function DepositsView({ user, deposits, onCreateDeposit, onWithdrawDeposit }: DepositsViewProps) {
  const [type, setType] = useState<'fixed' | 'savings_goal'>('fixed');
  const [amount, setAmount] = useState('');
  const [termMonths, setTermMonths] = useState('12');
  const [targetAmount, setTargetAmount] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const calculateAccruedInterest = (dep: Deposit) => {
    const start = new Date(dep.startDate).getTime();
    const end = new Date(dep.endDate).getTime();
    const now = Math.min(end, new Date().getTime());

    const elapsedRatio = (now - start) / (end - start);
    const totalPossibleInterest = dep.amount * (dep.interestRate / 100) * (dep.termMonths / 12);
    const earnedInterest = totalPossibleInterest * Math.max(0, elapsedRatio);
    return parseFloat(earnedInterest.toFixed(2));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const numAmount = parseFloat(amount);
    const months = parseInt(termMonths);
    const numTarget = parseFloat(targetAmount);

    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Please enter a valid deposit amount.');
      return;
    }

    if (numAmount > user.balance) {
      setErrorMsg('Insufficient regular checking balance to open deposit.');
      return;
    }

    if (type === 'savings_goal' && (isNaN(numTarget) || numTarget <= numAmount)) {
      setErrorMsg('Target savings goal amount must be greater than your initial allocation.');
      return;
    }

    setLoading(true);
    try {
      const res = await onCreateDeposit(type, numAmount, months, type === 'savings_goal' ? numTarget : undefined);
      if (res.success) {
        setSuccessMsg(`Deposit created successfully! $${numAmount.toLocaleString()} has been locked.`);
        setAmount('');
        setTargetAmount('');
      } else {
        setErrorMsg(res.error || 'Failed to open savings certificate.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error while contacting clearing house.');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (id: string) => {
    if (!window.confirm('Are you sure you want to withdraw this deposit early? Early withdrawals will receive accrued interest up to today, but close the contract.')) {
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');
    
    try {
      const res = await onWithdrawDeposit(id);
      if (res.success) {
        setSuccessMsg(`Deposit liquidated! Payout of $${res.payout?.toLocaleString()} has been added back to your checking balance. (Earned interest: $${res.interestEarned?.toFixed(2)})`);
      } else {
        setErrorMsg(res.error || 'Failed to liquidate deposit.');
      }
    } catch (err: any) {
      setErrorMsg('Could not liquidate deposit.');
    }
  };

  // Estimations for display
  const currentRate = type === 'fixed' ? 7.5 : 4.5;
  const estimatedInterest = parseFloat(amount) ? (parseFloat(amount) * (currentRate / 100) * (parseInt(termMonths) / 12)) : 0;
  const estimatedMaturity = parseFloat(amount) ? (parseFloat(amount) + estimatedInterest) : 0;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      
      {/* Grid: Create Savings & Payout Calculator */}
      <div className="grid gap-6 md:grid-cols-3">
        
        {/* Left 2 Cols: Form */}
        <div className="md:col-span-2 rounded-3xl border border-white/5 bg-[#111111] p-6 md:p-8 shadow-2xl">
          <div className="border-b border-white/5 pb-4 mb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
              <PiggyBank className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-lg font-semibold text-white">Open High-Yield Savings Certificate</h2>
            <p className="text-xs text-white/40 mt-1">Deduct regular balances to build high-interest assets.</p>
          </div>

          {errorMsg && (
            <div className="mb-5 flex items-center space-x-2.5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-300">
              <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 flex items-center space-x-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-xs font-medium text-emerald-300">
              <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Toggle Type */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-black/40 border border-white/10 rounded-xl mb-5">
            <button
              type="button"
              onClick={() => { setType('fixed'); setTermMonths('12'); }}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                type === 'fixed' 
                  ? 'bg-white/5 text-emerald-500 border border-white/10' 
                  : 'text-white/40 hover:text-white'
              }`}
            >
              Fixed Deposit (FD)
            </button>
            <button
              type="button"
              onClick={() => { setType('savings_goal'); setTermMonths('6'); }}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                type === 'savings_goal' 
                  ? 'bg-white/5 text-emerald-500 border border-white/10' 
                  : 'text-white/40 hover:text-white'
              }`}
            >
              Savings Target Goal
            </button>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Amount */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-white/70">Initial Deposit Amount ($)</label>
                <div className="relative">
                  <span className="absolute top-2.5 left-3.5 font-mono text-xs text-white/30">$</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-8 pr-4 font-mono text-xs text-white outline-none focus:border-emerald-500/40"
                  />
                </div>
              </div>

              {/* Term selection / Target Amount */}
              {type === 'fixed' ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Locking Duration</label>
                  <select
                    value={termMonths}
                    onChange={(e) => setTermMonths(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 px-3 text-xs text-white outline-none focus:border-emerald-500/40"
                  >
                    <option value="6">6 Months (7.0% APY)</option>
                    <option value="12">12 Months (7.5% APY)</option>
                    <option value="24">24 Months (8.0% APY)</option>
                  </select>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Maturity Target ($)</label>
                  <div className="relative">
                    <span className="absolute top-2.5 left-3.5 font-mono text-xs text-white/30">$</span>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 10000"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-8 pr-4 font-mono text-xs text-white outline-none focus:border-emerald-500/40"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !amount}
              className="flex w-full items-center justify-center space-x-1.5 rounded-2xl bg-emerald-500 py-3 text-xs font-semibold text-black transition-all hover:opacity-90 active:scale-98 disabled:opacity-50 disabled:scale-100"
            >
              <span>Initialize Savings Certificate</span>
              <ArrowRight className="h-4 w-4" />
            </button>

          </form>
        </div>

        {/* Right Col: live dynamic estimator */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden">
          {/* subtle ambient filter */}
          <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/5 blur-[50px] rounded-full pointer-events-none"></div>

          <div className="relative z-10">
            <span className="flex items-center space-x-1 text-[10px] font-mono font-bold text-emerald-500 uppercase tracking-widest">
              <Sparkles className="h-3 w-3" />
              <span>Investment Estimator</span>
            </span>
            <h3 className="text-sm font-semibold text-white mt-1.5 border-b border-white/5 pb-3">Projection Dashboard</h3>
            
            <div className="space-y-4 mt-4">
              <div>
                <p className="text-[10px] text-white/40 uppercase tracking-wider">Interest rate profile</p>
                <p className="text-lg font-bold text-white">{currentRate.toFixed(1)}% APY</p>
              </div>

              <div>
                <p className="text-[10px] text-white/40 uppercase tracking-wider">Estimated total interest earnings</p>
                <p className="text-lg font-bold text-emerald-500">+${estimatedInterest.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>

              <div>
                <p className="text-[10px] text-white/40 uppercase tracking-wider">Expected payout at maturity</p>
                <p className="text-xl font-bold text-white font-mono">${estimatedMaturity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 bg-black/40 p-3 rounded-xl text-[9px] text-white/30 border border-white/5 mt-4">
            <p><strong>Compound Rule:</strong> Payout represents standard bank rates compiled under continuous daily accrual clearance. Direct withdraw incurs no premature penalization.</p>
          </div>
        </div>

      </div>

      {/* Active Certificates List */}
      <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-2xl">
        <h3 className="text-sm font-bold text-white border-b border-white/5 pb-3.5 mb-4">Your Active Certificates ({deposits.length})</h3>

        {deposits.length === 0 ? (
          <div className="py-12 text-center text-white/30">
            <p className="text-xs">No active FDs or Savings Goals in your ledger.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {deposits.map((dep) => {
              const isFixed = dep.type === 'fixed';
              const accrued = calculateAccruedInterest(dep);
              const totalVal = dep.amount + accrued;

              return (
                <div 
                  key={dep.id} 
                  className={`rounded-2xl border border-white/10 p-5 flex flex-col justify-between transition-all hover:border-emerald-500/30 ${
                    dep.status === 'withdrawn' 
                      ? 'bg-black/30 opacity-50' 
                      : 'bg-[#0D0D0D]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-mono tracking-wide uppercase font-bold ${
                        isFixed 
                          ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                          : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                      }`}>
                        {isFixed ? `${dep.termMonths}-mo Fixed Term` : 'Savings Target'}
                      </span>
                      <span className={`text-[10px] font-semibold ${
                        dep.status === 'active' ? 'text-emerald-500' : 'text-white/40'
                      }`}>
                        {dep.status === 'active' ? 'Active Accrual' : 'Withdrawn'}
                      </span>
                    </div>

                    <p className="text-[10px] text-white/40 uppercase tracking-widest">Certificate Capital</p>
                    <p className="text-lg font-bold text-white font-mono">${dep.amount.toLocaleString()}</p>

                    <div className="grid grid-cols-2 gap-2 border-t border-white/5 pt-3.5 my-3.5 text-[10px]">
                      <div>
                        <span className="text-white/40 block">Rate (APY)</span>
                        <span className="font-semibold text-white/80">{dep.interestRate}%</span>
                      </div>
                      <div>
                        <span className="text-white/40 block">Interest earned</span>
                        <span className="font-semibold text-emerald-500 font-mono">+${accrued.toFixed(2)}</span>
                      </div>
                    </div>

                    {!isFixed && dep.targetAmount && (
                      <div className="space-y-1.5 mb-3">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-white/40">Progress to ${dep.targetAmount.toLocaleString()}</span>
                          <span className="font-mono text-purple-400 font-semibold">{Math.min(100, Math.round((totalVal / dep.targetAmount) * 100))}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-black border border-white/5 overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-purple-500 to-indigo-500" 
                            style={{ width: `${Math.min(100, (totalVal / dep.targetAmount) * 100)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {dep.status === 'active' ? (
                    <button
                      type="button"
                      onClick={() => handleWithdraw(dep.id)}
                      className="mt-3.5 w-full rounded-xl bg-white/5 hover:bg-white/10 py-2 border border-white/10 text-[10px] font-semibold text-white transition-all"
                    >
                      Liquidate & Payout (${totalVal.toLocaleString('en-US', { maximumFractionDigits: 2 })})
                    </button>
                  ) : (
                    <div className="mt-3.5 w-full bg-black/40 p-2 rounded-xl border border-white/5 text-center text-[10px] font-mono text-white/30">
                      Closed and Disbursed
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
