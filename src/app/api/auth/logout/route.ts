import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { clearSessionCookie, requireUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  try {
    await requireUser();
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
