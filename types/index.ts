// ──────────────────────────────────────────────────────
// All TypeScript interfaces for the Financial Tracker
// Every layer imports from this single source of truth.
// ──────────────────────────────────────────────────────

/* ─── User ─── */

export interface User {
  id: string;
  username: string;
  createdAt: string;
}

/** Row shape returned by Supabase for the `users` table */
export interface UserRow {
  id: string;
  username: string;
  password_hash: string;
  salt: string;
  created_at: string;
}

export interface CreateUserInput {
  username: string;
  password_hash: string;
  salt: string;
}

/* ─── Category ─── */

export interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
  isCustom: boolean;
  createdAt: string;
}

/** Row shape returned by Supabase for the `categories` table */
export interface CategoryRow {
  id: string;
  name: string;
  type: "income" | "expense";
  is_custom: boolean;
  created_at: string;
}

export interface CreateCategoryInput {
  name: string;
  type: "income" | "expense";
  is_custom?: boolean;
}

/* ─── Transaction ─── */

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: "income" | "expense";
  categoryId: string;
  categoryName?: string;
  date: string;
  note: string | null;
  createdAt: string;
}

/** Row shape returned by Supabase for the `transactions` table */
export interface TransactionRow {
  id: string;
  user_id: string;
  amount: number;
  type: "income" | "expense";
  category_id: string;
  date: string;
  note: string | null;
  created_at: string;
  categories?: { name: string };
}

export interface CreateTransactionInput {
  amount: number;
  type: "income" | "expense";
  category_id: string;
  date: string;
  note?: string | null;
}

/** Optional filters applied to transaction queries */
export interface TransactionFilters {
  type?: "income" | "expense";
  category?: string;
  from?: string;
  to?: string;
}

/* ─── Dashboard ─── */

export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  categoryBreakdown: CategoryBreakdown[];
  timeline: TimelineDataPoint[];
  recentTransactions: Transaction[];
}

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  total: number;
  type: "income" | "expense";
}

export interface TimelineDataPoint {
  period: string;
  income: number;
  expense: number;
}

/* ─── Auth ─── */

export interface AuthPayload {
  token: string;
  user: User;
}

export interface JWTPayload {
  sub: string;      // user id
  iat: number;
  exp: number;
}

/* ─── API ─── */

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface ApiError {
  error: string;
  status: number;
}
