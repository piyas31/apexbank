"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  ArrowDownLeft,
  CreditCard,
  Search,
  Wallet,
  PiggyBank,
  ChevronRight,
  ChevronLeft,
  Send,
  PlusCircle,
  Percent,
  FileText,
  Activity,
  Plus,
  ShieldCheck,
  AlertCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { User, Transaction, VisaCard } from "@/lib/types";

interface DashboardViewProps {
  user: User;
  transactions: Transaction[];
  setView: (view: string) => void;
  cards?: VisaCard[];
  refreshData?: () => void;
}

export default function DashboardView({
  user,
  transactions,
  setView,
  cards = [],
  refreshData,
}: DashboardViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  // Card Load Panel state
  const [loadAmount, setLoadAmount] = useState("");
  const [loadLoading, setLoadLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [loadSuccess, setLoadSuccess] = useState("");

  // Inline Application state
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [applySuccess, setApplySuccess] = useState("");

  // Custom Visa Application Modal state
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [modalCardType, setModalCardType] = useState<"virtual" | "physical">(
    "virtual",
  );
  const [modalCardHolder, setModalCardHolder] = useState(user.name);

  // Filtering user's cards
  const userCards = cards.filter((c) => c.userId === user.id);
  const approvedCards = userCards.filter((c) => c.status === "approved");
  const pendingCards = userCards.filter((c) => c.status === "pending");

  // Filter user's transactions only for personal dashboard display
  const userTransactions = transactions.filter((tx) => tx.userId === user.id);

  // Filter transactions for search
  const filteredTransactions = userTransactions.filter(
    (tx) =>
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.senderName &&
        tx.senderName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tx.recipientName &&
        tx.recipientName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tx.reference &&
        tx.reference.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  // Generate chart data based on user transactions
  const getChartData = () => {
    let baseBalance =
      user.balance -
      userTransactions.reduce((acc, tx) => {
        if (tx.status !== "completed") return acc;
        if (
          tx.type === "send" ||
          tx.type === "deposit" ||
          tx.type === "loan_repay"
        ) {
          return acc - tx.amount;
        } else {
          return acc + tx.amount;
        }
      }, 0);

    const reversedTxs = [...userTransactions].reverse();
    let currentBal = baseBalance;
    const data = [
      { name: "Start", Balance: parseFloat(currentBal.toFixed(2)) },
    ];

    reversedTxs.forEach((tx) => {
      if (tx.status !== "completed") return;
      if (
        tx.type === "send" ||
        tx.type === "deposit" ||
        tx.type === "loan_repay"
      ) {
        currentBal -= tx.amount;
      } else {
        currentBal += tx.amount;
      }
      const dateStr = new Date(tx.date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      });
      data.push({ name: dateStr, Balance: parseFloat(currentBal.toFixed(2)) });
    });

    if (data.length <= 1) {
      return [
        {
          name: "July 10",
          Balance: parseFloat((user.balance * 0.8).toFixed(2)),
        },
        {
          name: "July 12",
          Balance: parseFloat((user.balance * 0.95).toFixed(2)),
        },
        {
          name: "July 14",
          Balance: parseFloat((user.balance * 0.9).toFixed(2)),
        },
        { name: "Today", Balance: parseFloat(user.balance.toFixed(2)) },
      ];
    }

    return data.slice(-7);
  };

  const chartData = getChartData();

  // Custom Visa Card Form submission
  const handleApplyCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyLoading(true);
    setApplyError("");
    setApplySuccess("");
    try {
      const res = await fetch("/api/cards/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardType: modalCardType,
          cardHolder: modalCardHolder,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setApplySuccess(
          "Applied successfully! Head to the Admin panel or switch sessions to approve it.",
        );
        setIsApplyModalOpen(false);
        if (refreshData) refreshData();
      } else {
        setApplyError(data.error || "Could not submit application.");
      }
    } catch (err) {
      setApplyError("Network clearance failure.");
    } finally {
      setApplyLoading(false);
    }
  };

  // Load money onto active card
  const handleLoadMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadError("");
    setLoadSuccess("");

    const activeCard = approvedCards[activeCardIndex];
    if (!activeCard) return;

    const amountNum = parseFloat(loadAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setLoadError("Please specify a valid amount greater than $0.");
      return;
    }

    if (amountNum > user.balance) {
      setLoadError("Insufficient available checking balance.");
      return;
    }

    setLoadLoading(true);
    try {
      const res = await fetch("/api/cards/load", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId: activeCard.id, amount: amountNum }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLoadSuccess(
          `Successfully loaded $${amountNum.toLocaleString()} onto Card *${activeCard.cardNumber.slice(-4)}!`,
        );
        setLoadAmount("");
        if (refreshData) refreshData();
      } else {
        setLoadError(data.error || "Failed to route load request.");
      }
    } catch (err) {
      setLoadError("Load gateway processing offline.");
    } finally {
      setLoadLoading(false);
    }
  };

  const handleNextCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (approvedCards.length > 0) {
      setActiveCardIndex((prev) => (prev + 1) % approvedCards.length);
      setIsCardFlipped(false);
    }
  };

  const handlePrevCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (approvedCards.length > 0) {
      setActiveCardIndex(
        (prev) => (prev - 1 + approvedCards.length) % approvedCards.length,
      );
      setIsCardFlipped(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Upper Grid: Cards display & Checking balance & savings balance */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Card 1: Interactive Visa Card Slider */}
        <div className="flex flex-col space-y-4">
          <div
            className="relative h-56 cursor-pointer rounded-3xl bg-gradient-to-br from-[#1E1E1E] to-[#0A0A0A] p-6 border border-white/10 shadow-2xl transition-all duration-500 [perspective:1000px] group overflow-hidden"
            onClick={() => {
              if (approvedCards.length > 0) {
                setIsCardFlipped(!isCardFlipped);
              }
            }}
          >
            {/* Subtle glow if approved */}
            {approvedCards.length > 0 && (
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[50px] rounded-full pointer-events-none" />
            )}

            {userCards.length === 0 ? (
              /* State 1: No cards applied at all */
              <div className="h-full w-full flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-flex items-center space-x-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[9px] font-mono font-medium text-amber-400">
                      <Sparkles className="h-2.5 w-2.5" />
                      <span>No Cards Issued</span>
                    </span>
                    <h4 className="text-sm font-semibold text-white/80 mt-1.5">
                      Apply for Your First Card
                    </h4>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 border border-white/10">
                    <span className="font-display font-bold text-[10px] text-white">
                      APEX
                    </span>
                  </div>
                </div>

                <div className="text-center py-2">
                  <p className="text-[10px] text-white/40 leading-relaxed mb-3">
                    Unlock Sandbox high-limit credit lines and instant virtual
                    card clearing.
                  </p>
                  <button
                    type="button"
                    disabled={applyLoading}
                    onClick={(e) => {
                      e.stopPropagation();
                      setModalCardType("virtual");
                      setModalCardHolder(user.name);
                      setApplyError("");
                      setApplySuccess("");
                      setIsApplyModalOpen(true);
                    }}
                    className="inline-flex items-center space-x-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-black transition-colors cursor-pointer"
                  >
                    Configure & Apply
                  </button>
                </div>

                <div className="flex justify-between items-center text-[9px] font-mono text-white/20">
                  <span>VISA SYSTEM CLEARING</span>
                  <span>STATUS: INACTIVE</span>
                </div>
              </div>
            ) : approvedCards.length === 0 && pendingCards.length > 0 ? (
              /* State 2: Card application pending approval */
              <div className="h-full w-full flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-flex items-center space-x-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[9px] font-mono font-medium text-amber-400">
                      <Clock className="h-2.5 w-2.5 animate-spin" />
                      <span>Pending Clearance</span>
                    </span>
                    <h4 className="text-sm font-semibold text-white/80 mt-1.5">
                      Application Submitted
                    </h4>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 border border-white/10">
                    <span className="font-display font-bold text-[10px] text-white">
                      APEX
                    </span>
                  </div>
                </div>

                <div className="text-center py-2">
                  <p className="text-[10px] text-white/40 leading-relaxed">
                    Your Visa Platinum request is queued. Use the administrative
                    dashboard to approve it immediately.
                  </p>
                  {user.role === "admin" ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setView("admin");
                      }}
                      className="mt-2 text-[9px] font-semibold text-emerald-400 hover:underline"
                    >
                      Go to Admin Approvals →
                    </button>
                  ) : (
                    <span className="inline-block mt-2 text-[9px] font-mono text-white/30 font-semibold text-emerald-400">
                      Syncing...
                    </span>
                  )}
                </div>

                <div className="flex justify-between items-center text-[9px] font-mono text-white/20">
                  <span>VISA SYSTEM CLEARING</span>
                  <span>ID: #{pendingCards[0].id.slice(-6)}</span>
                </div>
              </div>
            ) : approvedCards.length === 0 ? (
              /* State 3: Card application rejected/inactive */
              <div className="h-full w-full flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-flex items-center space-x-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[9px] font-mono font-medium text-rose-400">
                      <span>Rejected</span>
                    </span>
                    <h4 className="text-sm font-semibold text-white/80 mt-1.5">
                      Card Request Cancelled
                    </h4>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 border border-white/10">
                    <span className="font-display font-bold text-[10px] text-white">
                      APEX
                    </span>
                  </div>
                </div>

                <div className="text-center py-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setModalCardType("virtual");
                      setModalCardHolder(user.name);
                      setApplyError("");
                      setApplySuccess("");
                      setIsApplyModalOpen(true);
                    }}
                    className="inline-flex items-center space-x-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-xs font-semibold text-white tracking-wide cursor-pointer"
                  >
                    Submit New Application
                  </button>
                </div>

                <div className="text-[9px] font-mono text-white/20 text-center">
                  Review clearing credentials in credit desk
                </div>
              </div>
            ) : (
              /* State 4: Approved Cards Carousel */
              <div
                className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${isCardFlipped ? "[transform:rotateY(180deg)]" : ""}`}
              >
                {/* Front of Card */}
                <div className="absolute inset-0 flex flex-col justify-between [backface-visibility:hidden]">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[9px] font-mono tracking-widest uppercase text-white/40 leading-none">
                        Visa® Platinum{" "}
                        {approvedCards[activeCardIndex].cardType.toUpperCase()}
                      </p>
                      {approvedCards.length > 1 && (
                        <p className="text-[9px] font-mono text-emerald-500 mt-1">
                          Card {activeCardIndex + 1} of {approvedCards.length}{" "}
                          (Slide to switch)
                        </p>
                      )}
                    </div>

                    {/* Switch buttons overlays */}
                    {approvedCards.length > 1 && (
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={handlePrevCard}
                          className="p-1 rounded bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <ChevronLeft className="h-3 w-3" />
                        </button>
                        <button
                          onClick={handleNextCard}
                          className="p-1 rounded bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Card Chip and NFC */}
                  <div className="my-1.5 flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      {/* Simulated Chip */}
                      <div className="h-6 w-8 rounded bg-gradient-to-r from-emerald-500/20 via-emerald-500/40 to-emerald-400/20 border border-emerald-500/30" />
                      {/* NFC Symbol */}
                      <svg
                        className="h-4 w-4 text-white/20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5.67 1.5 1.5 1.5 1.5-.67 1.5-1.5zm-1-4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5.67 1.5 1.5 1.5 1.5-.67 1.5-1.5z" />
                      </svg>
                    </div>

                    {/* Card Balance Display directly on face! */}
                    <div className="text-right pr-1">
                      <p className="text-[8px] font-mono text-white/30 uppercase tracking-widest leading-none">
                        Card balance
                      </p>
                      <p className="text-sm font-mono font-bold text-emerald-400 mt-0.5">
                        $
                        {(
                          approvedCards[activeCardIndex].balance || 0
                        ).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Card Number */}
                  <div>
                    <p className="font-mono text-base font-medium tracking-[0.2em] text-white">
                      •••• •••• ••••{" "}
                      {approvedCards[activeCardIndex].cardNumber.slice(-4)}
                    </p>
                    <div className="mt-2.5 flex items-end justify-between">
                      <div>
                        <p className="text-[8px] font-mono uppercase tracking-wider text-white/30">
                          Card Holder
                        </p>
                        <p className="text-xs font-semibold tracking-wide text-white/80 leading-tight">
                          {approvedCards[activeCardIndex].cardHolder}
                        </p>
                      </div>
                      <div>
                        <p className="text-[8px] font-mono uppercase tracking-wider text-white/30">
                          Expiry
                        </p>
                        <p className="text-xs font-mono tracking-wide text-white/80 leading-tight">
                          {approvedCards[activeCardIndex].expiryDate}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Back of Card */}
                <div className="absolute inset-0 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  {/* Magnetic Strip */}
                  <div className="-mx-6 -mt-1 h-8 bg-black" />
                  <div className="mt-3 flex items-center justify-between">
                    <div className="w-3/4 rounded bg-white/5 border border-white/5 py-1 px-2">
                      <p className="font-mono text-[8px] italic tracking-wider text-white/30">
                        Authorized Signature
                      </p>
                    </div>
                    <div className="rounded bg-white px-2 py-0.5 text-right">
                      <p className="font-mono text-xs font-bold text-black">
                        {approvedCards[activeCardIndex].cvv}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[7.5px] leading-tight text-white/20">
                      This card is property of Apex Bank. System operations are
                      recorded in secure transaction ledgers.
                    </p>
                    <p className="mt-1 text-right font-mono text-[9px] font-bold text-emerald-500">
                      VISA PLATINUM
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Feedback Messages for Inline actions */}
          {applySuccess && (
            <div className="p-2.5 text-[10px] text-emerald-400 bg-emerald-950/20 rounded-xl border border-emerald-500/20 font-mono">
              {applySuccess}
            </div>
          )}
          {applyError && (
            <div className="p-2.5 text-[10px] text-rose-400 bg-rose-950/20 rounded-xl border border-rose-500/20 font-mono">
              {applyError}
            </div>
          )}
        </div>

        {/* Card 2: Main Checking Balance Display */}
        <div className="relative flex flex-col justify-between rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-xl overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none"></div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                  Checking Account
                </p>
                <p className="text-[10px] font-mono text-white/30">
                  Ledger • #{user.accountNo}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase text-emerald-500">
              Active
            </span>
          </div>

          <div className="relative z-10 my-4">
            <p className="text-[10px] text-white/40 uppercase tracking-widest mb-1">
              Total Available Balance
            </p>
            <h2 className="font-display text-4xl font-light tracking-tighter text-white">
              $
              {
                user.balance
                  .toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                  .split(".")[0]
              }
              <span className="text-emerald-500 text-2xl font-light">
                .
                {user.balance
                  .toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                  .split(".")[1] || "00"}
              </span>
            </h2>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/5 pt-3">
            <span className="flex items-center text-xs font-semibold text-emerald-500">
              <ArrowDownLeft className="mr-0.5 h-3.5 w-3.5 stroke-[2.5]" />
              Secure
            </span>
            <span className="text-[10px] text-white/40 uppercase font-mono">
              Fund via "Add Money"
            </span>
          </div>
        </div>

        {/* Card 3: Savings / High-Yield Locked DPS & Goals */}
        <div className="relative flex flex-col justify-between rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-xl overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none"></div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                <PiggyBank className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                  High-Yield Assets
                </p>
                <p className="text-[10px] font-mono text-white/30">
                  Fixed & Target Goals
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase text-emerald-500">
              7.5% APY
            </span>
          </div>

          <div className="relative z-10 my-4">
            <p className="text-[10px] text-white/40 uppercase tracking-widest mb-1">
              Total Locked Capital
            </p>
            <h2 className="font-display text-4xl font-light tracking-tighter text-white">
              $
              {
                user.savingsBalance
                  .toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                  .split(".")[0]
              }
              <span className="text-emerald-500 text-2xl font-light">
                .
                {user.savingsBalance
                  .toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                  .split(".")[1] || "00"}
              </span>
            </h2>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/5 pt-3">
            <span className="flex items-center text-xs font-semibold text-emerald-500">
              <Percent className="mr-0.5 h-3.5 w-3.5 stroke-[2.5]" />
              Compounded
            </span>
            <span className="text-[10px] text-white/40 uppercase font-mono">
              Credited daily to savings
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Load Money Panel for approved cards */}
      {approvedCards.length > 0 && (
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-5 shadow-xl animate-in slide-in-from-top-1 duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3 mb-4">
            <div>
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                Load Card Balance
              </h4>
              <p className="text-[10px] text-white/40 font-semibold">
                Transfer money instantly from your checking account to Visa Card
                ending in *{approvedCards[activeCardIndex].cardNumber.slice(-4)}
              </p>
            </div>
            <div className="text-xs font-mono text-white/50 bg-black/40 px-2.5 py-1 rounded-lg border border-white/5">
              Source checking:{" "}
              <span className="text-emerald-500 font-bold">
                ${user.balance.toLocaleString()}
              </span>
            </div>
          </div>

          <form
            onSubmit={handleLoadMoney}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="flex-1 relative">
              <span className="absolute top-2.5 left-3.5 font-mono text-xs text-white/30">
                $
              </span>
              <input
                type="number"
                step="0.01"
                required
                placeholder="Enter amount to load (e.g. 100)"
                value={loadAmount}
                onChange={(e) => setLoadAmount(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pl-8 pr-4 font-mono text-xs text-white outline-none focus:border-emerald-500/40"
              />
            </div>

            {/* Quick load shortcuts */}
            <div className="flex gap-1">
              {[50, 100, 250].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setLoadAmount(String(amt))}
                  className="px-2.5 py-1 text-[10px] font-mono rounded-lg border border-white/5 bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                >
                  +${amt}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={loadLoading || !loadAmount}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold disabled:opacity-40 transition-colors flex items-center justify-center space-x-1 cursor-pointer"
            >
              {loadLoading ? "Transferring..." : "Load Funds"}
            </button>
          </form>

          {loadSuccess && (
            <p className="mt-2 text-[10px] text-emerald-400 flex items-center space-x-1 font-mono">
              <ShieldCheck className="h-3 w-3" />
              <span>{loadSuccess}</span>
            </p>
          )}
          {loadError && (
            <p className="mt-2 text-[10px] text-rose-400 flex items-center space-x-1 font-mono">
              <AlertCircle className="h-3 w-3" />
              <span>{loadError}</span>
            </p>
          )}
        </div>
      )}

      {/* Quick Action Hub */}
      <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-xl">
        <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-white/40 mb-4 flex items-center space-x-2">
          <Activity className="h-4 w-4 text-emerald-500" />
          <span>Quick Operations</span>
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <button
            onClick={() => setView("send")}
            className="flex flex-col items-start justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-all hover:bg-white/10 group cursor-pointer"
          >
            <div className="mb-6 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-black group-hover:scale-105 transition-transform">
              <Send className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-semibold text-white block">
                Send Funds
              </span>
              <span className="text-[10px] text-white/40 block mt-0.5">
                Real-time bank wire
              </span>
            </div>
          </button>

          <button
            onClick={() => setView("add")}
            className="flex flex-col items-start justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-all hover:bg-white/10 group cursor-pointer"
          >
            <div className="mb-6 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-black group-hover:scale-105 transition-transform">
              <PlusCircle className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-semibold text-white block">
                Add Funds
              </span>
              <span className="text-[10px] text-white/40 block mt-0.5">
                Deposit via Card
              </span>
            </div>
          </button>

          <button
            onClick={() => setView("deposit")}
            className="flex flex-col items-start justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-all hover:bg-white/10 group cursor-pointer"
          >
            <div className="mb-6 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-black group-hover:scale-105 transition-transform">
              <PiggyBank className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-semibold text-white block">
                Deposits
              </span>
              <span className="text-[10px] text-white/40 block mt-0.5">
                DPS & Savings goal
              </span>
            </div>
          </button>

          <button
            onClick={() => setView("loans")}
            className="flex flex-col items-start justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-all hover:bg-white/10 group cursor-pointer"
          >
            <div className="mb-6 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-black group-hover:scale-105 transition-transform">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-semibold text-white block">
                Loans & Credit
              </span>
              <span className="text-[10px] text-white/40 block mt-0.5">
                Scoring clearance
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Grid of Chart & Transactions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Analytics Chart */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 lg:col-span-2 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Balance Analytics Trend
              </h3>
              <p className="text-[11px] text-white/40">
                Weekly progression mapping
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorBal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  stroke="#525252"
                  fontSize={10}
                  className="font-mono"
                />
                <YAxis stroke="#525252" fontSize={10} className="font-mono" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111111",
                    borderColor: "rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                  }}
                  labelStyle={{
                    color: "rgba(255,255,255,0.4)",
                    fontFamily: "monospace",
                    fontSize: "10px",
                  }}
                  itemStyle={{
                    color: "#10b981",
                    fontFamily: "monospace",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Balance"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorBal)"
                  strokeWidth={1.8}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions list */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                Activity Logs
              </h3>
              <button
                onClick={() => setView("send")}
                className="text-[10px] text-emerald-400 hover:underline"
              >
                View all
              </button>
            </div>

            {/* Simple transactions search */}
            <div className="relative mb-4">
              <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-white/30" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 py-1.5 pl-8 pr-3 text-xs text-white outline-none focus:border-emerald-500/40 font-sans"
              />
            </div>

            <div className="space-y-3.5 max-h-[170px] overflow-y-auto pr-1">
              {filteredTransactions.length === 0 ? (
                <p className="text-center text-white/20 text-xs py-8">
                  No matching logs found.
                </p>
              ) : (
                filteredTransactions.slice(0, 4).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                          tx.status === "pending"
                            ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                            : tx.type === "send"
                              ? "bg-rose-500/10 text-rose-500 border-rose-500/20"
                              : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                        }`}
                      >
                        {tx.type === "send" ? (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-white/80 line-clamp-1">
                          {tx.description}
                        </p>
                        <p className="text-[9px] font-mono text-white/30 mt-0.5">
                          {new Date(tx.date).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        tx.status === "pending"
                          ? "text-amber-500"
                          : tx.type === "send"
                            ? "text-rose-400"
                            : "text-emerald-400"
                      }`}
                    >
                      {tx.type === "send" ? "-" : "+"}$
                      {tx.amount.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-black/30 p-2.5 rounded-xl border border-white/5 mt-4 text-[9px] text-white/30 font-mono flex items-center space-x-2.5">
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-500 flex-shrink-0" />
            <span>
              Encrypted ledger synchronizations are validated across redundant
              NeonDB nodes.
            </span>
          </div>
        </div>
      </div>

      {/* Visa Application Modal */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111111] p-6 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none" />

            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <CreditCard className="h-5 w-5 text-emerald-500" />
              <span>Apply for Custom Visa® Card</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 mb-5 leading-relaxed">
              Configure your sandbox high-limit Visa card. Approval is routed to
              the administrative clearing desk.
            </p>

            <form onSubmit={handleApplyCardSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Card Configuration
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-black/40 border border-white/5">
                  <button
                    type="button"
                    onClick={() => setModalCardType("virtual")}
                    className={`py-2 text-center text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      modalCardType === "virtual"
                        ? "bg-emerald-500 text-black shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Virtual Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalCardType("physical")}
                    className={`py-2 text-center text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      modalCardType === "physical"
                        ? "bg-emerald-500 text-black shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Physical Metal
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Cardholder Name
                </label>
                <input
                  type="text"
                  required
                  value={modalCardHolder}
                  onChange={(e) => setModalCardHolder(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500/40"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={applyLoading}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {applyLoading
                    ? "Submitting Application..."
                    : "Apply & Route to Clearance"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsApplyModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
