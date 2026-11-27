import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { marcarTodasLeidas } from "@/modules/notificaciones/service";

export const runtime = "nodejs";

export async function POST() {
  try {
    const actor = await requireUser();
    const count = await marcarTodasLeidas(actor);
    return NextResponse.json({ ok: true, count });
  } catch (error) {
    return errorResponse(error);
  }
}
