import { supabaseAdmin } from "@/lib/supabase";
import type {
  TransactionRow,
  TransactionFilters,
  CategoryBreakdown,
  TimelineDataPoint,
} from "@/types";

/** Shape for the category-grouped query rows */
interface CategoryGroupRow {
  amount: number;
  type: "income" | "expense";
  category_id: string;
  categories: { name: string } | null;
}

/**
 * DashboardModel — aggregation queries for dashboard data.
 * No business logic — only raw DB access.
 */
export const DashboardModel = {
  /**
   * Get total income and total expenses for a user.
   */
  async aggregateTotals(
    userId: string,
    filters?: TransactionFilters
  ): Promise<{ totalIncome: number; totalExpenses: number }> {
    let query = supabaseAdmin
      .from("transactions")
      .select("amount, type")
      .eq("user_id", userId);

    if (filters?.from) query = query.gte("date", filters.from);
    if (filters?.to) query = query.lte("date", filters.to);
    if (filters?.type) query = query.eq("type", filters.type);
    if (filters?.category) query = query.eq("category_id", filters.category);

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    const rows = (data ?? []) as Pick<TransactionRow, "amount" | "type">[];

    let totalIncome = 0;
    let totalExpenses = 0;
    for (const row of rows) {
      if (row.type === "income") totalIncome += Number(row.amount);
      else totalExpenses += Number(row.amount);
    }

    return { totalIncome, totalExpenses };
  },

  /**
   * Group spending by category for chart data.
   */
  async groupByCategory(
    userId: string,
    filters?: TransactionFilters
  ): Promise<CategoryBreakdown[]> {
    let query = supabaseAdmin
      .from("transactions")
      .select("amount, type, category_id, categories(name)")
      .eq("user_id", userId);

    if (filters?.from) query = query.gte("date", filters.from);
    if (filters?.to) query = query.lte("date", filters.to);
    if (filters?.type) query = query.eq("type", filters.type);
    if (filters?.category) query = query.eq("category_id", filters.category);

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    // Aggregate in-memory by category
    const map = new Map<
      string,
      { categoryName: string; total: number; type: "income" | "expense" }
    >();

    for (const row of data ?? []) {
      const r = row as unknown as CategoryGroupRow;
      const existing = map.get(r.category_id);
      const catName = r.categories?.name ?? "Unknown";
      if (existing) {
        existing.total += Number(r.amount);
      } else {
        map.set(r.category_id, {
          categoryName: catName,
          total: Number(r.amount),
          type: r.type,
        });
      }
    }

    return Array.from(map.entries()).map(([categoryId, val]) => ({
      categoryId,
      categoryName: val.categoryName,
      total: val.total,
      type: val.type,
    }));
  },

  /**
   * Group income and expenses by time period (month).
   */
  async groupByPeriod(
    userId: string,
    filters?: TransactionFilters
  ): Promise<TimelineDataPoint[]> {
    let query = supabaseAdmin
      .from("transactions")
      .select("amount, type, date")
      .eq("user_id", userId)
      .order("date", { ascending: true });

    if (filters?.from) query = query.gte("date", filters.from);
    if (filters?.to) query = query.lte("date", filters.to);
    if (filters?.category) query = query.eq("category_id", filters.category);

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    // Aggregate by month (YYYY-MM)
    const map = new Map<string, { income: number; expense: number }>();

    for (const row of data ?? []) {
      const r = row as Pick<TransactionRow, "amount" | "type" | "date">;
      const period = r.date.substring(0, 7); // YYYY-MM
      const existing = map.get(period) ?? { income: 0, expense: 0 };
      if (r.type === "income") existing.income += Number(r.amount);
      else existing.expense += Number(r.amount);
      map.set(period, existing);
    }

    return Array.from(map.entries()).map(([period, val]) => ({
      period,
      income: val.income,
      expense: val.expense,
    }));
  },

  /**
   * Fetch recent transactions (most recent 5) for the dashboard.
   */
  async recentTransactions(
    userId: string
  ): Promise<TransactionRow[]> {
    const { data, error } = await supabaseAdmin
      .from("transactions")
      .select("*, categories(name)")
      .eq("user_id", userId)
      .order("date", { ascending: false })
      .limit(5);

    if (error) throw new Error(error.message);
    return (data ?? []) as TransactionRow[];
  },
};
