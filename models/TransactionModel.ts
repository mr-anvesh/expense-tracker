import { supabaseAdmin } from "@/lib/supabase";
import type {
  TransactionRow,
  CreateTransactionInput,
  TransactionFilters,
} from "@/types";

/**
 * TransactionModel — all `transactions` table queries.
 * Ownership-scoped: every query filters by user_id.
 * No business logic — only raw DB access.
 */
export const TransactionModel = {
  /**
   * Fetch all transactions for a user, with optional filters.
   * Joins the `categories` table to include the category name.
   * Results are sorted most-recent-first.
   */
  async findAllByUser(
    userId: string,
    filters?: TransactionFilters
  ): Promise<TransactionRow[]> {
    let query = supabaseAdmin
      .from("transactions")
      .select("*, categories(name)")
      .eq("user_id", userId)
      .order("date", { ascending: false });

    // Apply optional filters
    if (filters?.type) {
      query = query.eq("type", filters.type);
    }
    if (filters?.category) {
      query = query.eq("category_id", filters.category);
    }
    if (filters?.from) {
      query = query.gte("date", filters.from);
    }
    if (filters?.to) {
      query = query.lte("date", filters.to);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as TransactionRow[];
  },

  /**
   * Create a new transaction linked to a user.
   */
  async create(
    input: CreateTransactionInput & { user_id: string }
  ): Promise<TransactionRow> {
    const { data, error } = await supabaseAdmin
      .from("transactions")
      .insert({
        user_id: input.user_id,
        amount: input.amount,
        type: input.type,
        category_id: input.category_id,
        date: input.date,
        note: input.note ?? null,
      })
      .select("*, categories(name)")
      .single();

    if (error) throw new Error(error.message);
    return data as TransactionRow;
  },

  /**
   * Delete a transaction by ID, scoped to the owning user.
   * Returns true if a row was deleted, false otherwise.
   */
  async deleteById(id: string, userId: string): Promise<boolean> {
    const { error, count } = await supabaseAdmin
      .from("transactions")
      .delete({ count: "exact" })
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  },
};
