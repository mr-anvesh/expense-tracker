import { UserModel } from "@/models/UserModel";
import { hashPassword, verifyPassword, signToken } from "@/lib/auth";
import type { AuthPayload } from "@/types";

/**
 * AuthController — business logic for registration and login.
 * Calls UserModel for DB access. Never touches Supabase directly.
 */
export const AuthController = {
  /**
   * Register a new user.
   * Validates inputs, checks for duplicate usernames, hashes password,
   * and creates the user record.
   */
  async register(
    username: string,
    password: string
  ): Promise<{ data?: AuthPayload; error?: string; status: number }> {
    // Input validation
    if (!username || typeof username !== "string" || username.trim().length < 3) {
      return { error: "Username must be at least 3 characters", status: 400 };
    }
    if (!password || typeof password !== "string" || password.length < 6) {
      return { error: "Password must be at least 6 characters", status: 400 };
    }

    const trimmedUsername = username.trim().toLowerCase();

    // Check for duplicate
    const existing = await UserModel.findByUsername(trimmedUsername);
    if (existing) {
      return { error: "Username already taken", status: 409 };
    }

    // Hash password with bcrypt (cost factor 12)
    const { hash, salt } = await hashPassword(password);

    // Create user in DB
    const user = await UserModel.create({
      username: trimmedUsername,
      password_hash: hash,
      salt,
    });

    // Issue JWT
    const token = signToken(user.id);

    return {
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          createdAt: user.created_at,
        },
      },
      status: 201,
    };
  },

  /**
   * Log in an existing user.
   * Verifies credentials and issues a JWT on success.
   * Returns the same generic error for both "not found" and "wrong password".
   */
  async login(
    username: string,
    password: string
  ): Promise<{ data?: AuthPayload; error?: string; status: number }> {
    if (!username || !password) {
      return { error: "Username and password are required", status: 400 };
    }

    const trimmedUsername = username.trim().toLowerCase();

    // Lookup user — generic error if not found
    const user = await UserModel.findByUsername(trimmedUsername);
    if (!user) {
      return { error: "Invalid username or password", status: 401 };
    }

    // Verify password — generic error if mismatch
    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return { error: "Invalid username or password", status: 401 };
    }

    // Issue JWT
    const token = signToken(user.id);

    return {
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          createdAt: user.created_at,
        },
      },
      status: 200,
    };
  },
};
