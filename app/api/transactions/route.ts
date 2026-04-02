import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/requireAuth";
import { TransactionController } from "@/controllers/TransactionController";
import type { TransactionFilters, CreateTransactionInput } from "@/types";

/**
 * GET /api/transactions
 * Lists transactions for the authenticated user, with optional filters.
 * Query params: type, category, from, to
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const auth = requireAuth(request);
    if (auth instanceof NextResponse) return auth;

    const { searchParams } = new URL(request.url);
    const filters: TransactionFilters = {};

    const type = searchParams.get("type");
    if (type === "income" || type === "expense") filters.type = type;

    const category = searchParams.get("category");
    if (category) filters.category = category;

    const from = searchParams.get("from");
    if (from) filters.from = from;

    const to = searchParams.get("to");
    if (to) filters.to = to;

    const result = await TransactionController.list(auth.userId, filters);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ data: result.data }, { status: result.status });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/transactions
 * Creates a new transaction for the authenticated user.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const auth = requireAuth(request);
    if (auth instanceof NextResponse) return auth;

    const body = (await request.json()) as CreateTransactionInput;
    const result = await TransactionController.create(auth.userId, body);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ data: result.data }, { status: result.status });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
