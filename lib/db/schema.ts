import { pgTable, text, timestamp, doublePrecision, varchar } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  role: text('role', { enum: ['user', 'admin'] }).default('user').notNull(),
  balance: doublePrecision('balance').default(0.0).notNull(),
  savingsBalance: doublePrecision('savings_balance').default(0.0).notNull(),
  accountNo: varchar('account_no', { length: 20 }).notNull().unique(),
  status: text('status', { enum: ['active', 'frozen'] }).default('active').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  password: text('password').default('piyas').notNull(),
});

export const transactions = pgTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  recipientAccount: varchar('recipient_account', { length: 20 }),
  type: text('type').notNull(), // 'send' | 'add' | 'deposit' | 'loan_disburse' | 'loan_repay'
  amount: doublePrecision('amount').notNull(),
  description: text('description').notNull(),
  reference: text('reference'),
  date: timestamp('date').defaultNow().notNull(),
  status: text('status').default('completed').notNull(), // 'completed' | 'pending' | 'failed'
});

export const deposits = pgTable('deposits', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  type: text('type').notNull(), // 'fixed' | 'savings_goal'
  amount: doublePrecision('amount').notNull(),
  targetAmount: doublePrecision('target_amount'),
  interestRate: doublePrecision('interest_rate').notNull(),
  termMonths: doublePrecision('term_months').notNull(),
  startDate: timestamp('start_date').defaultNow().notNull(),
  endDate: timestamp('end_date').notNull(),
  status: text('status').default('active').notNull(), // 'active' | 'matured' | 'withdrawn'
});

export const loans = pgTable('loans', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  amount: doublePrecision('amount').notNull(),
  termMonths: doublePrecision('term_months').notNull(),
  interestRate: doublePrecision('interest_rate').notNull(),
  monthlyInstallment: doublePrecision('monthly_installment').notNull(),
  remainingAmount: doublePrecision('remaining_amount').notNull(),
  purpose: text('purpose').notNull(),
  status: text('status').default('pending').notNull(), // 'pending' | 'approved' | 'rejected' | 'paid'
  date: timestamp('date').defaultNow().notNull(),
});
