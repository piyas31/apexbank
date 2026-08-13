import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq } from 'drizzle-orm';
import * as schema from './schema';
import { User, Transaction, Deposit, Loan, BankingStats, VisaCard, Bill } from '../types';

if (!process.env.DATABASE_URL) {
  throw new Error('❌ DATABASE_URL is not set. Cannot start without a database connection.');
}

const rawSql = neon(process.env.DATABASE_URL);
const db = drizzle(rawSql, { schema });

console.log('⚡ Connected to Neon DB PostgreSQL via Drizzle ORM!');

const defaultUsers: User[] = [
  {
    id: 'usr_admin', name: 'System Administrator', email: 'admin@apexbank.com',
    role: 'admin', balance: 5000000.00, savingsBalance: 1250000.00,
    accountNo: '1000010000', status: 'active',
    createdAt: new Date('2026-01-01T00:00:00Z').toISOString(), password: 'admin'
  },
  {
    id: 'usr_piyas', name: 'Piyas Reza', email: 'piyasreza244@gmail.com',
    role: 'user', balance: 45250.75, savingsBalance: 18500.00,
    accountNo: '1001021234', status: 'active',
    createdAt: new Date('2026-05-15T10:30:00Z').toISOString(), password: 'piyas'
  },
  {
    id: 'usr_sarah', name: 'Sarah Jenkins', email: 'sarah@bank.com',
    role: 'user', balance: 8900.50, savingsBalance: 3200.00,
    accountNo: '1001035678', status: 'active',
    createdAt: new Date('2026-06-01T14:20:00Z').toISOString(), password: 'sarah'
  }
];

const defaultTransactions: Transaction[] = [
  {
    id: 'tx_1', userId: 'usr_piyas', type: 'add', amount: 10000,
    description: 'Deposited via Visa Card ending 4321',
    date: new Date('2026-07-10T11:00:00Z').toISOString(), status: 'completed'
  },
  {
    id: 'tx_2', userId: 'usr_piyas', type: 'send', amount: 1500,
    recipientName: 'Sarah Jenkins', recipientAccount: '1001035678',
    description: 'Fund Transfer to Sarah', reference: 'Dinner bill split',
    date: new Date('2026-07-12T19:30:00Z').toISOString(), status: 'completed'
  },
  {
    id: 'tx_3', userId: 'usr_sarah', type: 'add', amount: 1500,
    senderName: 'Piyas Reza', description: 'Received transfer from Piyas Reza',
    reference: 'Dinner bill split',
    date: new Date('2026-07-12T19:30:00Z').toISOString(), status: 'completed'
  },
  {
    id: 'tx_4', userId: 'usr_piyas', type: 'deposit', amount: 5000,
    description: 'Transferred to High-Yield Fixed Term Deposit',
    date: new Date('2026-07-14T09:15:00Z').toISOString(), status: 'completed'
  }
];

const defaultDeposits: Deposit[] = [
  {
    id: 'dep_1', userId: 'usr_piyas', type: 'fixed', amount: 5000,
    interestRate: 7.5, termMonths: 12,
    startDate: new Date('2026-07-14T09:15:00Z').toISOString(),
    endDate: new Date('2027-07-14T09:15:00Z').toISOString(), status: 'active'
  },
  {
    id: 'dep_2', userId: 'usr_piyas', type: 'savings_goal', amount: 2000,
    targetAmount: 10000, interestRate: 4.5, termMonths: 6,
    startDate: new Date('2026-06-20T08:00:00Z').toISOString(),
    endDate: new Date('2026-12-20T08:00:00Z').toISOString(), status: 'active'
  }
];

const defaultLoans: Loan[] = [
  {
    id: 'loan_1', userId: 'usr_piyas', userName: 'Piyas Reza', amount: 15000,
    termMonths: 24, interestRate: 8.5, monthlyInstallment: 681.82,
    remainingAmount: 15000, purpose: 'Home renovation and tech setup upgrade',
    status: 'approved', date: new Date('2026-07-05T15:45:00Z').toISOString()
  },
  {
    id: 'loan_2', userId: 'usr_sarah', userName: 'Sarah Jenkins', amount: 5000,
    termMonths: 12, interestRate: 9.0, monthlyInstallment: 437.50,
    remainingAmount: 5000, purpose: 'Personal medical expenses',
    status: 'pending', date: new Date('2026-07-16T10:00:00Z').toISOString()
  }
];

let initPromise: Promise<void> | null = null;

async function initializeDatabase() {
  console.log('🔄 Checking and initializing database tables on Neon...');

  await rawSql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'user', balance DOUBLE PRECISION NOT NULL DEFAULT 0.0,
      savings_balance DOUBLE PRECISION NOT NULL DEFAULT 0.0,
      account_no VARCHAR(20) NOT NULL UNIQUE, status TEXT NOT NULL DEFAULT 'active',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(), password TEXT NOT NULL DEFAULT 'piyas'
    )`;

  await rawSql`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      recipient_account VARCHAR(20), type TEXT NOT NULL, amount DOUBLE PRECISION NOT NULL,
      description TEXT NOT NULL, reference TEXT, date TIMESTAMP NOT NULL DEFAULT NOW(),
      status TEXT NOT NULL DEFAULT 'completed'
    )`;

  await rawSql`
    CREATE TABLE IF NOT EXISTS deposits (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL, amount DOUBLE PRECISION NOT NULL, target_amount DOUBLE PRECISION,
      interest_rate DOUBLE PRECISION NOT NULL, term_months DOUBLE PRECISION NOT NULL,
      start_date TIMESTAMP NOT NULL DEFAULT NOW(), end_date TIMESTAMP NOT NULL,
      status TEXT NOT NULL DEFAULT 'active'
    )`;

  await rawSql`
    CREATE TABLE IF NOT EXISTS loans (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      amount DOUBLE PRECISION NOT NULL, term_months DOUBLE PRECISION NOT NULL,
      interest_rate DOUBLE PRECISION NOT NULL, monthly_installment DOUBLE PRECISION NOT NULL,
      remaining_amount DOUBLE PRECISION NOT NULL, purpose TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending', date TIMESTAMP NOT NULL DEFAULT NOW()
    )`;

  await rawSql`
    CREATE TABLE IF NOT EXISTS cards (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      card_type TEXT NOT NULL, card_holder_name TEXT NOT NULL,
      card_number VARCHAR(20) NOT NULL, expiry_date VARCHAR(5) NOT NULL,
      cvv VARCHAR(4) NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )`;

  await rawSql`
    CREATE TABLE IF NOT EXISTS bills (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      biller_name TEXT NOT NULL, bill_type TEXT NOT NULL,
      account_number VARCHAR(50) NOT NULL, amount DOUBLE PRECISION NOT NULL,
      date TIMESTAMP NOT NULL DEFAULT NOW(), status TEXT NOT NULL DEFAULT 'pending'
    )`;

  console.log('✅ Database tables verified/initialized successfully!');

  const userCountResult = await rawSql`SELECT COUNT(*) FROM users`;
  const count = parseInt(userCountResult[0].count, 10);
  if (count === 0) {
    console.log('🌱 Seeding initial mock data to Neon DB...');
    for (const u of defaultUsers) {
      await rawSql`
        INSERT INTO users (id, name, email, role, balance, savings_balance, account_no, status, created_at, password)
        VALUES (${u.id}, ${u.name}, ${u.email.toLowerCase().trim()}, ${u.role}, ${u.balance}, ${u.savingsBalance}, ${u.accountNo}, ${u.status}, ${new Date(u.createdAt)}, ${u.password})
        ON CONFLICT (id) DO NOTHING`;
    }
    for (const t of defaultTransactions) {
      await rawSql`
        INSERT INTO transactions (id, user_id, recipient_account, type, amount, description, reference, date, status)
        VALUES (${t.id}, ${t.userId}, ${t.recipientAccount || null}, ${t.type}, ${t.amount}, ${t.description}, ${t.reference || null}, ${new Date(t.date)}, ${t.status})
        ON CONFLICT (id) DO NOTHING`;
    }
    for (const d of defaultDeposits) {
      await rawSql`
        INSERT INTO deposits (id, user_id, type, amount, target_amount, interest_rate, term_months, start_date, end_date, status)
        VALUES (${d.id}, ${d.userId}, ${d.type}, ${d.amount}, ${d.targetAmount || null}, ${d.interestRate}, ${d.termMonths}, ${new Date(d.startDate)}, ${new Date(d.endDate)}, ${d.status})
        ON CONFLICT (id) DO NOTHING`;
    }
    for (const l of defaultLoans) {
      await rawSql`
        INSERT INTO loans (id, user_id, amount, term_months, interest_rate, monthly_installment, remaining_amount, purpose, status, date)
        VALUES (${l.id}, ${l.userId}, ${l.amount}, ${l.termMonths}, ${l.interestRate}, ${l.monthlyInstallment}, ${l.remainingAmount}, ${l.purpose}, ${l.status}, ${new Date(l.date)})
        ON CONFLICT (id) DO NOTHING`;
    }
    console.log('✅ Neon DB Seeding completed successfully!');
  }
}

function ensureInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = initializeDatabase().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export const DBService = {
  isUsingRealDB: () => true,

  // --- USERS ---
  getUsers: async (): Promise<User[]> => {
    await ensureInitialized();
    const result = await db.select().from(schema.users);
    return result.map((r: any) => ({ ...r, createdAt: r.createdAt.toISOString() }));
  },

  getUserById: async (id: string): Promise<User | undefined> => {
    await ensureInitialized();
    const result = await db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
    if (result.length === 0) return undefined;
    return { ...result[0], createdAt: result[0].createdAt.toISOString() };
  },

  getUserByEmail: async (email: string): Promise<User | undefined> => {
    await ensureInitialized();
    const normalized = email.toLowerCase().trim();
    const result = await db.select().from(schema.users).where(eq(schema.users.email, normalized)).limit(1);
    if (result.length === 0) return undefined;
    return { ...result[0], createdAt: result[0].createdAt.toISOString() };
  },

  getUserByAccountNo: async (accountNo: string): Promise<User | undefined> => {
    await ensureInitialized();
    const result = await db.select().from(schema.users).where(eq(schema.users.accountNo, accountNo)).limit(1);
    if (result.length === 0) return undefined;
    return { ...result[0], createdAt: result[0].createdAt.toISOString() };
  },

  createUser: async (user: User): Promise<User> => {
    await ensureInitialized();
    await db.insert(schema.users).values({
      id: user.id, name: user.name, email: user.email.toLowerCase().trim(),
      role: user.role, balance: user.balance, savingsBalance: user.savingsBalance,
      accountNo: user.accountNo, status: user.status,
      createdAt: new Date(user.createdAt), password: user.password
    });
    return user;
  },

  updateUser: async (id: string, updates: Partial<User>): Promise<User | undefined> => {
    await ensureInitialized();
    const mappedUpdates: any = {};
    if (updates.name !== undefined) mappedUpdates.name = updates.name;
    if (updates.role !== undefined) mappedUpdates.role = updates.role;
    if (updates.balance !== undefined) mappedUpdates.balance = updates.balance;
    if (updates.savingsBalance !== undefined) mappedUpdates.savingsBalance = updates.savingsBalance;
    if (updates.status !== undefined) mappedUpdates.status = updates.status;
    await db.update(schema.users).set(mappedUpdates).where(eq(schema.users.id, id));
    return DBService.getUserById(id);
  },

  // --- TRANSACTIONS ---
  getTransactions: async (userId?: string): Promise<Transaction[]> => {
    await ensureInitialized();
    const result = userId
      ? await db.select().from(schema.transactions).where(eq(schema.transactions.userId, userId))
      : await db.select().from(schema.transactions);
    return result
      .map((r: any) => ({
        ...r,
        recipientAccount: r.recipientAccount ?? undefined,
        reference: r.reference ?? undefined,
        date: r.date.toISOString()
      }))
      .sort((a: Transaction, b: Transaction) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  createTransaction: async (tx: Transaction): Promise<Transaction> => {
    await ensureInitialized();
    await db.insert(schema.transactions).values({
      id: tx.id, userId: tx.userId, recipientAccount: tx.recipientAccount || null,
      type: tx.type, amount: tx.amount, description: tx.description,
      reference: tx.reference || null, date: new Date(tx.date), status: tx.status
    });
    return tx;
  },

  updateTransactionStatus: async (id: string, status: 'completed' | 'failed'): Promise<Transaction | undefined> => {
    await ensureInitialized();
    await db.update(schema.transactions).set({ status }).where(eq(schema.transactions.id, id));
    const results = await db.select().from(schema.transactions).where(eq(schema.transactions.id, id)).limit(1);
    if (results.length === 0) return undefined;
    const r = results[0];
    return {
      ...r,
      recipientAccount: r.recipientAccount ?? undefined,
      reference: r.reference ?? undefined,
      date: r.date.toISOString()
    } as Transaction;
  },

  // --- DEPOSITS ---
  getDeposits: async (userId?: string): Promise<Deposit[]> => {
    await ensureInitialized();
    const result = userId
      ? await db.select().from(schema.deposits).where(eq(schema.deposits.userId, userId))
      : await db.select().from(schema.deposits);
    return result.map((r: any) => ({
      ...r,
      type: r.type as Deposit['type'],
      status: r.status as Deposit['status'],
      targetAmount: r.targetAmount ?? undefined,
      startDate: r.startDate.toISOString(),
      endDate: r.endDate.toISOString()
    }));
  },

  createDeposit: async (dep: Deposit): Promise<Deposit> => {
    await ensureInitialized();
    await db.insert(schema.deposits).values({
      id: dep.id, userId: dep.userId, type: dep.type, amount: dep.amount,
      targetAmount: dep.targetAmount || null, interestRate: dep.interestRate,
      termMonths: dep.termMonths, startDate: new Date(dep.startDate),
      endDate: new Date(dep.endDate), status: dep.status
    });
    return dep;
  },

  updateDepositStatus: async (id: string, status: 'active' | 'matured' | 'withdrawn'): Promise<Deposit | undefined> => {
    await ensureInitialized();
    await db.update(schema.deposits).set({ status }).where(eq(schema.deposits.id, id));
    const results = await db.select().from(schema.deposits).where(eq(schema.deposits.id, id)).limit(1);
    if (results.length === 0) return undefined;
    const r = results[0];
    return {
      ...r,
      type: r.type as Deposit['type'],
      status: r.status as Deposit['status'],
      targetAmount: r.targetAmount ?? undefined,
      startDate: r.startDate.toISOString(),
      endDate: r.endDate.toISOString()
    };
  },

  // --- LOANS ---
  getLoans: async (userId?: string): Promise<Loan[]> => {
    await ensureInitialized();
    const result = userId
      ? await db.select().from(schema.loans).where(eq(schema.loans.userId, userId))
      : await db.select().from(schema.loans);
    const usersList = await DBService.getUsers();
    return result
      .map((r: any) => {
        const user = usersList.find((u) => u.id === r.userId);
        return {
          ...r,
          status: r.status as Loan['status'],
          date: r.date.toISOString(),
          userName: user ? user.name : 'Unknown User'
        };
      })
      .sort((a: Loan, b: Loan) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  createLoan: async (loan: Loan): Promise<Loan> => {
    await ensureInitialized();
    await db.insert(schema.loans).values({
      id: loan.id, userId: loan.userId, amount: loan.amount, termMonths: loan.termMonths,
      interestRate: loan.interestRate, monthlyInstallment: loan.monthlyInstallment,
      remainingAmount: loan.remainingAmount, purpose: loan.purpose, status: loan.status,
      date: new Date(loan.date)
    });
    return loan;
  },

  updateLoan: async (id: string, status: 'pending' | 'approved' | 'rejected' | 'paid', remainingAmount?: number): Promise<Loan | undefined> => {
    await ensureInitialized();
    const updates: any = { status };
    if (remainingAmount !== undefined) updates.remainingAmount = remainingAmount;
    await db.update(schema.loans).set(updates).where(eq(schema.loans.id, id));
    const results = await db.select().from(schema.loans).where(eq(schema.loans.id, id)).limit(1);
    if (results.length === 0) return undefined;
    const uList = await DBService.getUsers();
    const user = uList.find((u) => u.id === results[0].userId);
    return {
      ...results[0],
      status: results[0].status as Loan['status'],
      userName: user ? user.name : 'Unknown User',
      date: results[0].date.toISOString()
    };
  },

  // --- CARDS ---
  // ⚠️ VisaCard-এ cardHolder/balance ফিল্ড ধরে নেওয়া হয়েছে (আসল types.ts দিলে ঠিক করে দেব)
  getCards: async (userId?: string): Promise<VisaCard[]> => {
    await ensureInitialized();
    const result = userId
      ? await db.select().from(schema.cards).where(eq(schema.cards.userId, userId))
      : await db.select().from(schema.cards);
    const usersList = await DBService.getUsers();
    return result
      .map((c: any) => {
        const user = usersList.find((u) => u.id === c.userId);
        return {
          ...c,
          cardHolder: c.cardHolderName,
          balance: 0,
          status: c.status as VisaCard['status'],
          createdAt: c.createdAt.toISOString(),
          userName: user ? user.name : 'Unknown User'
        } as VisaCard;
      })
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createCard: async (card: VisaCard): Promise<VisaCard> => {
    await ensureInitialized();
    const c = card as any;
    await db.insert(schema.cards).values({
      id: c.id, userId: c.userId, cardType: c.cardType,
      cardHolderName: c.cardHolder, cardNumber: c.cardNumber,
      expiryDate: c.expiryDate, cvv: c.cvv, status: c.status,
      createdAt: new Date(c.createdAt)
    });
    return card;
  },

  updateCardStatus: async (id: string, status: 'approved' | 'rejected'): Promise<VisaCard | undefined> => {
    await ensureInitialized();
    await db.update(schema.cards).set({ status }).where(eq(schema.cards.id, id));
    const results = await db.select().from(schema.cards).where(eq(schema.cards.id, id)).limit(1);
    if (results.length === 0) return undefined;
    const r = results[0];
    return {
      ...r,
      cardHolder: r.cardHolderName,
      balance: 0,
      status: r.status as VisaCard['status'],
      createdAt: r.createdAt.toISOString()
    } as VisaCard;
  },

  // --- BILLS ---
  // ⚠️ Bill-এর আসল ফিল্ড না জানা পর্যন্ত `as any` — এটা অস্থায়ী, types.ts দিলে টাইট করব
  getBills: async (userId?: string): Promise<Bill[]> => {
    await ensureInitialized();
    const result = userId
      ? await db.select().from(schema.bills).where(eq(schema.bills.userId, userId))
      : await db.select().from(schema.bills);
    return (result as any[])
      .map((b: any) => ({ ...b, date: b.date.toISOString() }))
      .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()) as Bill[];
  },

  createBill: async (bill: Bill): Promise<Bill> => {
    await ensureInitialized();
    const b = bill as any;
    await db.insert(schema.bills).values({
      id: b.id, userId: b.userId, billerName: b.billerName, billType: b.billType,
      accountNumber: b.accountNumber, amount: b.amount, date: new Date(b.date), status: b.status
    });
    return bill;
  },

  // --- STATS ---
  getStats: async (): Promise<BankingStats> => {
    const usersList = await DBService.getUsers();
    const depositsList = await DBService.getDeposits();
    const loansList = await DBService.getLoans();

    const activeUsers = usersList.filter((u) => u.role === 'user');
    const totalDeposits =
      depositsList.filter((d) => d.status === 'active').reduce((sum, d) => sum + d.amount, 0) +
      usersList.reduce((sum, u) => sum + u.savingsBalance, 0);

    const totalLoans = loansList
      .filter((l) => l.status === 'approved')
      .reduce((sum, l) => sum + l.remainingAmount, 0);

    const adminUser = usersList.find((u) => u.role === 'admin');
    const systemLiquidity = (adminUser ? adminUser.balance : 5000000.00) + totalDeposits - totalLoans;

    return { totalUsers: activeUsers.length, totalDeposits, totalLoans, systemLiquidity };
  }
};