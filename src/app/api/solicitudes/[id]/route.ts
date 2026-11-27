import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { obtenerSolicitud } from "@/modules/solicitudes/service";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  try {
    const actor = await requireUser();
    const { id } = await ctx.params;
    return NextResponse.json({ item: await obtenerSolicitud(actor, id) });
  } catch (error) {
    return errorResponse(error);
  }
}
