'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, ShieldCheck, HelpCircle, ArrowRight, Sparkles, Check, RefreshCw, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import { User, VisaCard } from '@/lib/types';

interface CardsViewProps {
  user: User;
}

export default function CardsView({ user }: CardsViewProps) {
  const [cards, setCards] = useState<VisaCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cardType, setCardType] = useState<'virtual' | 'physical'>('virtual');
  const [cardHolder, setCardHolder] = useState(user.name);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [revealCVVMap, setRevealCVVMap] = useState<Record<string, boolean>>({});

  const fetchCards = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/cards');
      if (res.ok) {
        const data = await res.json();
        setCards(data.cards);
      }
    } catch (e) {
      console.error('Error fetching cards:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    setErrorMessage('');

    try {
      const res = await fetch('/api/cards/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardType, cardHolder })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage('Application submitted! Pending Admin authorization.');
        fetchCards();
      } else {
        setErrorMessage(data.error || 'Failed to submit card application.');
      }
    } catch (err) {
      setErrorMessage('Network connection error.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleRevealCVV = (cardId: string) => {
    setRevealCVVMap(prev => ({
      ...prev,
      [cardId]: !prev[cardId]
    }));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Banner / Header */}
      <div className="relative rounded-3xl border border-white/5 bg-gradient-to-br from-[#1A1A1A] to-[#0D0D0D] p-6 sm:p-8 overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center space-x-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-mono font-medium text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Sandbox Instant Credit Line</span>
            </span>
            <h2 className="text-2xl font-bold font-display text-white tracking-tight sm:text-3xl">
              Visa® Custom Platinum Cards
            </h2>
            <p className="text-sm text-slate-400 max-w-xl">
              Issue instant-access high-limit virtual cards or order physical titanium metal cards. All card request authorizations are synced directly to our administrative desk.
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 self-start md:self-center">
            <CreditCard className="h-8 w-8 stroke-[1.8]" />
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Apply Card Form */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-xl h-fit">
          <h3 className="text-sm font-semibold text-white mb-1">Request New Card</h3>
          <p className="text-xs text-slate-400 mb-5">Admin security clearance is required prior to activation.</p>

          {message && (
            <div className="mb-4 flex items-center space-x-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300 font-medium">
              <Check className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {errorMessage && (
            <div className="mb-4 flex items-center space-x-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300 font-medium">
              <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleApply} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Card Configuration</label>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-black/40 border border-white/5">
                <button
                  type="button"
                  onClick={() => setCardType('virtual')}
                  className={`py-2 text-center text-xs font-semibold rounded-lg transition-all ${
                    cardType === 'virtual' 
                      ? 'bg-emerald-500 text-black shadow-sm' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Virtual Card
                </button>
                <button
                  type="button"
                  onClick={() => setCardType('physical')}
                  className={`py-2 text-center text-xs font-semibold rounded-lg transition-all ${
                    cardType === 'physical' 
                      ? 'bg-emerald-500 text-black shadow-sm' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Physical Metal
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Cardholder Name</label>
              <input
                type="text"
                required
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                placeholder="Name printed on card"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-xs text-white outline-none placeholder:text-white/20 focus:border-emerald-500/40"
              />
            </div>

            <div className="rounded-xl border border-white/5 bg-black/20 p-3 text-[11px] text-slate-400 leading-relaxed flex items-start space-x-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>
                Apex virtual and physical cards are fully compatible with local sandbox points. Zero issuance fees apply.
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group flex w-full items-center justify-center space-x-1.5 rounded-xl bg-white/5 border border-white/10 py-3 text-xs font-semibold text-white hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              {submitting ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <span>Submit Authorization Request</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Issued Cards Grid */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 lg:col-span-2 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-5">
            <div>
              <h3 className="text-sm font-semibold text-white">Your Card Vault</h3>
              <p className="text-[11px] text-slate-400">Real-time status of your accounts</p>
            </div>
            <button 
              onClick={fetchCards} 
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-white transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center space-y-2">
              <RefreshCw className="h-6 w-6 animate-spin text-emerald-500" />
              <span className="text-xs font-mono">Syncing card ledger...</span>
            </div>
          ) : cards.length === 0 ? (
            <div className="py-16 text-center text-slate-500">
              <CreditCard className="h-10 w-10 text-slate-700 mx-auto mb-3" />
              <p className="text-sm font-semibold text-white">No custom cards found</p>
              <p className="text-xs mt-1 max-w-sm mx-auto text-slate-500">
                You haven't requested any custom Visa cards yet. Use the card builder on the left to start.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {cards.map((card) => {
                const isApproved = card.status === 'approved';
                const isPending = card.status === 'pending';
                const isReveal = revealCVVMap[card.id] || false;

                return (
                  <div 
                    key={card.id}
                    className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0F0F0F] p-5 shadow-lg h-52 group"
                  >
                    {/* Visual Card Backdrop */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-white/5 pointer-events-none" />
                    
                    {/* Glowing status badge */}
                    <div className="absolute top-4 right-4 z-10">
                      <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase ${
                        isApproved 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : isPending
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {card.status}
                      </span>
                    </div>

                    {/* Card Brand Header */}
                    <div className="relative z-10 flex items-start justify-between">
                      <div>
                        <p className="text-[9px] font-mono tracking-widest text-white/40 uppercase">
                          Apex Platinum {card.cardType}
                        </p>
                        <p className="text-[11px] font-mono text-emerald-400 font-semibold mt-0.5">Visa Debit</p>
                      </div>
                    </div>

                    {/* Card Number Display */}
                    <div className="relative z-10 my-1">
                      <p className="font-mono text-[15px] font-medium tracking-[0.15em] text-white">
                        {isApproved 
                          ? `${card.cardNumber.slice(0, 4)}  ${card.cardNumber.slice(4, 8)}  ${card.cardNumber.slice(8, 12)}  ${card.cardNumber.slice(12)}`
                          : '••••  ••••  ••••  ' + card.cardNumber.slice(-4)
                        }
                      </p>
                    </div>

                    {/* Expiry & CVV */}
                    <div className="relative z-10 flex items-end justify-between border-t border-white/5 pt-3">
                      <div>
                        <p className="text-[8px] font-mono uppercase tracking-wider text-slate-500">Holder</p>
                        <p className="text-xs font-semibold text-white/90 truncate max-w-[120px]">{card.cardHolder}</p>
                      </div>

                      <div className="flex space-x-4">
                        <div>
                          <p className="text-[8px] font-mono uppercase tracking-wider text-slate-500">Expiry</p>
                          <p className="text-xs font-mono text-white">{card.expiryDate}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1">
                            <span>CVV</span>
                            {isApproved && (
                              <button 
                                onClick={() => toggleRevealCVV(card.id)}
                                className="text-slate-500 hover:text-white transition-colors"
                              >
                                {isReveal ? <EyeOff className="h-2.5 w-2.5" /> : <Eye className="h-2.5 w-2.5" />}
                              </button>
                            )}
                          </p>
                          <p className="text-xs font-mono text-white">
                            {isApproved ? (isReveal ? card.cvv : '•••') : '•••'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
