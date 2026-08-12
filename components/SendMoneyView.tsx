'use client';

import React, { useState, useEffect } from 'react';
import { Send, Search, HelpCircle, CheckCircle, AlertCircle, ArrowRight, UserCheck, Landmark, Building2, ShieldCheck } from 'lucide-react';
import { User } from '@/lib/types';

interface SendMoneyViewProps {
  user: User;
  allUsers: User[];
  onTransfer: (
    recipientAcc: string, 
    amount: number, 
    reference: string, 
    description?: string,
    transferChannel?: string,
    bankName?: string,
    recipientName?: string
  ) => Promise<{ success: boolean; error?: string }>;
}

const BANGLADESH_BANKS = [
  'Mutual Trust Bank (MTB)',
  'Sonali Bank PLC',
  'BRAC Bank PLC',
  'City Bank PLC',
  'Dutch-Bangla Bank PLC',
  'Eastern Bank PLC',
  'Prime Bank PLC',
  'Islami Bank Bangladesh PLC',
  'Standard Chartered Bank',
];

export default function SendMoneyView({ user, allUsers, onTransfer }: SendMoneyViewProps) {
  const [transferChannel, setTransferChannel] = useState<'own' | 'beftn' | 'npsb' | 'rtgs' | 'mtb'>('own');
  const [recipientAccount, setRecipientAccount] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [selectedBank, setSelectedBank] = useState(BANGLADESH_BANKS[0]);
  const [routingNumber, setRoutingNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Status states
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Detected recipient profile state (for internal 'own' transfers)
  const [detectedRecipient, setDetectedRecipient] = useState<User | null>(null);

  // Scan and search recipient based on account number or input
  useEffect(() => {
    if (transferChannel !== 'own') {
      setDetectedRecipient(null);
      return;
    }
    const query = recipientAccount.trim();
    if (query.length >= 4) {
      // Find matching user by account number or name (excluding self)
      const found = allUsers.find(u => 
        (u.accountNo === query || u.name.toLowerCase().includes(query.toLowerCase())) &&
        u.id !== user.id &&
        u.role !== 'admin'
      );
      if (found) {
        setDetectedRecipient(found);
      } else {
        setDetectedRecipient(null);
      }
    } else {
      setDetectedRecipient(null);
    }
  }, [recipientAccount, allUsers, user, transferChannel]);

  // Adjust pre-filled bank if Mutual Trust Bank (MTB) channel is selected
  useEffect(() => {
    if (transferChannel === 'mtb') {
      setSelectedBank('Mutual Trust Bank (MTB)');
    }
  }, [transferChannel]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const numAmount = parseFloat(amount);
    
    // Validations
    if (transferChannel === 'own') {
      if (!recipientAccount) {
        setErrorMsg('Please specify a valid recipient account number.');
        return;
      }
    } else {
      if (!recipientAccount) {
        setErrorMsg('Please specify recipient account number.');
        return;
      }
      if (!recipientName) {
        setErrorMsg('Please specify recipient account holder name.');
        return;
      }
    }

    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Please specify a valid transfer amount greater than $0.');
      return;
    }
    if (numAmount > user.balance) {
      setErrorMsg('Insufficient checking account balance.');
      return;
    }

    setLoading(true);
    try {
      let finalTargetAcc = recipientAccount.trim();
      let finalRecipientName = recipientName.trim();
      let bankName = 'Apex Bank';

      if (transferChannel === 'own') {
        finalTargetAcc = detectedRecipient ? detectedRecipient.accountNo : recipientAccount.trim();
        finalRecipientName = detectedRecipient ? detectedRecipient.name : 'Apex Account Holder';
      } else {
        bankName = selectedBank;
      }

      const response = await onTransfer(
        finalTargetAcc, 
        numAmount, 
        reference, 
        description, 
        transferChannel, 
        bankName, 
        finalRecipientName
      );

      if (response.success) {
        const isPending = numAmount >= 5000;
        if (isPending) {
          setSuccessMsg(`Large ${transferChannel.toUpperCase()} transfer of $${numAmount.toLocaleString()} initiated! Pending admin security hold release.`);
        } else {
          setSuccessMsg(`Successfully transferred $${numAmount.toLocaleString()} via ${transferChannel.toUpperCase()}!`);
        }
        
        // Reset inputs
        setAmount('');
        setRecipientAccount('');
        setRecipientName('');
        setReference('');
        setDescription('');
        setRoutingNumber('');
        setDetectedRecipient(null);
      } else {
        setErrorMsg(response.error || 'Transfer failed. Please review receiver parameters.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected network error occurred.');
    } finally {
      const timer = setTimeout(() => {
        setLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  };

  return (
    <div className="mx-auto max-w-2xl pb-12 animate-in fade-in duration-200">
      <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 md:p-8 shadow-2xl">
        
        {/* Header */}
        <div className="border-b border-white/5 pb-5 mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
            <Send className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-white">
            Apex Fund Routing Desk
          </h2>
          <p className="text-xs text-white/40 mt-1">
            Choose routing channels including local instant networks or national clearing networks.
          </p>
        </div>

        {/* Current Balance Notice */}
        <div className="mb-6 flex items-center justify-between rounded-2xl bg-black/40 border border-white/5 p-4">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-white/30">Source Checking Balance</p>
            <p className="font-mono text-sm font-semibold text-white/60">Acc: {user.accountNo}</p>
          </div>
          <p className="font-display text-lg font-bold text-emerald-500">
            ${user.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="mb-6 flex items-center space-x-2.5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-xs font-medium text-rose-300">
            <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 flex items-center space-x-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs font-medium text-emerald-300">
            <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Transfer Channel Selector */}
        <div className="mb-6">
          <label className="block text-xs font-mono uppercase tracking-wider text-white/40 mb-3">Select Routing Channel</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {[
              { id: 'own', name: 'Own Transfer', time: 'Instant', desc: 'Within Apex' },
              { id: 'beftn', name: 'BEFTN', time: '1-Day Hold', desc: 'EFT Network' },
              { id: 'npsb', name: 'NPSB', time: 'Instant', desc: 'National Switch' },
              { id: 'rtgs', name: 'RTGS', time: 'Real-Time', desc: 'High Value' },
              { id: 'mtb', name: 'MTB', time: 'Instant', desc: 'Direct Channel' }
            ].map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setTransferChannel(ch.id as any);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex flex-col items-center justify-center rounded-xl p-3 border text-center transition-all ${
                  transferChannel === ch.id
                    ? 'border-emerald-500/40 bg-emerald-500/5 text-emerald-400 shadow-lg shadow-emerald-950/20'
                    : 'border-white/5 bg-black/40 text-white/60 hover:border-white/10 hover:text-white'
                }`}
              >
                <span className="text-[11px] font-bold tracking-tight block leading-tight">{ch.name}</span>
                <span className="text-[8px] font-mono text-emerald-500/80 block mt-1 leading-none">{ch.time}</span>
                <span className="text-[8px] text-white/30 block mt-0.5 leading-none">{ch.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Dynamic Recipient Fields depending on selected channel */}
          {transferChannel === 'own' ? (
            /* Inside Apex Bank */
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-white/70">Recipient Account / Name Search</label>
                <span className="text-[10px] text-white/30">Search "Sarah" or "1001035678"</span>
              </div>
              <div className="relative">
                <Search className="absolute top-3 left-3 h-4.5 w-4.5 text-white/30" />
                <input
                  type="text"
                  required
                  placeholder="Enter Apex Bank account number or name"
                  value={recipientAccount}
                  onChange={(e) => setRecipientAccount(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/20 focus:border-emerald-500/40"
                />
              </div>

              {/* Smart Detected Recipient Card */}
              {detectedRecipient ? (
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="flex items-center space-x-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                      <UserCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-emerald-300">{detectedRecipient.name}</p>
                      <p className="text-[9px] font-mono text-white/40">Acc No: {detectedRecipient.accountNo}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-500 font-mono">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>Verified</span>
                  </div>
                </div>
              ) : recipientAccount.trim().length >= 4 ? (
                <p className="text-[10px] text-amber-400 flex items-center space-x-1 pl-1">
                  <HelpCircle className="h-3.5 w-3.5 animate-bounce" />
                  <span>Checking database...</span>
                </p>
              ) : null}
            </div>
          ) : (
            /* External Bank Channel */
            <div className="space-y-4 rounded-2xl bg-black/30 border border-white/5 p-4 animate-in fade-in duration-200">
              <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
                <Landmark className="h-4.5 w-4.5 text-emerald-500" />
                <span className="text-xs font-mono text-white/60 font-semibold uppercase">{transferChannel.toUpperCase()} Routing details</span>
              </div>
              
              {/* Bank selector */}
              {transferChannel !== 'mtb' ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Recipient Bank Name</label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#161616] py-3 px-3 text-sm text-white outline-none focus:border-emerald-500/40"
                  >
                    {BANGLADESH_BANKS.map((bank) => (
                      <option key={bank} value={bank}>{bank}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Recipient Bank Name</label>
                  <input
                    type="text"
                    disabled
                    value="Mutual Trust Bank (MTB)"
                    className="w-full rounded-xl border border-white/5 bg-white/5 py-3 px-3 text-sm text-white/50 outline-none"
                  />
                </div>
              )}

              {/* Recipient Account and Name Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Recipient Account Number / IBAN</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 19283746501"
                    value={recipientAccount}
                    onChange={(e) => setRecipientAccount(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 py-3 px-4 text-sm text-white outline-none focus:border-emerald-500/40 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Recipient Account Holder Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mohammad Rahat"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 py-3 px-4 text-sm text-white outline-none focus:border-emerald-500/40"
                  />
                </div>
              </div>

              {/* Routing No (Optional) */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-white/70">Routing Transit Number (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 150260341"
                  value={routingNumber}
                  onChange={(e) => setRoutingNumber(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-3 px-4 text-sm text-white outline-none focus:border-emerald-500/40 font-mono"
                />
              </div>
            </div>
          )}

          {/* Amount and Reference Grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-white/70">Transfer Amount ($)</label>
              <div className="relative">
                <span className="absolute top-3 left-3.5 font-mono text-sm text-white/30">$</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-8 pr-4 font-mono text-sm text-white outline-none focus:border-emerald-500/40"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-white/70">Reference (Optional)</label>
              <input
                type="text"
                placeholder="Dinner split, Utility payment"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 py-3 px-4 text-sm text-white outline-none focus:border-emerald-500/40"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/70">Message to Recipient (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Immediate business payroll clearance"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 py-3 px-4 text-sm text-white outline-none focus:border-emerald-500/40"
            />
          </div>

          {/* Fee details warning */}
          <div className="rounded-xl bg-black/40 border border-white/5 p-3 text-[10px] text-white/30">
            <p><strong>Note:</strong> Outgoing clearing transactions are routed immediately via Bangladesh Bank's central switch networks. Transfers above $5,000 require manual administrative hold security releases.</p>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={loading || (recipientAccount.trim().length === 0)}
            className="flex w-full items-center justify-center space-x-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 py-3 text-sm font-semibold text-black transition-all hover:opacity-90 active:scale-98 disabled:opacity-50 disabled:scale-100 cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center space-x-1 animate-pulse">
                <span>Routing Transfer Securely...</span>
              </span>
            ) : (
              <>
                <span>Confirm {transferChannel.toUpperCase()} Transfer</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
