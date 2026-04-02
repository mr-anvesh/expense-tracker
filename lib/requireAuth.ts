import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

/**
 * Guard function for protected API routes.
 * Extracts the Bearer token from the Authorization header,
 * verifies it, and returns the authenticated user's ID.
 *
 * Returns a NextResponse with 401 if auth fails — the caller must
 * check for this and short-circuit.
 */
export function requireAuth(
  request: NextRequest
): { userId: string } | NextResponse {
  const authHeader: string | null = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json(
      { error: "Unauthorized — no token provided" },
      { status: 401 }
    );
  }

  const token: string = authHeader.replace("Bearer ", "");

  try {
    const payload = verifyToken(token);
    return { userId: payload.sub };
  } catch {
    return NextResponse.json(
      { error: "Unauthorized — invalid or expired token" },
      { status: 401 }
    );
  }
}
