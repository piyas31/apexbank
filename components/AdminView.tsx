'use client';

import React, { useState } from 'react';
import { 
  Users, 
  Wallet, 
  PiggyBank, 
  FileText, 
  ShieldAlert, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Lock, 
  Unlock, 
  PlusCircle, 
  Search,
  Landmark
} from 'lucide-react';
import { User, Loan, Deposit, BankingStats, VisaCard, Transaction } from '@/lib/types';

interface AdminViewProps {
  user: User;
  allUsers: User[];
  loans: Loan[];
  cards: VisaCard[];
  transactions: Transaction[];
  stats: BankingStats | null;
  onApproveLoan: (loanId: string, action: 'approve' | 'reject') => Promise<{ success: boolean; error?: string }>;
  onApproveCard: (cardId: string, action: 'approve' | 'reject') => Promise<{ success: boolean; error?: string }>;
  onApproveTransaction: (transactionId: string, action: 'approve' | 'reject') => Promise<{ success: boolean; error?: string }>;
  onUpdateUserStatus: (userId: string, status: 'active' | 'frozen') => Promise<{ success: boolean; error?: string }>;
  onCreateUser: (name: string, email: string) => Promise<{ success: boolean; error?: string }>;
  refreshData: () => void;
}

export default function AdminView({ 
  user, 
  allUsers, 
  loans, 
  cards,
  transactions,
  stats, 
  onApproveLoan, 
  onApproveCard,
  onApproveTransaction,
  onUpdateUserStatus,
  onCreateUser,
  refreshData 
}: AdminViewProps) {
  // Add User Form State
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Tab State for approvals center
  const [activeTab, setActiveTab] = useState<'loans' | 'cards' | 'transfers'>('loans');

  // Filter pending lists
  const pendingLoans = loans.filter(l => l.status === 'pending');
  const pendingCards = cards.filter(c => c.status === 'pending');
  const pendingTransfers = transactions.filter(t => t.status === 'pending' && t.type === 'send');

  // Filter regular users for listing
  const customers = allUsers.filter(u => u.role !== 'admin' && (
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.accountNo.includes(searchQuery)
  ));

  const handleLoanAction = async (loanId: string, action: 'approve' | 'reject') => {
    setActionLoading(loanId + '_' + action);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await onApproveLoan(loanId, action);
      if (res.success) {
        setSuccessMsg(`Loan was successfully ${action === 'approve' ? 'approved & disbursed' : 'rejected'}.`);
        refreshData();
      } else {
        setErrorMsg(res.error || 'Failed to complete credit action.');
      }
    } catch (e) {
      setErrorMsg('Clearing house error.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCardAction = async (cardId: string, action: 'approve' | 'reject') => {
    setActionLoading(cardId + '_' + action);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await onApproveCard(cardId, action);
      if (res.success) {
        setSuccessMsg(`Visa Card application successfully ${action === 'approve' ? 'approved & activated' : 'rejected'}.`);
        refreshData();
      } else {
        setErrorMsg(res.error || 'Failed to complete card action.');
      }
    } catch (e) {
      setErrorMsg('Card gateway offline.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleTransferAction = async (txId: string, action: 'approve' | 'reject') => {
    setActionLoading(txId + '_' + action);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await onApproveTransaction(txId, action);
      if (res.success) {
        setSuccessMsg(`Large transfer was successfully ${action === 'approve' ? 'completed & routed' : 'returned to sender'}.`);
        refreshData();
      } else {
        setErrorMsg(res.error || 'Failed to authorize transfer.');
      }
    } catch (e) {
      setErrorMsg('Transfer clearance error.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUserFreeze = async (userId: string, currentStatus: 'active' | 'frozen') => {
    const targetStatus = currentStatus === 'active' ? 'frozen' : 'active';
    setActionLoading(userId + '_freeze');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await onUpdateUserStatus(userId, targetStatus);
      if (res.success) {
        setSuccessMsg(`Account status successfully updated to ${targetStatus.toUpperCase()}.`);
        refreshData();
      } else {
        setErrorMsg(res.error || 'Failed to update status.');
      }
    } catch (e) {
      setErrorMsg('Failed to update status.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!newUserName || !newUserEmail) {
      setErrorMsg('Name and Email are required.');
      return;
    }

    setFormLoading(true);
    try {
      const res = await onCreateUser(newUserName, newUserEmail);
      if (res.success) {
        setSuccessMsg(`Customer account provisioned successfully!`);
        setNewUserName('');
        setNewUserEmail('');
        refreshData();
      } else {
        setErrorMsg(res.error || 'Failed to create user account.');
      }
    } catch (err: any) {
      setErrorMsg('Error creating account.');
    } finally {
      setFormLoading(false);
    }
  };

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl text-center py-16">
        <ShieldAlert className="h-16 w-16 text-rose-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white">Unauthorized Control Access</h2>
        <p className="text-slate-400 mt-2 text-sm">Your security level is insufficient to access these vaults.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      
      {/* Alerts */}
      {errorMsg && (
        <div className="flex items-center space-x-2.5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-xs font-medium text-rose-300">
          <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center space-x-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs font-medium text-emerald-300">
          <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Stats Board */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Liquidity */}
          <div className="rounded-3xl border border-white/5 bg-[#111111] p-5 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between text-white/40 text-xs">
              <span>System Liquidity Pool</span>
              <Landmark className="h-4.5 w-4.5 text-emerald-500" />
            </div>
            <p className="text-xl font-bold font-mono text-white mt-2">
              ${stats.systemLiquidity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <span className="text-[10px] text-white/30 block mt-1">Audit status: Cleared</span>
          </div>

          {/* Active Users */}
          <div className="rounded-3xl border border-white/5 bg-[#111111] p-5 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between text-white/40 text-xs">
              <span>Registered Accounts</span>
              <Users className="h-4.5 w-4.5 text-emerald-500" />
            </div>
            <p className="text-xl font-bold font-mono text-white mt-2">
              {stats.totalUsers} Active
            </p>
            <span className="text-[10px] text-white/30 block mt-1">Single tenant sandbox</span>
          </div>

          {/* Deposits Locked */}
          <div className="rounded-3xl border border-white/5 bg-[#111111] p-5 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between text-white/40 text-xs">
              <span>Total Assets Held (FDs)</span>
              <PiggyBank className="h-4.5 w-4.5 text-emerald-500" />
            </div>
            <p className="text-xl font-bold font-mono text-white mt-2">
              ${stats.totalDeposits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <span className="text-[10px] text-white/30 block mt-1">Guaranteed interest accruals</span>
          </div>

          {/* Outstanding Loans */}
          <div className="rounded-3xl border border-white/5 bg-[#111111] p-5 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between text-white/40 text-xs">
              <span>Active Outstanding Debt</span>
              <FileText className="h-4.5 w-4.5 text-emerald-500" />
            </div>
            <p className="text-xl font-bold font-mono text-white mt-2">
              ${stats.totalLoans.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <span className="text-[10px] text-white/30 block mt-1">Average interest yields: 8.5%</span>
          </div>
        </div>
      )}

      {/* Authorization Control Center */}
      <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-4 mb-5 gap-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <ShieldAlert className="h-4.5 w-4.5 text-emerald-500" />
            <span>Institutional Clearing & Authorizations</span>
          </h3>

          {/* Sub Tab Navigation */}
          <div className="flex rounded-lg bg-black/40 p-1 border border-white/5 text-xs font-mono">
            <button
              onClick={() => setActiveTab('loans')}
              className={`px-3 py-1.5 rounded-md transition-all font-semibold ${
                activeTab === 'loans' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Credit Lines ({pendingLoans.length})
            </button>
            <button
              onClick={() => setActiveTab('cards')}
              className={`px-3 py-1.5 rounded-md transition-all font-semibold ${
                activeTab === 'cards' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Visa Cards ({pendingCards.length})
            </button>
            <button
              onClick={() => setActiveTab('transfers')}
              className={`px-3 py-1.5 rounded-md transition-all font-semibold ${
                activeTab === 'transfers' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Large Transfers ({pendingTransfers.length})
            </button>
          </div>
        </div>

        {/* Tab content */}
        {activeTab === 'loans' && (
          <div>
            {pendingLoans.length === 0 ? (
              <div className="py-8 text-center text-white/30 text-xs">
                All credit line loan applications resolved. No active queues.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {pendingLoans.map((loan) => (
                  <div key={loan.id} className="rounded-2xl border border-white/10 bg-black/40 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-xs font-bold text-white/80">{loan.userName || 'Customer'}</p>
                          <p className="text-[9px] font-mono text-white/30">ID: {loan.id.slice(-6)}</p>
                        </div>
                        <span className="text-xs font-mono font-bold text-emerald-500">${loan.amount.toLocaleString()}</span>
                      </div>
                      <p className="text-[10px] text-white/60 bg-black/40 p-2.5 rounded-xl border border-white/5 mb-3.5 italic leading-relaxed">
                        "{loan.purpose}"
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-white/40 mb-4 font-mono">
                        <div>Term: <span className="font-semibold text-white/70">{loan.termMonths} Mos</span></div>
                        <div>Rate: <span className="font-semibold text-white/70">{loan.interestRate}% APY</span></div>
                      </div>
                    </div>

                    <div className="flex gap-2.5 border-t border-white/5 pt-3.5">
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => handleLoanAction(loan.id, 'approve')}
                        className="flex-1 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold transition-all disabled:opacity-40"
                      >
                        {actionLoading === loan.id + '_approve' ? 'Approving...' : 'Approve & Disburse'}
                      </button>
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => handleLoanAction(loan.id, 'reject')}
                        className="py-1.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 text-xs font-semibold border border-white/10 transition-all disabled:opacity-40"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'cards' && (
          <div>
            {pendingCards.length === 0 ? (
              <div className="py-8 text-center text-white/30 text-xs">
                All Visa card requests resolved. No active queues.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {pendingCards.map((card) => (
                  <div key={card.id} className="rounded-2xl border border-white/10 bg-black/40 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-xs font-bold text-white/80">{card.cardHolder}</p>
                          <p className="text-[9px] font-mono text-white/30">ID: {card.id.slice(-6)}</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          {card.cardType}
                        </span>
                      </div>
                      <div className="bg-black/40 p-3 rounded-xl border border-white/5 mb-4 text-xs font-mono space-y-1">
                        <p className="text-[10px] text-white/30">PROPOSED DETAILS</p>
                        <p className="text-white tracking-widest">•••• •••• •••• {card.cardNumber.slice(-4)}</p>
                        <p className="text-slate-400 text-[10px]">CVV: {card.cvv} | Exp: {card.expiryDate}</p>
                      </div>
                    </div>

                    <div className="flex gap-2.5 border-t border-white/5 pt-3.5">
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => handleCardAction(card.id, 'approve')}
                        className="flex-1 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold transition-all disabled:opacity-40"
                      >
                        {actionLoading === card.id + '_approve' ? 'Activating...' : 'Approve & Activate'}
                      </button>
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => handleCardAction(card.id, 'reject')}
                        className="py-1.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 text-xs font-semibold border border-white/10 transition-all disabled:opacity-40"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'transfers' && (
          <div>
            {pendingTransfers.length === 0 ? (
              <div className="py-8 text-center text-white/30 text-xs">
                All high-value transaction holds resolved. No active security holds.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {pendingTransfers.map((tx) => (
                  <div key={tx.id} className="rounded-2xl border border-white/10 bg-black/40 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-xs font-bold text-white/80">Sender ID: {tx.userId.slice(-6)}</p>
                          <p className="text-[9px] font-mono text-white/30">Ref: {tx.id.slice(-6)}</p>
                        </div>
                        <span className="text-xs font-mono font-bold text-rose-400">${tx.amount.toLocaleString()}</span>
                      </div>
                      
                      <div className="bg-black/40 p-3 rounded-xl border border-white/5 mb-4 text-[11px] leading-relaxed space-y-1 text-slate-300">
                        <p><strong className="text-white">To Recipient Account:</strong> {tx.recipientAccount}</p>
                        <p><strong className="text-white">Recipient Name:</strong> {tx.recipientName}</p>
                        {tx.reference && <p><strong className="text-white">Memo/Ref:</strong> {tx.reference}</p>}
                        <p className="text-[10px] text-amber-400/80 font-mono mt-1">⚠️ Security hold active: Large fund clearance threshold exceeded.</p>
                      </div>
                    </div>

                    <div className="flex gap-2.5 border-t border-white/5 pt-3.5">
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => handleTransferAction(tx.id, 'approve')}
                        className="flex-1 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold transition-all disabled:opacity-40"
                      >
                        {actionLoading === tx.id + '_approve' ? 'Clearing...' : 'Approve Transfer'}
                      </button>
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => handleTransferAction(tx.id, 'reject')}
                        className="py-1.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold border border-rose-500/20 transition-all disabled:opacity-40"
                      >
                        Reject & Refund
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Customer Directory & Add Customer Form Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Left 2 Cols: User Directory */}
        <div className="lg:col-span-2 rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-white/5 pb-3 mb-4 gap-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Users className="h-4.5 w-4.5 text-emerald-500" />
              <span>Customer Registrations Ledger</span>
            </h3>
            
            {/* Search */}
            <div className="relative max-w-xs">
              <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-white/30" />
              <input
                type="text"
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-lg border border-white/10 bg-black/40 py-1.5 pl-8 pr-3.5 text-xs text-white outline-none focus:border-emerald-500/40 w-full"
              />
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/5 text-white/40 font-semibold">
                  <th className="py-2.5">Name/Account</th>
                  <th className="py-2.5">Checking Bal</th>
                  <th className="py-2.5">Savings Bal</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {customers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3">
                      <p className="font-semibold text-white/80 leading-tight">{cust.name}</p>
                      <p className="text-[10px] font-mono text-white/40 leading-none mt-0.5">{cust.email} • #{cust.accountNo}</p>
                    </td>
                    <td className="py-3 font-mono text-white/70 font-semibold">${cust.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    <td className="py-3 font-mono text-white/50">${cust.savingsBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    <td className="py-3">
                      <span className={`inline-block rounded px-2 py-0.5 text-[9px] font-bold font-mono tracking-wide ${
                        cust.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {cust.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => handleUserFreeze(cust.id, cust.status)}
                        className={`p-1.5 rounded-lg hover:bg-white/5 transition-colors ${
                          cust.status === 'active' ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                        title={cust.status === 'active' ? 'Freeze Account' : 'Unfreeze Account'}
                      >
                        {cust.status === 'active' ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Col: Add Customer */}
        <div className="rounded-3xl border border-white/5 bg-[#111111] p-6 shadow-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white border-b border-white/5 pb-3 mb-4 flex items-center space-x-1.5">
              <PlusCircle className="h-4.5 w-4.5 text-emerald-500" />
              <span>Provision Checking Account</span>
            </h3>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-white/60">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 px-3 text-xs text-white outline-none focus:border-emerald-500/40"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-white/60">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. john@domain.com"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 px-3 text-xs text-white outline-none focus:border-emerald-500/40"
                />
              </div>

              {/* Accounts are created with an initial balance of 0.00 by default */}

              <button
                type="submit"
                disabled={formLoading}
                className="w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-all disabled:opacity-50"
              >
                {formLoading ? 'Provisioning Vault...' : 'Create Account Ledger'}
              </button>
            </form>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-white/5 mt-4 text-[9px] text-white/30 font-mono">
            <p>Vault routing uses randomly compiled routing hashes. Auto-checks duplicate routing collisions before clearing.</p>
          </div>
        </div>

      </div>

    </div>
  );
}
