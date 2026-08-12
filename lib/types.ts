export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  balance: number;
  savingsBalance: number;
  accountNo: string;
  status: 'active' | 'frozen';
  createdAt: string;
  password?: string; // Credentials field for login
}

export type TransactionType = 'send' | 'add' | 'deposit' | 'loan_disburse' | 'loan_repay' | 'bill_pay';

export interface Transaction {
  id: string;
  userId: string;
  senderName?: string;
  recipientName?: string;
  recipientAccount?: string;
  type: TransactionType;
  amount: number;
  description: string;
  reference?: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  transferChannel?: string;
  bankName?: string;
}

export interface VisaCard {
  id: string;
  userId: string;
  userName?: string;
  cardType: 'virtual' | 'physical';
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
  status: 'pending' | 'approved' | 'rejected';
  balance: number;
  createdAt: string;
}

export interface Bill {
  id: string;
  userId: string;
  provider: string; // e.g., electricity, internet, gas, water
  accountNo: string;
  amount: number;
  status: 'paid';
  date: string;
}

export interface Deposit {
  id: string;
  userId: string;
  type: 'fixed' | 'savings_goal';
  amount: number;
  targetAmount?: number; // Only for savings goals
  interestRate: number; // e.g. 6.5 for 6.5%
  termMonths: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'matured' | 'withdrawn';
}

export interface Loan {
  id: string;
  userId: string;
  userName?: string;
  amount: number;
  termMonths: number;
  interestRate: number;
  monthlyInstallment: number;
  remainingAmount: number;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  date: string;
}

export interface BankingStats {
  totalUsers: number;
  totalDeposits: number;
  totalLoans: number;
  systemLiquidity: number;
}
