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
  type: text('type').notNull(),
  amount: doublePrecision('amount').notNull(),
  description: text('description').notNull(),
  reference: text('reference'),
  date: timestamp('date').defaultNow().notNull(),
  status: text('status').default('completed').notNull(),
});

export const deposits = pgTable('deposits', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  type: text('type').notNull(),
  amount: doublePrecision('amount').notNull(),
  targetAmount: doublePrecision('target_amount'),
  interestRate: doublePrecision('interest_rate').notNull(),
  termMonths: doublePrecision('term_months').notNull(),
  startDate: timestamp('start_date').defaultNow().notNull(),
  endDate: timestamp('end_date').notNull(),
  status: text('status').default('active').notNull(),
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
  status: text('status').default('pending').notNull(),
  date: timestamp('date').defaultNow().notNull(),
});

// --- NEW: Cards table ---
export const cards = pgTable('cards', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  cardType: text('card_type', { enum: ['virtual', 'physical'] }).notNull(),
  cardHolderName: text('card_holder_name').notNull(),
  cardNumber: varchar('card_number', { length: 20 }).notNull(),
  expiryDate: varchar('expiry_date', { length: 5 }).notNull(),
  cvv: varchar('cvv', { length: 4 }).notNull(),
  status: text('status', { enum: ['pending', 'approved', 'rejected'] }).default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// --- NEW: Bills table ---
export const bills = pgTable('bills', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  billerName: text('biller_name').notNull(),
  billType: text('bill_type').notNull(),
  accountNumber: varchar('account_number', { length: 50 }).notNull(),
  amount: doublePrecision('amount').notNull(),
  date: timestamp('date').defaultNow().notNull(),
  status: text('status', { enum: ['pending', 'paid', 'failed'] }).default('pending').notNull(),
});