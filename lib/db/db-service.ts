import fs from 'fs';
import path from 'path';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq } from 'drizzle-orm';
import * as schema from './schema';
import { User, Transaction, Deposit, Loan, BankingStats, VisaCard, Bill } from '../types';

// Path for the local JSON backup DB
const LOCAL_DB_PATH = path.join(process.cwd(), 'banking-data.json');

// Initialize Neon & Drizzle dynamically if DATABASE_URL is set
let db: any = null;
let isRealDB = false;
let rawSql: any = null;

if (process.env.DATABASE_URL) {
  try {
    rawSql = neon(process.env.DATABASE_URL);
    db = drizzle(rawSql, { schema });
    isRealDB = true;
    console.log('⚡ Connected to Neon DB PostgreSQL via Drizzle ORM!');
  } catch (err) {
    console.warn('⚠️ Neon DB connection attempt failed. Falling back to local JSON DB.', err);
    isRealDB = false;
  }
} else {
  console.log('ℹ️ No DATABASE_URL found. Running on local JSON Database (banking-data.json)');
}

// Initial Mock Seed Data
const defaultUsers: User[] = [
  {
    id: 'usr_admin',
    name: 'System Administrator',
    email: 'admin@apexbank.com',
    role: 'admin',
    balance: 5000000.00,
    savingsBalance: 1250000.00,
    accountNo: '1000010000',
    status: 'active',
    createdAt: new Date('2026-01-01T00:00:00Z').toISOString(),
    password: 'admin'
  },
  {
    id: 'usr_piyas',
    name: 'Piyas Reza',
    email: 'piyasreza244@gmail.com',
    role: 'user',
    balance: 45250.75,
    savingsBalance: 18500.00,
    accountNo: '1001021234',
    status: 'active',
    createdAt: new Date('2026-05-15T10:30:00Z').toISOString(),
    password: 'piyas'
  },
  {
    id: 'usr_sarah',
    name: 'Sarah Jenkins',
    email: 'sarah@bank.com',
    role: 'user',
    balance: 8900.50,
    savingsBalance: 3200.00,
    accountNo: '1001035678',
    status: 'active',
    createdAt: new Date('2026-06-01T14:20:00Z').toISOString(),
    password: 'sarah'
  }
];

const defaultTransactions: Transaction[] = [
  {
    id: 'tx_1',
    userId: 'usr_piyas',
    type: 'add',
    amount: 10000,
    description: 'Deposited via Visa Card ending 4321',
    date: new Date('2026-07-10T11:00:00Z').toISOString(),
    status: 'completed'
  },
  {
    id: 'tx_2',
    userId: 'usr_piyas',
    type: 'send',
    amount: 1500,
    recipientName: 'Sarah Jenkins',
    recipientAccount: '1001035678',
    description: 'Fund Transfer to Sarah',
    reference: 'Dinner bill split',
    date: new Date('2026-07-12T19:30:00Z').toISOString(),
    status: 'completed'
  },
  {
    id: 'tx_3',
    userId: 'usr_sarah',
    type: 'add',
    amount: 1500,
    senderName: 'Piyas Reza',
    description: 'Received transfer from Piyas Reza',
    reference: 'Dinner bill split',
    date: new Date('2026-07-12T19:30:00Z').toISOString(),
    status: 'completed'
  },
  {
    id: 'tx_4',
    userId: 'usr_piyas',
    type: 'deposit',
    amount: 5000,
    description: 'Transferred to High-Yield Fixed Term Deposit',
    date: new Date('2026-07-14T09:15:00Z').toISOString(),
    status: 'completed'
  }
];

const defaultDeposits: Deposit[] = [
  {
    id: 'dep_1',
    userId: 'usr_piyas',
    type: 'fixed',
    amount: 5000,
    interestRate: 7.5,
    termMonths: 12,
    startDate: new Date('2026-07-14T09:15:00Z').toISOString(),
    endDate: new Date('2027-07-14T09:15:00Z').toISOString(),
    status: 'active'
  },
  {
    id: 'dep_2',
    userId: 'usr_piyas',
    type: 'savings_goal',
    amount: 2000,
    targetAmount: 10000,
    interestRate: 4.5,
    termMonths: 6,
    startDate: new Date('2026-06-20T08:00:00Z').toISOString(),
    endDate: new Date('2026-12-20T08:00:00Z').toISOString(),
    status: 'active'
  }
];

const defaultLoans: Loan[] = [
  {
    id: 'loan_1',
    userId: 'usr_piyas',
    userName: 'Piyas Reza',
    amount: 15000,
    termMonths: 24,
    interestRate: 8.5,
    monthlyInstallment: 681.82,
    remainingAmount: 15000,
    purpose: 'Home renovation and tech setup upgrade',
    status: 'approved',
    date: new Date('2026-07-05T15:45:00Z').toISOString()
  },
  {
    id: 'loan_2',
    userId: 'usr_sarah',
    userName: 'Sarah Jenkins',
    amount: 5000,
    termMonths: 12,
    interestRate: 9.0,
    monthlyInstallment: 437.50,
    remainingAmount: 5000,
    purpose: 'Personal medical expenses',
    status: 'pending',
    date: new Date('2026-07-16T10:00:00Z').toISOString()
  }
];

// Auto-initialize tables in Neon DB if they don't exist
async function initializeDatabase(sql: any) {
  try {
    console.log('🔄 Checking and initializing database tables on Neon...');
    
    // Create users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL DEFAULT 'user',
        balance DOUBLE PRECISION NOT NULL DEFAULT 0.0,
        savings_balance DOUBLE PRECISION NOT NULL DEFAULT 0.0,
        account_no VARCHAR(20) NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        password TEXT NOT NULL DEFAULT 'piyas'
      )
    `;

    // Create transactions table
    await sql`
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_account VARCHAR(20),
        type TEXT NOT NULL,
        amount DOUBLE PRECISION NOT NULL,
        description TEXT NOT NULL,
        reference TEXT,
        date TIMESTAMP NOT NULL DEFAULT NOW(),
        status TEXT NOT NULL DEFAULT 'completed'
      )
    `;

    // Create deposits table
    await sql`
      CREATE TABLE IF NOT EXISTS deposits (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type TEXT NOT NULL,
        amount DOUBLE PRECISION NOT NULL,
        target_amount DOUBLE PRECISION,
        interest_rate DOUBLE PRECISION NOT NULL,
        term_months DOUBLE PRECISION NOT NULL,
        start_date TIMESTAMP NOT NULL DEFAULT NOW(),
        end_date TIMESTAMP NOT NULL,
        status TEXT NOT NULL DEFAULT 'active'
      )
    `;

    // Create loans table
    await sql`
      CREATE TABLE IF NOT EXISTS loans (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount DOUBLE PRECISION NOT NULL,
        term_months DOUBLE PRECISION NOT NULL,
        interest_rate DOUBLE PRECISION NOT NULL,
        monthly_installment DOUBLE PRECISION NOT NULL,
        remaining_amount DOUBLE PRECISION NOT NULL,
        purpose TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        date TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;

    console.log('✅ Database tables verified/initialized successfully!');

    // Check if we need to seed initial users
    const userCountResult = await sql`SELECT COUNT(*) FROM users`;
    const count = parseInt(userCountResult[0].count, 10);
    if (count === 0) {
      console.log('🌱 Seeding initial mock data to Neon DB users...');
      for (const u of defaultUsers) {
        await sql`
          INSERT INTO users (id, name, email, role, balance, savings_balance, account_no, status, created_at, password)
          VALUES (${u.id}, ${u.name}, ${u.email.toLowerCase().trim()}, ${u.role}, ${u.balance}, ${u.savingsBalance}, ${u.accountNo}, ${u.status}, ${new Date(u.createdAt)}, ${u.password})
          ON CONFLICT (id) DO NOTHING
        `;
      }
      console.log('🌱 Seeding initial mock transactions to Neon DB...');
      for (const t of defaultTransactions) {
        await sql`
          INSERT INTO transactions (id, user_id, recipient_account, type, amount, description, reference, date, status)
          VALUES (${t.id}, ${t.userId}, ${t.recipientAccount || null}, ${t.type}, ${t.amount}, ${t.description}, ${t.reference || null}, ${new Date(t.date)}, ${t.status})
          ON CONFLICT (id) DO NOTHING
        `;
      }
      console.log('🌱 Seeding initial mock deposits to Neon DB...');
      for (const d of defaultDeposits) {
        await sql`
          INSERT INTO deposits (id, user_id, type, amount, target_amount, interest_rate, term_months, start_date, end_date, status)
          VALUES (${d.id}, ${d.userId}, ${d.type}, ${d.amount}, ${d.targetAmount || null}, ${d.interestRate}, ${d.termMonths}, ${new Date(d.startDate)}, ${new Date(d.endDate)}, ${d.status})
          ON CONFLICT (id) DO NOTHING
        `;
      }
      console.log('🌱 Seeding initial mock loans to Neon DB...');
      for (const l of defaultLoans) {
        await sql`
          INSERT INTO loans (id, user_id, amount, term_months, interest_rate, monthly_installment, remaining_amount, purpose, status, date)
          VALUES (${l.id}, ${l.userId}, ${l.amount}, ${l.termMonths}, ${l.interestRate}, ${l.monthlyInstallment}, ${l.remainingAmount}, ${l.purpose}, ${l.status}, ${new Date(l.date)})
          ON CONFLICT (id) DO NOTHING
        `;
      }
      console.log('✅ Neon DB Seeding completed successfully!');
    }
  } catch (err) {
    console.error('❌ Error during Neon DB initialization or seeding:', err);
  }
}

// Trigger initialization if connected
if (isRealDB && rawSql) {
  initializeDatabase(rawSql);
}

// Helper to read local JSON data
const readLocalDB = (): { 
  users: User[]; 
  transactions: Transaction[]; 
  deposits: Deposit[]; 
  loans: Loan[];
  cards: VisaCard[];
  bills: Bill[];
} => {
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initialData = {
      users: defaultUsers,
      transactions: defaultTransactions,
      deposits: defaultDeposits,
      loans: defaultLoans,
      cards: [],
      bills: []
    };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
  try {
    const content = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
    const parsed = JSON.parse(content);
    if (!parsed.cards) parsed.cards = [];
    if (!parsed.bills) parsed.bills = [];
    return parsed;
  } catch (err) {
    console.error('Error reading local JSON DB. Returning defaults.', err);
    return { 
      users: defaultUsers, 
      transactions: defaultTransactions, 
      deposits: defaultDeposits, 
      loans: defaultLoans,
      cards: [],
      bills: []
    };
  }
};

// Helper to write local JSON data
const writeLocalDB = (data: { 
  users: User[]; 
  transactions: Transaction[]; 
  deposits: Deposit[]; 
  loans: Loan[];
  cards?: VisaCard[];
  bills?: Bill[];
}) => {
  try {
    const current = readLocalDB();
    const merged = {
      users: data.users,
      transactions: data.transactions,
      deposits: data.deposits,
      loans: data.loans,
      cards: data.cards || current.cards || [],
      bills: data.bills || current.bills || []
    };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(merged, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to local JSON DB.', err);
  }
};

// --- DATA ACCESS LAYER ---
export const DBService = {
  isUsingRealDB: () => isRealDB,

  // --- USERS ---
  getUsers: async (): Promise<User[]> => {
    if (isRealDB && db) {
      try {
        const result = await db.select().from(schema.users);
        return result.map((r: any) => ({
          ...r,
          createdAt: r.createdAt.toISOString()
        }));
      } catch (e) {
        console.error('Drizzle error falling back to local DB', e);
      }
    }
    return readLocalDB().users;
  },

  getUserById: async (id: string): Promise<User | undefined> => {
    if (isRealDB && db) {
      try {
        const result = await db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
        if (result.length > 0) {
          return { ...result[0], createdAt: result[0].createdAt.toISOString() };
        }
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    return data.users.find(u => u.id === id);
  },

  getUserByEmail: async (email: string): Promise<User | undefined> => {
    const normalized = email.toLowerCase().trim();
    if (isRealDB && db) {
      try {
        const result = await db.select().from(schema.users).where(eq(schema.users.email, normalized)).limit(1);
        if (result.length > 0) {
          return { ...result[0], createdAt: result[0].createdAt.toISOString() };
        }
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    return data.users.find(u => u.email.toLowerCase().trim() === normalized);
  },

  getUserByAccountNo: async (accountNo: string): Promise<User | undefined> => {
    if (isRealDB && db) {
      try {
        const result = await db.select().from(schema.users).where(eq(schema.users.accountNo, accountNo)).limit(1);
        if (result.length > 0) {
          return { ...result[0], createdAt: result[0].createdAt.toISOString() };
        }
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    return data.users.find(u => u.accountNo === accountNo);
  },

  createUser: async (user: User): Promise<User> => {
    if (isRealDB && db) {
      try {
        await db.insert(schema.users).values({
          id: user.id,
          name: user.name,
          email: user.email.toLowerCase().trim(),
          role: user.role,
          balance: user.balance,
          savingsBalance: user.savingsBalance,
          accountNo: user.accountNo,
          status: user.status,
          createdAt: new Date(user.createdAt),
          password: user.password
        });
        return user;
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    data.users.push(user);
    writeLocalDB(data);
    return user;
  },

  updateUser: async (id: string, updates: Partial<User>): Promise<User | undefined> => {
    if (isRealDB && db) {
      try {
        const mappedUpdates: any = {};
        if (updates.name !== undefined) mappedUpdates.name = updates.name;
        if (updates.role !== undefined) mappedUpdates.role = updates.role;
        if (updates.balance !== undefined) mappedUpdates.balance = updates.balance;
        if (updates.savingsBalance !== undefined) mappedUpdates.savingsBalance = updates.savingsBalance;
        if (updates.status !== undefined) mappedUpdates.status = updates.status;

        await db.update(schema.users).set(mappedUpdates).where(eq(schema.users.id, id));
        return await DBService.getUserById(id);
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    const idx = data.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      data.users[idx] = { ...data.users[idx], ...updates };
      writeLocalDB(data);
      return data.users[idx];
    }
    return undefined;
  },

  // --- TRANSACTIONS ---
  getTransactions: async (userId?: string): Promise<Transaction[]> => {
    if (isRealDB && db) {
      try {
        // Simple query. Filter by userId in Node if needed to keep Drizzle calls highly standard
        const result = await db.select().from(schema.transactions);
        let mapped = result.map((r: any) => ({
          ...r,
          date: r.date.toISOString()
        }));
        if (userId) {
          mapped = mapped.filter((m: any) => m.userId === userId);
        }
        return mapped.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    let txs = data.transactions;
    if (userId) {
      txs = txs.filter(t => t.userId === userId);
    }
    return txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  createTransaction: async (tx: Transaction): Promise<Transaction> => {
    if (isRealDB && db) {
      try {
        await db.insert(schema.transactions).values({
          id: tx.id,
          userId: tx.userId,
          recipientAccount: tx.recipientAccount || null,
          type: tx.type,
          amount: tx.amount,
          description: tx.description,
          reference: tx.reference || null,
          date: new Date(tx.date),
          status: tx.status
        });
        return tx;
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    data.transactions.unshift(tx);
    writeLocalDB(data);
    return tx;
  },

  // --- DEPOSITS ---
  getDeposits: async (userId?: string): Promise<Deposit[]> => {
    if (isRealDB && db) {
      try {
        const result = await db.select().from(schema.deposits);
        let mapped = result.map((r: any) => ({
          ...r,
          startDate: r.startDate.toISOString(),
          endDate: r.endDate.toISOString()
        }));
        if (userId) {
          mapped = mapped.filter((m: any) => m.userId === userId);
        }
        return mapped;
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    if (userId) {
      return data.deposits.filter(d => d.userId === userId);
    }
    return data.deposits;
  },

  createDeposit: async (dep: Deposit): Promise<Deposit> => {
    if (isRealDB && db) {
      try {
        await db.insert(schema.deposits).values({
          id: dep.id,
          userId: dep.userId,
          type: dep.type,
          amount: dep.amount,
          targetAmount: dep.targetAmount || null,
          interestRate: dep.interestRate,
          termMonths: dep.termMonths,
          startDate: new Date(dep.startDate),
          endDate: new Date(dep.endDate),
          status: dep.status
        });
        return dep;
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    data.deposits.unshift(dep);
    writeLocalDB(data);
    return dep;
  },

  updateDepositStatus: async (id: string, status: 'active' | 'matured' | 'withdrawn'): Promise<Deposit | undefined> => {
    if (isRealDB && db) {
      try {
        await db.update(schema.deposits).set({ status }).where(eq(schema.deposits.id, id));
        const results = await db.select().from(schema.deposits).where(eq(schema.deposits.id, id)).limit(1);
        if (results.length > 0) {
          return {
            ...results[0],
            startDate: results[0].startDate.toISOString(),
            endDate: results[0].endDate.toISOString()
          };
        }
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    const idx = data.deposits.findIndex(d => d.id === id);
    if (idx !== -1) {
      data.deposits[idx].status = status;
      writeLocalDB(data);
      return data.deposits[idx];
    }
    return undefined;
  },

  // --- LOANS ---
  getLoans: async (userId?: string): Promise<Loan[]> => {
    if (isRealDB && db) {
      try {
        const result = await db.select().from(schema.loans);
        let mapped = result.map((r: any) => ({
          ...r,
          date: r.date.toISOString()
        }));
        if (userId) {
          mapped = mapped.filter((m: any) => m.userId === userId);
        }
        // Attach user names
        const usersList = await DBService.getUsers();
        return mapped.map((l: any) => {
          const user = usersList.find((u: any) => u.id === l.userId);
          return {
            ...l,
            userName: user ? user.name : 'Unknown User'
          };
        }).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    let loans = data.loans;
    if (userId) {
      loans = loans.filter(l => l.userId === userId);
    }
    // Attach user names
    return loans.map(l => {
      const user = data.users.find(u => u.id === l.userId);
      return {
        ...l,
        userName: user ? user.name : 'Unknown User'
      };
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  createLoan: async (loan: Loan): Promise<Loan> => {
    if (isRealDB && db) {
      try {
        await db.insert(schema.loans).values({
          id: loan.id,
          userId: loan.userId,
          amount: loan.amount,
          termMonths: loan.termMonths,
          interestRate: loan.interestRate,
          monthlyInstallment: loan.monthlyInstallment,
          remainingAmount: loan.remainingAmount,
          purpose: loan.purpose,
          status: loan.status,
          date: new Date(loan.date)
        });
        return loan;
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    data.loans.unshift(loan);
    writeLocalDB(data);
    return loan;
  },

  updateLoan: async (id: string, status: 'pending' | 'approved' | 'rejected' | 'paid', remainingAmount?: number): Promise<Loan | undefined> => {
    if (isRealDB && db) {
      try {
        const updates: any = { status };
        if (remainingAmount !== undefined) updates.remainingAmount = remainingAmount;
        await db.update(schema.loans).set(updates).where(eq(schema.loans.id, id));
        const results = await db.select().from(schema.loans).where(eq(schema.loans.id, id)).limit(1);
        if (results.length > 0) {
          const uList = await DBService.getUsers();
          const user = uList.find((u: any) => u.id === results[0].userId);
          return {
            ...results[0],
            userName: user ? user.name : 'Unknown User',
            date: results[0].date.toISOString()
          };
        }
      } catch (e) {
        console.error(e);
      }
    }
    const data = readLocalDB();
    const idx = data.loans.findIndex(l => l.id === id);
    if (idx !== -1) {
      data.loans[idx].status = status;
      if (remainingAmount !== undefined) {
        data.loans[idx].remainingAmount = remainingAmount;
      }
      writeLocalDB(data);
      // Attach name
      const user = data.users.find(u => u.id === data.loans[idx].userId);
      return {
        ...data.loans[idx],
        userName: user ? user.name : 'Unknown User'
      };
    }
    return undefined;
  },

  // --- CARDS ---
  getCards: async (userId?: string): Promise<VisaCard[]> => {
    const data = readLocalDB();
    let cards = data.cards || [];
    if (userId) {
      cards = cards.filter(c => c.userId === userId);
    }
    const usersList = data.users;
    return cards.map(c => {
      const user = usersList.find(u => u.id === c.userId);
      return {
        ...c,
        userName: user ? user.name : 'Unknown User'
      };
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createCard: async (card: VisaCard): Promise<VisaCard> => {
    const data = readLocalDB();
    if (!data.cards) data.cards = [];
    data.cards.unshift(card);
    writeLocalDB(data);
    return card;
  },

  updateCardStatus: async (id: string, status: 'approved' | 'rejected'): Promise<VisaCard | undefined> => {
    const data = readLocalDB();
    if (!data.cards) data.cards = [];
    const idx = data.cards.findIndex(c => c.id === id);
    if (idx !== -1) {
      data.cards[idx].status = status;
      writeLocalDB(data);
      return data.cards[idx];
    }
    return undefined;
  },

  // --- BILLS ---
  getBills: async (userId?: string): Promise<Bill[]> => {
    const data = readLocalDB();
    let bills = data.bills || [];
    if (userId) {
      bills = bills.filter(b => b.userId === userId);
    }
    return bills.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  createBill: async (bill: Bill): Promise<Bill> => {
    const data = readLocalDB();
    if (!data.bills) data.bills = [];
    data.bills.unshift(bill);
    writeLocalDB(data);
    return bill;
  },

  // --- TRANSACTIONS PENDING APPROVAL CONTROL ---
  updateTransactionStatus: async (id: string, status: 'completed' | 'failed'): Promise<Transaction | undefined> => {
    const data = readLocalDB();
    const idx = data.transactions.findIndex(t => t.id === id);
    if (idx !== -1) {
      data.transactions[idx].status = status;
      writeLocalDB(data);
      return data.transactions[idx];
    }
    return undefined;
  },

  // --- STATS ---
  getStats: async (): Promise<BankingStats> => {
    const usersList = await DBService.getUsers();
    const depositsList = await DBService.getDeposits();
    const loansList = await DBService.getLoans();

    const activeUsers = usersList.filter(u => u.role === 'user');
    const totalDeposits = depositsList
      .filter(d => d.status === 'active')
      .reduce((sum, d) => sum + d.amount, 0) +
      usersList.reduce((sum, u) => sum + u.savingsBalance, 0);

    const totalLoans = loansList
      .filter(l => l.status === 'approved')
      .reduce((sum, l) => sum + l.remainingAmount, 0);

    // Liquidity = Admin balance + user deposits - outstanding loans
    const adminUser = usersList.find(u => u.role === 'admin');
    const systemLiquidity = (adminUser ? adminUser.balance : 5000000.00) + totalDeposits - totalLoans;

    return {
      totalUsers: activeUsers.length,
      totalDeposits,
      totalLoans,
      systemLiquidity
    };
  }
};
