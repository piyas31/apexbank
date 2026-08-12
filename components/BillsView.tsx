'use client';

import React, { useState, useEffect } from 'react';
import { Landmark, Check, AlertCircle, RefreshCw, Calendar, ArrowUpRight, ShieldCheck, CreditCard } from 'lucide-react';
import { User, Bill } from '@/lib/types';

interface BillsViewProps {
  user: User;
  refreshData: () => void;
}

const BILL_PROVIDERS = [
  { id: 'electricity', name: 'Power Grid Corporation (Electricity)', category: 'Utilities' },
  { id: 'gas', name: 'Titas Gas (Gas Utility)', category: 'Utilities' },
  { id: 'water', name: 'WASA Water Authority (Water)', category: 'Utilities' },
  { id: 'internet', name: 'Link3 Broadband Fiber (Internet)', category: 'Telecom' },
  { id: 'mobile', name: 'Grameenphone Limited (Mobile Network)', category: 'Telecom' }
];

export default function BillsView({ user, refreshData }: BillsViewProps) {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  
  // Form inputs
  const [provider, setProvider] = useState(BILL_PROVIDERS[0].name);
  const [accountNo, setAccountNo] = useState('');
  const [amount, setAmount] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bills');
      if (res.ok) {
        const data = await res.json();
        setBills(data.bills);
      }
    } catch (e) {
      console.error('Error fetching bills:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handlePayBill = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaying(true);
    setSuccessMsg('');
    setErrorMsg('');

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Please specify a valid numeric payment amount.');
      setPaying(false);
      return;
    }

    if (user.balance < numAmount) {
      setErrorMsg('Insufficient checking account balance to cover payment.');
      setPaying(false);
      return;
    }

    try {
      const res = await fetch('/api/bills/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, accountNo, amount: numAmount })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSuccessMsg(`Paid utility bill of $${numAmount.toFixed(2)} to ${provider} successfully.`);
        setAmount('');
        setAccountNo('');
        fetchBills();
        refreshData(); // Triggers parent App update to deduct balance on screen
      } else {
        setErrorMsg(data.error || 'Failed to process utility payment.');
      }
    } catch (err) {
      setErrorMsg('Gateway connection error.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Banner / Header */}
      <div className="relative rounded-3xl border border-white/5 bg-gradient-to-br from-[#1A1A1A] to-[#0D0D0D] p-6 sm:p-8 overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center space-x-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-mono font-medium text-emerald-400">
              <Landmark className="h-3.5 w-3.5" />
              <span>Direct Sandbox Auto-Pay</span>
            </span>
            <h2 className="text-2xl font-bold font-display text-white tracking-tight sm:text-3xl">
              Utility & Service Bill Payments
            </h2>
            <p className="text-sm text-slate-400 max-w-xl">
              Execute immediate sandbox transfers to leading utility companies and telecom providers. Payments are cleared instantly from your checking account.
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 self-start md:self-center">
            <Calendar className="h-8 w-8 stroke-[1.8]" />
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Form */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-xl h-fit">
          <h3 className="text-sm font-semibold text-white mb-1">New Bill Payment</h3>
          <p className="text-xs text-slate-400 mb-5">Select a cleared institutional provider below.</p>

          {successMsg && (
            <div className="mb-4 flex items-center space-x-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300 font-medium">
              <Check className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 flex items-center space-x-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300 font-medium">
              <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handlePayBill} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Service Provider</label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500/40"
              >
                {BILL_PROVIDERS.map((bp) => (
                  <option key={bp.id} value={bp.name} className="bg-slate-950 text-white text-xs">
                    [{bp.category}] {bp.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Billing Account No / Consumer ID</label>
              <input
                type="text"
                required
                value={accountNo}
                onChange={(e) => setAccountNo(e.target.value)}
                placeholder="e.g. ELE-9921-304"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-xs text-white outline-none placeholder:text-white/20 focus:border-emerald-500/40 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Payment Amount ($)</label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-xs text-white outline-none placeholder:text-white/20 focus:border-emerald-500/40 font-mono"
              />
              <div className="flex justify-between items-center text-[10px] text-slate-400 px-1 mt-1">
                <span>Available checking balance:</span>
                <span className="font-mono text-white">${user.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <div className="rounded-xl border border-white/5 bg-black/20 p-3 text-[11px] text-slate-400 leading-relaxed flex items-start space-x-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>
                Apex Bank clears bill payouts directly with municipal providers instantly. Statement copies are printed below.
              </span>
            </div>

            <button
              type="submit"
              disabled={paying}
              className="group flex w-full items-center justify-center space-x-1.5 rounded-xl bg-white/5 border border-white/10 py-3 text-xs font-semibold text-white hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              {paying ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <span>Execute Bill Clearance</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Statement History */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 lg:col-span-2 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-5">
            <div>
              <h3 className="text-sm font-semibold text-white">Billing Logs & Statements</h3>
              <p className="text-[11px] text-slate-400">Historical statements parsed from database</p>
            </div>
            <button 
              onClick={fetchBills} 
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-white transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center space-y-2">
              <RefreshCw className="h-6 w-6 animate-spin text-emerald-500" />
              <span className="text-xs font-mono">Syncing billing logs...</span>
            </div>
          ) : bills.length === 0 ? (
            <div className="py-16 text-center text-slate-500">
              <CreditCard className="h-10 w-10 text-slate-700 mx-auto mb-3" />
              <p className="text-sm font-semibold text-white">No active billing history</p>
              <p className="text-xs mt-1 max-w-sm mx-auto text-slate-500">
                Statements are populated when utility bill actions are executed on your checking account.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {bills.map((bill) => (
                <div 
                  key={bill.id}
                  className="flex items-center justify-between p-4 rounded-2xl border border-white/5 bg-[#0A0A0A] hover:bg-white/5 transition-all"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-white leading-snug">{bill.provider}</p>
                    <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono">
                      <span>Ref: {bill.accountNo}</span>
                      <span>•</span>
                      <span>{new Date(bill.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <p className="font-mono text-xs font-bold text-emerald-400">
                      -${bill.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[8px] font-mono font-medium text-emerald-400">
                      SUCCESS
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
