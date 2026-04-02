import { supabaseAdmin } from "@/lib/supabase";
import type { UserRow, CreateUserInput } from "@/types";

/**
 * UserModel — all `users` table queries.
 * Uses the admin (service_role) client to bypass RLS.
 * No business logic — only raw DB access.
 */
export const UserModel = {
  /**
   * Find a user by their username.
   * Returns null if no match is found.
   */
  async findByUsername(username: string): Promise<UserRow | null> {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("username", username)
      .single();

    if (error && error.code === "PGRST116") {
      // PGRST116 = "no rows returned" — not a real error
      return null;
    }
    if (error) throw new Error(error.message);
    return data as UserRow;
  },

  /**
   * Create a new user record.
   * Expects pre-hashed password and salt.
   */
  async create(input: CreateUserInput): Promise<UserRow> {
    const { data, error } = await supabaseAdmin
      .from("users")
      .insert({
        username: input.username,
        password_hash: input.password_hash,
        salt: input.salt,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as UserRow;
  },
};
