import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/requireAuth";
import { DashboardController } from "@/controllers/DashboardController";
import type { TransactionFilters } from "@/types";

/**
 * GET /api/dashboard
 * Returns aggregated dashboard data for the authenticated user.
 * Query params: from, to, type, category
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

    const result = await DashboardController.getSummary(auth.userId, filters);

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
