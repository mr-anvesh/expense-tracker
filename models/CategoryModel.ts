import { supabaseAdmin } from "@/lib/supabase";
import type { CategoryRow, CreateCategoryInput } from "@/types";

/**
 * CategoryModel — all `categories` table queries.
 * No business logic — only raw DB access.
 */
export const CategoryModel = {
  /**
   * Fetch all categories (default + custom), ordered by name.
   */
  async findAll(): Promise<CategoryRow[]> {
    const { data, error } = await supabaseAdmin
      .from("categories")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []) as CategoryRow[];
  },

  /**
   * Find a single category by its ID.
   */
  async findById(id: string): Promise<CategoryRow | null> {
    const { data, error } = await supabaseAdmin
      .from("categories")
      .select("*")
      .eq("id", id)
      .single();

    if (error && error.code === "PGRST116") return null;
    if (error) throw new Error(error.message);
    return data as CategoryRow;
  },

  /**
   * Find a category by name and type (for uniqueness checks).
   */
  async findByNameAndType(
    name: string,
    type: "income" | "expense"
  ): Promise<CategoryRow | null> {
    const { data, error } = await supabaseAdmin
      .from("categories")
      .select("*")
      .ilike("name", name)
      .eq("type", type)
      .single();

    if (error && error.code === "PGRST116") return null;
    if (error) throw new Error(error.message);
    return data as CategoryRow;
  },

  /**
   * Create a new custom category.
   */
  async create(input: CreateCategoryInput): Promise<CategoryRow> {
    const { data, error } = await supabaseAdmin
      .from("categories")
      .insert({
        name: input.name,
        type: input.type,
        is_custom: input.is_custom ?? true,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as CategoryRow;
  },
};
