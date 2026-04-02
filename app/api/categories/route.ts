import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/requireAuth";
import { CategoryController } from "@/controllers/CategoryController";
import type { CreateCategoryInput } from "@/types";

/**
 * GET /api/categories
 * Lists all categories (default + custom).
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const auth = requireAuth(request);
    if (auth instanceof NextResponse) return auth;

    const result = await CategoryController.list();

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
 * POST /api/categories
 * Creates a new custom category.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const auth = requireAuth(request);
    if (auth instanceof NextResponse) return auth;

    const body = (await request.json()) as CreateCategoryInput;
    const result = await CategoryController.create(body);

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
