'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  RefreshCw, 
  Landmark, 
  Activity, 
  HelpCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import LandingView from '@/components/LandingView';
import DashboardView from '@/components/DashboardView';
import SendMoneyView from '@/components/SendMoneyView';
import AddMoneyView from '@/components/AddMoneyView';
import DepositsView from '@/components/DepositsView';
import LoansView from '@/components/LoansView';
import AdminView from '@/components/AdminView';
import AuthView from '@/components/AuthView';
import CardsView from '@/components/CardsView';
import BillsView from '@/components/BillsView';
import { User, Transaction, Deposit, Loan, VisaCard, Bill, BankingStats } from '@/lib/types';

export default function App() {
  // Core State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [cards, setCards] = useState<VisaCard[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [stats, setStats] = useState<BankingStats | null>(null);
  
  // App Config & UI State
  const [isRealDB, setIsRealDB] = useState(false);
  const [currentView, setView] = useState<string>('landing');
  const [appLoading, setAppLoading] = useState(true);
  const [backgroundSyncing, setBackgroundSyncing] = useState(false);

  // Core Data Fetcher
  const fetchAllData = async (isInitial = false) => {
    if (isInitial) setAppLoading(true);
    else setBackgroundSyncing(true);

    try {
      // 1. Fetch Current User
      const userRes = await fetch('/api/auth/me');
      if (!userRes.ok) throw new Error('Could not establish secure session.');
      const userData = await userRes.json();
      setIsRealDB(userData.isRealDB);
      
      if (!userData.user) {
        setCurrentUser(null);
        setAppLoading(false);
        setBackgroundSyncing(false);
        return;
      }
      
      setCurrentUser(userData.user);

      // 2. Fetch Transactions
      const txsRes = await fetch('/api/transactions');
      if (txsRes.ok) {
        const txsData = await txsRes.json();
        setTransactions(txsData.transactions);
      }

      // 3. Fetch Deposits
      const depsRes = await fetch('/api/deposits');
      if (depsRes.ok) {
        const depsData = await depsRes.json();
        setDeposits(depsData.deposits);
      }

      // 4. Fetch Loans
      const loansRes = await fetch('/api/loans');
      if (loansRes.ok) {
        const loansData = await loansRes.json();
        setLoans(loansData.loans);
      }

      // 5. Fetch Cards
      const cardsRes = await fetch('/api/cards');
      if (cardsRes.ok) {
        const cardsData = await cardsRes.json();
        setCards(cardsData.cards);
      }

      // 6. Fetch Bills
      const billsRes = await fetch('/api/bills');
      if (billsRes.ok) {
        const billsData = await billsRes.json();
        setBills(billsData.bills);
      }

      // 7. If admin, fetch all users and stats
      if (userData.user.role === 'admin') {
        const allUsersRes = await fetch('/api/users');
        if (allUsersRes.ok) {
          const allUsersData = await allUsersRes.json();
          setAllUsers(allUsersData.users);
        }

        const statsRes = await fetch('/api/stats');
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData.stats);
        }
      } else {
        // Fetch users but filter for general switching simulations
        const allUsersRes = await fetch('/api/users');
        if (allUsersRes.ok) {
          const allUsersData = await allUsersRes.json();
          setAllUsers(allUsersData.users);
        } else {
          // Fallback user directory in simulator header
          setAllUsers([
            userData.user,
            { id: 'usr_admin', name: 'System Administrator', email: 'admin@apexbank.com', role: 'admin', balance: 5000000, savingsBalance: 1250000, accountNo: '1000010000', status: 'active', createdAt: '' }
          ]);
        }
      }
    } catch (err) {
      console.error('Core clearing network sync failed', err);
    } finally {
      setAppLoading(false);
      setBackgroundSyncing(false);
    }
  };

  // Mount Trigger
  useEffect(() => {
    fetchAllData(true);
  }, []);

  // Sync on View changes to ensure freshest ledger states
  useEffect(() => {
    if (currentUser) {
      fetchAllData(false);
    }
  }, [currentView]);

  // --- API OPERATIONS WRAPPER ---

  // Switch Active Session
  const onSwitchUser = async (userId: string) => {
    try {
      const res = await fetch('/api/auth/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setView('dashboard'); // Always push back to dashboard on profile switch
        await fetchAllData(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Sign out completely
  const onLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        setCurrentUser(null);
        setView('dashboard');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Transfer regular funds
  const onTransfer = async (
    recipientAcc: string, 
    amount: number, 
    reference: string, 
    description?: string, 
    transferChannel?: string, 
    bankName?: string, 
    recipientName?: string
  ) => {
    try {
      const res = await fetch('/api/transactions/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          recipientAccount: recipientAcc, 
          amount, 
          reference, 
          description, 
          transferChannel, 
          bankName, 
          recipientName 
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (err: any) {
      return { success: false, error: 'Network failure. Transaction aborted.' };
    }
  };

  // Add Money (Simulated Visa/MC clearing)
  const onAddMoney = async (amount: number, sourceCard: string, cardType: string) => {
    try {
      const res = await fetch('/api/transactions/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, sourceCard, cardType })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Gateway processing error.' };
    }
  };

  // Open Deposit DPS / FD
  const onCreateDeposit = async (type: 'fixed' | 'savings_goal', amount: number, termMonths: number, targetAmount?: number) => {
    try {
      const res = await fetch('/api/deposits/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, amount, termMonths, targetAmount })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Asset generation failure.' };
    }
  };

  // Liquidate Deposit Certificate
  const onWithdrawDeposit = async (depositId: string) => {
    try {
      const res = await fetch('/api/deposits/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ depositId })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { 
          success: true, 
          payout: data.payout, 
          interestEarned: data.interestEarned 
        };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Liquidator network offline.' };
    }
  };

  // Apply for Credit line (Loan)
  const onApplyLoan = async (amount: number, termMonths: number, purpose: string) => {
    try {
      const res = await fetch('/api/loans/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, termMonths, purpose })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true, loan: data.loan };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Credit desk offline.' };
    }
  };

  // Repay Loan installment
  const onRepayLoan = async (loanId: string, amount: number) => {
    try {
      const res = await fetch('/api/loans/repay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loanId, amount })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Clearing processor error.' };
    }
  };

  // Admin: Approve/Reject Credit queue
  const onApproveLoan = async (loanId: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch('/api/loans/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loanId, action })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Approval queue offline.' };
    }
  };

  // Admin: Approve/Reject Custom Visa Cards
  const onApproveCard = async (cardId: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch('/api/cards/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardId, action })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Card gateway offline.' };
    }
  };

  // Admin: Approve/Reject pending high-value holds
  const onApproveTransaction = async (transactionId: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch('/api/transactions/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId, action })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Transactions hold desk offline.' };
    }
  };

  // Admin: Freeze/Unfreeze Client statuses
  const onUpdateUserStatus = async (userId: string, status: 'active' | 'frozen') => {
    try {
      const res = await fetch('/api/users/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Vault locks offline.' };
    }
  };

  // Admin: Provision Brand New User profile
  const onCreateUser = async (name: string, email: string) => {
    try {
      const res = await fetch('/api/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAllData(false);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Account provisioner offline.' };
    }
  };

  // Render Loader Splash
  if (appLoading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 font-sans">
        <div className="relative flex flex-col items-center">
          {/* Glowing Aura */}
          <div className="absolute h-24 w-24 animate-pulse rounded-full bg-emerald-500/20 blur-xl" />
          
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/15 animate-bounce">
            <Landmark className="h-7 w-7 stroke-[2.2]" />
          </div>

          <h1 className="mt-6 font-display text-xl font-extrabold tracking-tight text-white uppercase">
            Apex<span className="text-emerald-400">Bank</span>
          </h1>
          <p className="mt-1.5 font-mono text-[10px] tracking-widest text-slate-500 uppercase">
            Establishing Secure Clearing Channels...
          </p>

          <div className="mt-6 h-1 w-24 overflow-hidden rounded-full bg-slate-900 border border-slate-900">
            <div className="h-full w-12 animate-[shimmer_1.5s_infinite] rounded-full bg-emerald-500" style={{
              animationName: 'shimmer',
              animationDuration: '1.5s',
              animationIterationCount: 'infinite'
            }} />
          </div>
        </div>

        {/* CSS Keyframes for shimmer in TSX */}
        <style>{`
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(200%); }
          }
        `}</style>
      </div>
    );
  }

  // Active view router mapping
  const renderView = () => {
    // 1. Unauthenticated / Common views
    switch (currentView) {
      case 'landing':
        return (
          <LandingView 
            user={currentUser} 
            setView={setView} 
            isRealDB={isRealDB} 
          />
        );
      case 'login':
        if (currentUser) {
          setView('dashboard');
          return null;
        }
        return (
          <AuthView 
            key="login"
            isRealDB={isRealDB}
            initialTab="login"
            onAuthSuccess={async () => {
              await fetchAllData(false);
              setView('dashboard');
            }} 
          />
        );
      case 'register':
        if (currentUser) {
          setView('dashboard');
          return null;
        }
        return (
          <AuthView 
            key="register"
            isRealDB={isRealDB}
            initialTab="register"
            onAuthSuccess={async () => {
              await fetchAllData(false);
              setView('dashboard');
            }} 
          />
        );
    }

    // 2. Authenticated-only views - if not logged in, force fallback to landing page
    if (!currentUser) {
      setView('landing');
      return null;
    }

    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView 
            user={currentUser} 
            transactions={transactions} 
            setView={setView} 
            cards={cards}
            refreshData={() => fetchAllData(false)}
          />
        );
      case 'cards':
        return (
          <CardsView 
            user={currentUser} 
          />
        );
      case 'bills':
        return (
          <BillsView 
            user={currentUser} 
            refreshData={() => fetchAllData(false)} 
          />
        );
      case 'send':
        return (
          <SendMoneyView 
            user={currentUser} 
            allUsers={allUsers} 
            onTransfer={onTransfer} 
          />
        );
      case 'add':
        return (
          <AddMoneyView 
            user={currentUser} 
            onAddMoney={onAddMoney} 
          />
        );
      case 'deposit':
        return (
          <DepositsView 
            user={currentUser} 
            deposits={deposits} 
            onCreateDeposit={onCreateDeposit} 
            onWithdrawDeposit={onWithdrawDeposit} 
          />
        );
      case 'loans':
        return (
          <LoansView 
            user={currentUser} 
            loans={loans} 
            onApplyLoan={onApplyLoan} 
            onRepayLoan={onRepayLoan} 
          />
        );
      case 'admin':
        return (
          <AdminView 
            user={currentUser} 
            allUsers={allUsers} 
            loans={loans} 
            cards={cards}
            transactions={transactions}
            stats={stats} 
            onApproveLoan={onApproveLoan} 
            onApproveCard={onApproveCard}
            onApproveTransaction={onApproveTransaction}
            onUpdateUserStatus={onUpdateUserStatus} 
            onCreateUser={onCreateUser} 
            refreshData={() => fetchAllData(false)} 
          />
        );
      default:
        return <div className="text-center py-12 text-slate-500">View not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans">
      
      {/* Navigation */}
      <Navbar 
        user={currentUser} 
        allUsers={allUsers} 
        onSwitchUser={onSwitchUser} 
        onLogout={onLogout}
        currentView={currentView} 
        setView={setView} 
        isRealDB={isRealDB} 
      />

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Syncing Indicators */}
        {backgroundSyncing && (
          <div className="fixed bottom-4 right-4 z-50 flex items-center space-x-1.5 rounded-full bg-slate-900 border border-slate-800 px-3 py-1.5 shadow-lg shadow-black/40 text-[10px] text-slate-400 font-mono">
            <RefreshCw className="h-3 w-3 animate-spin text-emerald-400" />
            <span>Syncing Ledger...</span>
          </div>
        )}

        {/* Warning if Frozen */}
        {currentUser && currentUser.status === 'frozen' && (
          <div className="mb-6 flex items-center space-x-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs font-medium text-rose-300 shadow-lg shadow-rose-950/20">
            <ShieldAlert className="h-5 w-5 text-rose-400 flex-shrink-0" />
            <div>
              <p className="font-bold">Vault Locked Account Frozen</p>
              <p className="text-[10px] text-rose-400/80 mt-0.5">
                The banking authority has restricted your account from active disbursements and wire outflows. Clear outstanding balances or contact administrator to restore active clearance.
              </p>
            </div>
          </div>
        )}

        {/* Active Content view */}
        {renderView()}

      </main>

      {/* Footer Details */}
      <footer className="mx-auto max-w-7xl border-t border-slate-900 px-4 py-6 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3.5">
        <div className="flex items-center space-x-2 text-slate-600 text-xs font-mono">
          <Landmark className="h-3.5 w-3.5" />
          <span>Apex Bank Institutional Systems • 2026 Sandbox Standard</span>
        </div>

        <div className="flex items-center space-x-1.5 text-[10px] font-mono text-slate-500">
          <span className={`inline-block h-2 w-2 rounded-full ${isRealDB ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          <span>{isRealDB ? 'Neon PostgreSQL Online (Production Channels)' : 'Resilient File Data-Store Active (Development Preview Mode)'}</span>
        </div>
      </footer>

    </div>
  );
}
