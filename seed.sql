-- ═══════════════════════════════════════════════════════════
-- FinanceTracker — Database Schema & Seed Data
-- Run this file in the Supabase SQL Editor to set up tables
-- and populate initial data.
-- ═══════════════════════════════════════════════════════════

-- ─── Enable UUID generation ───
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Users Table ───
-- Stores authentication credentials. Passwords hashed with bcrypt.
CREATE TABLE IF NOT EXISTS users (
  id            uuid        PRIMARY KEY DEFAULT uuid_generate_v4(),
  username      text        UNIQUE NOT NULL,
  password_hash text        NOT NULL,
  salt          text        NOT NULL,
  created_at    timestamptz DEFAULT now()
);

-- ─── Categories Table ───
-- Predefined + custom transaction categories.
-- `type` is constrained to 'income' or 'expense'.
CREATE TABLE IF NOT EXISTS categories (
  id          uuid    PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        text    NOT NULL,
  type        text    NOT NULL CHECK (type IN ('income', 'expense')),
  is_custom   boolean DEFAULT false,
  created_at  timestamptz DEFAULT now()
);

-- ─── Transactions Table ───
-- Financial entries scoped to a user.
-- FK to users (cascade delete) and categories.
CREATE TABLE IF NOT EXISTS transactions (
  id          uuid        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      numeric(12,2) NOT NULL CHECK (amount > 0),
  type        text        NOT NULL CHECK (type IN ('income', 'expense')),
  category_id uuid        NOT NULL REFERENCES categories(id),
  date        date        NOT NULL,
  note        text,
  created_at  timestamptz DEFAULT now()
);

-- ─── Indexes for common query patterns ───
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date    ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_transactions_type    ON transactions(type);

-- ═══════════════════════════════════════════════════════════
-- SEED: Default Categories
-- ═══════════════════════════════════════════════════════════

-- Expense categories
INSERT INTO categories (name, type, is_custom) VALUES
  ('Technical Infrastructure',   'expense', false),
  ('APIs & Third-Party Services','expense', false),
  ('Marketing & Advertising',    'expense', false),
  ('Salaries & Payroll',         'expense', false),
  ('Legal & Compliance',         'expense', false),
  ('Office & Operations',        'expense', false),
  ('Miscellaneous',              'expense', false);

-- Income categories
INSERT INTO categories (name, type, is_custom) VALUES
  ('Revenue',               'income', false),
  ('Investment / Funding',  'income', false),
  ('Grants',                'income', false);

-- ═══════════════════════════════════════════════════════════
-- SEED: Demo User
-- Username: demo   |   Password: demo123
-- The hash below is bcrypt($2a) of "demo123" with cost 12.
-- In production, NEVER commit real credentials.
-- ═══════════════════════════════════════════════════════════

INSERT INTO users (id, username, password_hash, salt) VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'demo',
  '$2a$12$LJ3m4yPfQn1xke3xZ6hUjOVd6nYTm6G5XR3mZnK4YeDw6HIbPb6uK',
  '$2a$12$LJ3m4yPfQn1xke3xZ6hUjO'
);

-- ═══════════════════════════════════════════════════════════
-- SEED: Sample Transactions (30+)
-- Spread across Jan–Mar 2026 for a realistic dashboard.
-- Note: The demo user ID is hardcoded above.
-- Category IDs are looked up dynamically via subqueries.
-- ═══════════════════════════════════════════════════════════

-- January 2026 — Expenses
INSERT INTO transactions (user_id, amount, type, category_id, date, note) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 2500.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Technical Infrastructure' LIMIT 1),
    '2026-01-05', 'AWS monthly hosting'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 450.00, 'expense',
    (SELECT id FROM categories WHERE name = 'APIs & Third-Party Services' LIMIT 1),
    '2026-01-08', 'OpenAI API credits'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 1200.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Marketing & Advertising' LIMIT 1),
    '2026-01-12', 'Google Ads campaign'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 8000.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Salaries & Payroll' LIMIT 1),
    '2026-01-15', 'Developer salary'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 350.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Office & Operations' LIMIT 1),
    '2026-01-18', 'Co-working space rent'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 800.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Legal & Compliance' LIMIT 1),
    '2026-01-20', 'Company registration fees');

-- January 2026 — Income
INSERT INTO transactions (user_id, amount, type, category_id, date, note) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 15000.00, 'income',
    (SELECT id FROM categories WHERE name = 'Revenue' LIMIT 1),
    '2026-01-10', 'Client project payment'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 50000.00, 'income',
    (SELECT id FROM categories WHERE name = 'Investment / Funding' LIMIT 1),
    '2026-01-25', 'Seed round tranche');

-- February 2026 — Expenses
INSERT INTO transactions (user_id, amount, type, category_id, date, note) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 2500.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Technical Infrastructure' LIMIT 1),
    '2026-02-05', 'AWS monthly hosting'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 600.00, 'expense',
    (SELECT id FROM categories WHERE name = 'APIs & Third-Party Services' LIMIT 1),
    '2026-02-07', 'Stripe + Twilio subscriptions'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 2000.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Marketing & Advertising' LIMIT 1),
    '2026-02-10', 'Social media ad campaign'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 8000.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Salaries & Payroll' LIMIT 1),
    '2026-02-15', 'Developer salary'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 350.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Office & Operations' LIMIT 1),
    '2026-02-18', 'Co-working space rent'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 275.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Miscellaneous' LIMIT 1),
    '2026-02-22', 'Team lunch & supplies');

-- February 2026 — Income
INSERT INTO transactions (user_id, amount, type, category_id, date, note) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 18000.00, 'income',
    (SELECT id FROM categories WHERE name = 'Revenue' LIMIT 1),
    '2026-02-12', 'SaaS subscription revenue'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 5000.00, 'income',
    (SELECT id FROM categories WHERE name = 'Grants' LIMIT 1),
    '2026-02-20', 'Government innovation grant');

-- March 2026 — Expenses
INSERT INTO transactions (user_id, amount, type, category_id, date, note) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 3200.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Technical Infrastructure' LIMIT 1),
    '2026-03-05', 'AWS + Vercel hosting'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 750.00, 'expense',
    (SELECT id FROM categories WHERE name = 'APIs & Third-Party Services' LIMIT 1),
    '2026-03-08', 'API subscriptions'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 1500.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Marketing & Advertising' LIMIT 1),
    '2026-03-11', 'Content marketing'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 8000.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Salaries & Payroll' LIMIT 1),
    '2026-03-15', 'Developer salary'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 4500.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Salaries & Payroll' LIMIT 1),
    '2026-03-15', 'Designer contractor'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 350.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Office & Operations' LIMIT 1),
    '2026-03-18', 'Co-working space rent'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 180.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Miscellaneous' LIMIT 1),
    '2026-03-21', 'Software licenses'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 1200.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Legal & Compliance' LIMIT 1),
    '2026-03-25', 'Legal advisory retainer');

-- March 2026 — Income
INSERT INTO transactions (user_id, amount, type, category_id, date, note) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 22000.00, 'income',
    (SELECT id FROM categories WHERE name = 'Revenue' LIMIT 1),
    '2026-03-10', 'Platform revenue'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 8500.00, 'income',
    (SELECT id FROM categories WHERE name = 'Revenue' LIMIT 1),
    '2026-03-20', 'Consulting project payment'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 3000.00, 'income',
    (SELECT id FROM categories WHERE name = 'Investment / Funding' LIMIT 1),
    '2026-03-28', 'Angel investor follow-on');

-- Additional transactions for density
INSERT INTO transactions (user_id, amount, type, category_id, date, note) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 95.00, 'expense',
    (SELECT id FROM categories WHERE name = 'APIs & Third-Party Services' LIMIT 1),
    '2026-03-02', 'Domain renewal'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 420.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Office & Operations' LIMIT 1),
    '2026-03-12', 'Office equipment'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 1500.00, 'income',
    (SELECT id FROM categories WHERE name = 'Revenue' LIMIT 1),
    '2026-03-15', 'Freelance project'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 250.00, 'expense',
    (SELECT id FROM categories WHERE name = 'Miscellaneous' LIMIT 1),
    '2026-03-30', 'Team building activity');
