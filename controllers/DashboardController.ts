import { DashboardModel } from "@/models/DashboardModel";
import type {
  DashboardSummary,
  Transaction,
  TransactionRow,
  TransactionFilters,
} from "@/types";

/**
 * Helper to map a TransactionRow to the API Transaction shape.
 */
function toTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    userId: row.user_id,
    amount: Number(row.amount),
    type: row.type,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? undefined,
    date: row.date,
    note: row.note,
    createdAt: row.created_at,
  };
}

/**
 * DashboardController — composes the full dashboard payload.
 * Orchestrates multiple DashboardModel calls into a single response.
 * Never touches Supabase directly.
 */
export const DashboardController = {
  /**
   * Build the complete dashboard summary.
   * Runs all aggregation queries in parallel for performance.
   */
  async getSummary(
    userId: string,
    filters?: TransactionFilters
  ): Promise<{ data?: DashboardSummary; error?: string; status: number }> {
    // Run all queries in parallel
    const [totals, categoryBreakdown, timeline, recentRows] = await Promise.all([
      DashboardModel.aggregateTotals(userId, filters),
      DashboardModel.groupByCategory(userId, filters),
      DashboardModel.groupByPeriod(userId, filters),
      DashboardModel.recentTransactions(userId),
    ]);

    const summary: DashboardSummary = {
      totalIncome: totals.totalIncome,
      totalExpenses: totals.totalExpenses,
      netBalance: totals.totalIncome - totals.totalExpenses,
      categoryBreakdown,
      timeline,
      recentTransactions: recentRows.map(toTransaction),
    };

    return { data: summary, status: 200 };
  },
};
