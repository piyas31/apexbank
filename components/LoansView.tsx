'use client';

import React, { useState } from 'react';
import { FileText, Sparkles, AlertCircle, CheckCircle, ArrowRight, DollarSign, RefreshCw } from 'lucide-react';
import { User, Loan } from '@/lib/types';

interface LoansViewProps {
  user: User;
  loans: Loan[];
  onApplyLoan: (amount: number, termMonths: number, purpose: string) => Promise<{ success: boolean; loan?: Loan; error?: string }>;
  onRepayLoan: (loanId: string, amount: number) => Promise<{ success: boolean; error?: string }>;
}

export default function LoansView({ user, loans, onApplyLoan, onRepayLoan }: LoansViewProps) {
  const [amount, setAmount] = useState('10000');
  const [termMonths, setTermMonths] = useState('24');
  const [purpose, setPurpose] = useState('');
  
  // Repay form local state
  const [repayAmount, setRepayAmount] = useState('');
  const [activeRepayLoanId, setActiveRepayLoanId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [repayLoading, setRepayLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const numAmount = parseFloat(amount);
    const months = parseInt(termMonths);

    if (isNaN(numAmount) || numAmount < 1000) {
      setErrorMsg('Minimum bank loan threshold is $1,000.');
      return;
    }

    if (!purpose.trim()) {
      setErrorMsg('Please state a clear institutional purpose for this credit line.');
      return;
    }

    setLoading(true);
    try {
      const res = await onApplyLoan(numAmount, months, purpose);
      if (res.success) {
        setSuccessMsg(`Your credit request for $${numAmount.toLocaleString()} was filed. Track approval queue in panel below.`);
        setPurpose('');
      } else {
        setErrorMsg(res.error || 'Loan application was declined by risk scoring engine.');
      }
    } catch (err: any) {
      setErrorMsg('Cleared networks failed to respond.');
    } finally {
      setLoading(false);
    }
  };

  const handleRepaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const numAmount = parseFloat(repayAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Enter a valid repayment amount.');
      return;
    }

    if (!activeRepayLoanId) return;

    const loan = loans.find(l => l.id === activeRepayLoanId);
    if (!loan) return;

    if (numAmount > user.balance) {
      setErrorMsg('Insufficient regular checking balance to complete installment payment.');
      return;
    }

    setRepayLoading(true);
    try {
      const res = await onRepayLoan(activeRepayLoanId, numAmount);
      if (res.success) {
        setSuccessMsg(`Repayment of $${numAmount.toLocaleString()} cleared successfully!`);
        setRepayAmount('');
        setActiveRepayLoanId(null);
      } else {
        setErrorMsg(res.error || 'Clearing network rejected this payment.');
      }
    } catch (e) {
      setErrorMsg('Repayment failed.');
    } finally {
      setRepayLoading(false);
    }
  };

  // Live Calculations for Slider
  const rate = 8.5; // Standard interest rate
  const numAmount = parseFloat(amount) || 0;
  const numMonths = parseInt(termMonths) || 12;
  const totalRepayable = numAmount * (1 + (rate / 100) * (numMonths / 12));
  const estimatedInstallment = totalRepayable / numMonths;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      
      {/* Upper Layout: Slider Form & Calculator Card */}
      <div className="grid gap-6 md:grid-cols-3">
        
        {/* Loan Apply form (2 columns) */}
        <div className="md:col-span-2 rounded-3xl border border-white/5 bg-[#111111] p-6 md:p-8 shadow-2xl">
          <div className="border-b border-white/5 pb-4 mb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
              <FileText className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-lg font-semibold text-white">Apply for Credit Lines</h2>
            <p className="text-xs text-white/40 mt-1">Get flexible institutional business or personal financing at low rates.</p>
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

          <form onSubmit={handleApply} className="space-y-5">
            {/* Amount Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-white/70">Target Credit Amount ($)</span>
                <span className="font-mono text-emerald-500 font-bold bg-black/60 px-2.5 py-1 rounded border border-white/10 text-sm">
                  ${parseFloat(amount).toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="1000"
                max="100000"
                step="500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-1.5 rounded-lg bg-black appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[9px] text-white/30 font-mono">
                <span>$1,000 Min</span>
                <span>$50,000</span>
                <span>$100,000 Max</span>
              </div>
            </div>

            {/* Duration Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-white/70">Repayment Term</span>
                <span className="font-mono text-emerald-500 font-bold bg-black/60 px-2.5 py-1 rounded border border-white/10 text-sm">
                  {termMonths} Months
                </span>
              </div>
              <input
                type="range"
                min="6"
                max="48"
                step="6"
                value={termMonths}
                onChange={(e) => setTermMonths(e.target.value)}
                className="w-full h-1.5 rounded-lg bg-black appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[9px] text-white/30 font-mono">
                <span>6 Months</span>
                <span>24 Months</span>
                <span>48 Months</span>
              </div>
            </div>

            {/* Purpose input */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-white/70">Statement of Purpose</label>
              <input
                type="text"
                required
                placeholder="e.g. Financing tech equipment setups, business inventory procurement"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 py-3 px-4 text-xs text-white outline-none focus:border-emerald-500/40"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center space-x-1.5 rounded-2xl bg-emerald-500 py-3 text-xs font-semibold text-black transition-all hover:opacity-90 active:scale-98 disabled:opacity-50 disabled:scale-100"
            >
              <span>Submit Credit Line Application</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Dynamic Live Estimator Panel */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden">
          {/* subtle ambient filter */}
          <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/5 blur-[50px] rounded-full pointer-events-none"></div>

          <div className="relative z-10">
            <span className="flex items-center space-x-1 text-[10px] font-mono font-bold text-emerald-500 uppercase tracking-widest">
              <Sparkles className="h-3 w-3" />
              <span>Credit Score Estimator</span>
            </span>
            <h3 className="text-sm font-semibold text-white mt-1.5 border-b border-white/5 pb-3">Credit Structuring</h3>
            
            <div className="space-y-4 mt-4 text-xs">
              <div className="flex justify-between border-b border-white/5 pb-2.5">
                <span className="text-white/40">Interest Rate Profile</span>
                <span className="font-semibold text-white">{rate}% Flat APY</span>
              </div>

              <div className="flex justify-between border-b border-white/5 pb-2.5">
                <span className="text-white/40">Principal Balance</span>
                <span className="font-semibold text-white">${numAmount.toLocaleString()}</span>
              </div>

              <div className="flex justify-between border-b border-white/5 pb-2.5">
                <span className="text-white/40">Interest Premium</span>
                <span className="font-semibold text-emerald-500">+${(totalRepayable - numAmount).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
              </div>

              <div className="flex justify-between border-b border-white/5 pb-2.5">
                <span className="text-white/40">Total Repayable Capital</span>
                <span className="font-bold text-white font-mono">${totalRepayable.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
              </div>

              <div className="pt-2 flex justify-between items-center">
                <span className="font-semibold text-white/60">Monthly Installment</span>
                <span className="font-display font-bold text-lg text-emerald-500 font-mono">
                  ${estimatedInstallment.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 bg-black/40 p-3 rounded-xl text-[9px] text-white/30 border border-white/5 mt-4">
            <p><strong>Clearance Notice:</strong> Approval is governed by risk scores. Admin accounts can approve applications immediately in the admin panel switch above.</p>
          </div>
        </div>

      </div>

      {/* Repay Modal/Section (If active) */}
      {activeRepayLoanId && (
        <div className="rounded-3xl border border-white/10 bg-[#161616] p-6 shadow-2xl animate-in fade-in duration-150">
          <div className="flex items-start justify-between border-b border-white/5 pb-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Make Outstanding Repayment</h3>
              <p className="text-[10px] text-emerald-400">Clear outstanding loan installments from checking wallet</p>
            </div>
            <button 
              onClick={() => { setActiveRepayLoanId(null); setRepayAmount(''); }}
              className="text-xs text-white/40 hover:text-white font-medium"
            >
              Cancel Payment
            </button>
          </div>

          <form onSubmit={handleRepaySubmit} className="flex flex-col sm:flex-row items-end gap-4">
            <div className="flex-1 space-y-1 w-full">
              <label className="text-xs font-medium text-white/70">Repay Amount ($)</label>
              <div className="relative">
                <span className="absolute top-2.5 left-3 text-xs text-white/30 font-mono">$</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={repayAmount}
                  onChange={(e) => setRepayAmount(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-7 pr-4 text-xs font-mono text-white outline-none focus:border-emerald-500/40"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={repayLoading}
              className="px-6 py-2.5 rounded-2xl bg-emerald-500 text-black text-xs font-semibold transition-all hover:opacity-90 flex items-center space-x-1.5 w-full sm:w-auto justify-center"
            >
              <span>Authorize Repayment</span>
              <CheckCircle className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Credit Ledger / Applied Loans */}
      <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-2xl">
        <h3 className="text-sm font-bold text-white border-b border-white/5 pb-3.5 mb-4">Credit Ledger Applications ({loans.length})</h3>

        {loans.length === 0 ? (
          <div className="py-12 text-center text-white/30">
            <p className="text-xs">No filed credit applications exist on this account ledger.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loans.map((loan) => {
              const dateStr = new Date(loan.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
              
              return (
                <div 
                  key={loan.id} 
                  className="rounded-2xl border border-white/10 p-5 flex flex-col justify-between transition-all hover:border-emerald-500/30 bg-[#0D0D0D]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <span className="font-mono text-[9px] text-white/40 uppercase font-bold">
                        ID: {loan.id.slice(-6)}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        loan.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        loan.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        loan.status === 'paid' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {loan.status}
                      </span>
                    </div>

                    <p className="text-[10px] text-white/40 uppercase tracking-widest">Total Borrowed Principal</p>
                    <p className="text-lg font-bold text-white font-mono">${loan.amount.toLocaleString()}</p>
                    
                    <p className="text-[9px] text-white/50 mt-2 italic leading-relaxed font-sans line-clamp-2">
                      "{loan.purpose}"
                    </p>

                    <div className="grid grid-cols-2 gap-2 border-t border-white/5 pt-3 my-3.5 text-[10px]">
                      <div>
                        <span className="text-white/40 block">Remaining Balance</span>
                        <span className="font-semibold text-white/80 font-mono">${loan.remainingAmount.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
                      </div>
                      <div>
                        <span className="text-white/40 block">Installment</span>
                        <span className="font-semibold text-emerald-500 font-mono">${loan.monthlyInstallment}/mo</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 border-t border-white/5 pt-3 text-[10px] text-white/30">
                    <span className="font-mono">{dateStr}</span>
                    <span>•</span>
                    <span>{loan.termMonths} mos @ {loan.interestRate}%</span>
                  </div>

                  {loan.status === 'approved' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRepayLoanId(loan.id);
                        setRepayAmount(loan.monthlyInstallment.toString());
                        window.scrollTo({ top: 300, behavior: 'smooth' });
                      }}
                      className="mt-4 w-full rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 py-2.5 text-[10px] font-semibold text-white transition-all"
                    >
                      Process Repayment Installment
                    </button>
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
