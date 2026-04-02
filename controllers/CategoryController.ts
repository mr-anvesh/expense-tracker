import { CategoryModel } from "@/models/CategoryModel";
import type { Category, CategoryRow, CreateCategoryInput } from "@/types";

/**
 * Helper to map a CategoryRow (DB shape) to a Category (API shape).
 */
function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    isCustom: row.is_custom,
    createdAt: row.created_at,
  };
}

/**
 * CategoryController — business logic for categories.
 * Manages listing and creation with uniqueness checks.
 * Never touches Supabase directly.
 */
export const CategoryController = {
  /**
   * List all categories (default + custom).
   */
  async list(): Promise<{ data?: Category[]; error?: string; status: number }> {
    const rows = await CategoryModel.findAll();
    return { data: rows.map(toCategory), status: 200 };
  },

  /**
   * Create a new custom category.
   * Validates that name is non-empty and no duplicate exists for the same type.
   */
  async create(
    input: CreateCategoryInput
  ): Promise<{ data?: Category; error?: string; status: number }> {
    // Validate name
    if (!input.name || typeof input.name !== "string" || input.name.trim().length === 0) {
      return { error: "Category name is required", status: 400 };
    }

    // Validate type
    if (!input.type || !["income", "expense"].includes(input.type)) {
      return { error: "Type must be 'income' or 'expense'", status: 400 };
    }

    // Check for duplicate name+type
    const existing = await CategoryModel.findByNameAndType(
      input.name.trim(),
      input.type
    );
    if (existing) {
      return {
        error: `A ${input.type} category named '${input.name.trim()}' already exists`,
        status: 409,
      };
    }

    const row = await CategoryModel.create({
      name: input.name.trim(),
      type: input.type,
      is_custom: true,
    });
    return { data: toCategory(row), status: 201 };
  },
};
