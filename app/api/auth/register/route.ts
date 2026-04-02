import { NextRequest, NextResponse } from "next/server";
import { AuthController } from "@/controllers/AuthController";

/**
 * POST /api/auth/register
 * Thin route handler — parses request, delegates to AuthController.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json() as { username?: string; password?: string };
    const result = await AuthController.register(
      body.username ?? "",
      body.password ?? ""
    );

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
