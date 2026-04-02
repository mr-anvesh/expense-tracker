import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { JWTPayload } from "@/types";

const JWT_SECRET: string = process.env.JWT_SECRET || "";
const SALT_ROUNDS = 12;
const TOKEN_EXPIRY = "7d";

/**
 * Hash a plaintext password with bcrypt.
 * Generates a unique salt per user with cost-factor 12.
 * Returns both the hash and the salt for storage.
 */
export async function hashPassword(
  password: string
): Promise<{ hash: string; salt: string }> {
  const salt: string = await bcrypt.genSalt(SALT_ROUNDS);
  const hash: string = await bcrypt.hash(password, salt);
  return { hash, salt };
}

/**
 * Verify a plaintext password against the stored bcrypt hash.
 * bcrypt.compare handles salt extraction internally.
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Sign a JWT containing the user's ID as the `sub` claim.
 * Token expires in 7 days.
 */
export function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

/**
 * Verify an incoming JWT and return the decoded payload.
 * Throws if the token is invalid or expired.
 */
export function verifyToken(token: string): JWTPayload {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
}
