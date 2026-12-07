'use client';

import React, { useState } from 'react';
import { PlusCircle, CreditCard, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { User } from '@/lib/types';

interface AddMoneyViewProps {
  user: User;
  onAddMoney: (amount: number, sourceCard: string, cardType: string) => Promise<{ success: boolean; error?: string }>;
}
//check
export default function AddMoneyView({ user, onAddMoney }: AddMoneyViewProps) {
  const [amount, setAmount] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-format card number as they type (adds spaces every 4 digits)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formatted = '';
    for (let i = 0; i < rawVal.length && i < 16; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += ' ';
      }
      formatted += rawVal[i];
    }
    setCardNumber(formatted);
  };

  // Auto-format expiry as MM/YY
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formatted = '';
    if (rawVal.length > 0) {
      formatted += rawVal.substring(0, 2);
    }
    if (rawVal.length > 2) {
      formatted += ' / ' + rawVal.substring(2, 4);
    }
    setExpiry(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Please specify a valid amount greater than $0.');
      return;
    }

    const cleanCard = cardNumber.replace(/\s+/g, '');
    if (cleanCard.length < 16) {
      setErrorMsg('Please enter a valid 16-digit card number.');
      return;
    }

    if (!cardName.trim()) {
      setErrorMsg('Please enter the Cardholder Name.');
      return;
    }

    if (expiry.length < 7) {
      setErrorMsg('Please specify a valid card expiration date.');
      return;
    }

    if (cvv.length < 3) {
      setErrorMsg('Please specify a valid 3-digit CVV secure code.');
      return;
    }

    setLoading(true);
    try {
      const last4 = cleanCard.slice(-4);
      const res = await onAddMoney(numAmount, last4, 'Visa Debit');
      if (res.success) {
        setSuccessMsg(`Successfully added $${numAmount.toLocaleString()} to your account from Card **** ${last4}!`);
        setAmount('');
        setCardNumber('');
        setCardName('');
        setExpiry('');
        setCvv('');
        setIsCardFlipped(false);
      } else {
        setErrorMsg(res.error || 'Payment transaction was declined.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment processor failed to respond.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl pb-12 animate-in fade-in duration-200">
      <div className="grid gap-6 md:grid-cols-2">
        
        {/* Left Column: Visual Card Display */}
        <div className="flex flex-col justify-center items-center space-y-6">
          <p className="text-xs font-mono text-white/40 tracking-widest uppercase">FUNDING GATEWAY CARD</p>
          
          {/* Card Mockup Container */}
          <div className="relative h-48 w-80 rounded-3xl bg-gradient-to-tr from-[#1E1E1E] to-[#0A0A0A] p-6 shadow-2xl border border-white/10 transition-all duration-500 [perspective:1000px]">
            <div className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${isCardFlipped ? '[transform:rotateY(180deg)]' : ''}`}>
              
              {/* Front Side */}
              <div className="absolute inset-0 flex flex-col justify-between [backface-visibility:hidden]">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[9px] font-mono tracking-widest text-white/40 uppercase">External Source Funding</span>
                    <p className="text-xs font-semibold text-white">Payment Debit Card</p>
                  </div>
                  <div className="h-6 w-10 rounded bg-white/5 border border-white/10 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-white tracking-widest">VISA</span>
                  </div>
                </div>

                <div className="my-2 h-6 w-8 rounded bg-gradient-to-r from-emerald-500/20 via-emerald-500/40 to-emerald-400/20 border border-emerald-500/30" />

                <div>
                  <p className="font-mono text-sm tracking-[0.2em] text-white">
                    {cardNumber || '••••  ••••  ••••  ••••'}
                  </p>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-[8px] font-mono uppercase tracking-wider text-white/30">Cardholder Name</p>
                      <p className="text-xs font-semibold tracking-wide text-white/80 uppercase truncate max-w-[150px]">
                        {cardName || 'YOUR FULL NAME'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[8px] font-mono uppercase tracking-wider text-white/30">Expiry</p>
                      <p className="text-xs font-mono tracking-wide text-white/80">
                        {expiry || 'MM / YY'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Back Side */}
              <div className="absolute inset-0 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <div className="-mx-6 -mt-1 h-8 bg-black" />
                <div className="mt-4 flex items-center justify-between">
                  <div className="w-2/3 rounded bg-white/5 border border-white/5 py-1 px-2">
                    <p className="font-mono text-[8px] italic text-white/30">Auth Signature Stripe</p>
                  </div>
                  <div className="rounded bg-white px-2 py-0.5 text-right">
                    <p className="font-mono text-xs font-bold text-black">{cvv || '•••'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[7px] text-white/30 leading-tight">
                    Secured by Visa Secure Pay and Apex Bank dynamic gateway encryption protocols. Secure transactions end-to-end.
                  </p>
                  <p className="mt-2 text-right font-mono text-[9px] font-bold text-emerald-500">VISA SECURE</p>
                </div>
              </div>

            </div>
          </div>

          <div className="text-center">
            <p className="text-xs text-white/30">
              Interactive design. Focusing CVV input will flip the card!
            </p>
          </div>
        </div>

        {/* Right Column: Add Money Form */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 md:p-8 shadow-2xl">
          <div className="border-b border-white/5 pb-4 mb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
              <PlusCircle className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-lg font-semibold text-white">Add Regular Funds</h2>
            <p className="text-xs text-white/40 mt-1">Simulate adding money instantly from any external bank card.</p>
          </div>

          {/* Alerts */}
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

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Amount */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-white/70">Funding Amount ($)</label>
              <div className="relative">
                <span className="absolute top-2.5 left-3.5 font-mono text-sm text-white/30">$</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-8 pr-4 font-mono text-sm text-white outline-none focus:border-emerald-500/40"
                />
              </div>
            </div>

            {/* Cardholder Name */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-white/70">Cardholder Name</label>
              <input
                type="text"
                required
                placeholder="e.g. PIYAS REZA"
                value={cardName}
                onChange={(e) => setCardName(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 px-3.5 text-xs text-white outline-none focus:border-emerald-500/40"
              />
            </div>

            {/* Card Number */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-white/70">Card Number (16-Digit)</label>
              <input
                type="text"
                required
                placeholder="4000 1234 5678 9010"
                value={cardNumber}
                onChange={handleCardNumberChange}
                className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 px-3.5 font-mono text-xs text-white outline-none focus:border-emerald-500/40"
              />
            </div>

            {/* Expiry and CVV Grid */}
            <div className="grid gap-4 grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-white/70">Expiry (MM/YY)</label>
                <input
                  type="text"
                  required
                  placeholder="12 / 29"
                  value={expiry}
                  onChange={handleExpiryChange}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 px-3.5 font-mono text-xs text-white outline-none focus:border-emerald-500/40"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-white/70 flex items-center justify-between">
                  <span>CVV</span>
                  <span className="text-[9px] text-white/30">3 digits</span>
                </label>
                <input
                  type="password"
                  required
                  maxLength={3}
                  placeholder="•••"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, ''))}
                  onFocus={() => setIsCardFlipped(true)}
                  onBlur={() => setIsCardFlipped(false)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 px-3.5 font-mono text-xs text-white outline-none focus:border-emerald-500/40"
                />
              </div>
            </div>

            {/* Action Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center space-x-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 py-3 text-sm font-semibold text-black transition-all hover:opacity-90 active:scale-98 disabled:opacity-50 disabled:scale-100"
            >
              {loading ? (
                <span>Adding Funds Securely...</span>
              ) : (
                <>
                  <span>Process Payment Gateway</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
