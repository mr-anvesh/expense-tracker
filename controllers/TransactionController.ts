import { TransactionModel } from "@/models/TransactionModel";
import { CategoryModel } from "@/models/CategoryModel";
import type {
  Transaction,
  TransactionRow,
  CreateTransactionInput,
  TransactionFilters,
} from "@/types";

/**
 * Helper to map a TransactionRow (DB shape) to a Transaction (API shape).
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
 * TransactionController — business logic for transactions.
 * Validates inputs, enforces rules, calls TransactionModel.
 * Never touches Supabase directly.
 */
export const TransactionController = {
  /**
   * List transactions for a user with optional filters.
   */
  async list(
    userId: string,
    filters?: TransactionFilters
  ): Promise<{ data?: Transaction[]; error?: string; status: number }> {
    // Validate filter values if provided
    if (filters?.type && !["income", "expense"].includes(filters.type)) {
      return { error: "Filter 'type' must be 'income' or 'expense'", status: 400 };
    }

    const rows = await TransactionModel.findAllByUser(userId, filters);
    return { data: rows.map(toTransaction), status: 200 };
  },

  /**
   * Create a new transaction.
   * Validates all inputs: amount must be positive, type must be valid,
   * category must exist and match the transaction type.
   */
  async create(
    userId: string,
    input: CreateTransactionInput
  ): Promise<{ data?: Transaction; error?: string; status: number }> {
    // Validate amount
    if (!input.amount || typeof input.amount !== "number" || input.amount <= 0) {
      return { error: "Amount must be a positive number", status: 400 };
    }

    // Validate type
    if (!input.type || !["income", "expense"].includes(input.type)) {
      return { error: "Type must be 'income' or 'expense'", status: 400 };
    }

    // Validate category exists
    if (!input.category_id) {
      return { error: "Category is required", status: 400 };
    }
    const category = await CategoryModel.findById(input.category_id);
    if (!category) {
      return { error: "Category not found", status: 400 };
    }

    // Validate category type matches transaction type
    if (category.type !== input.type) {
      return {
        error: `Category '${category.name}' is for ${category.type}, not ${input.type}`,
        status: 400,
      };
    }

    // Validate date
    if (!input.date) {
      return { error: "Date is required", status: 400 };
    }

    const row = await TransactionModel.create({ ...input, user_id: userId });
    return { data: toTransaction(row), status: 201 };
  },

  /**
   * Delete a transaction. Verifies ownership via the model's scoped delete.
   */
  async remove(
    userId: string,
    transactionId: string
  ): Promise<{ error?: string; status: number }> {
    if (!transactionId) {
      return { error: "Transaction ID is required", status: 400 };
    }

    const deleted = await TransactionModel.deleteById(transactionId, userId);
    if (!deleted) {
      return { error: "Transaction not found or not owned by you", status: 404 };
    }

    return { status: 200 };
  },
};
