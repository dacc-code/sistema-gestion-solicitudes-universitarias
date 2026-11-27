import { NextResponse } from "next/server";
import { errorResponse, leerBody } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { asignarSolicitud } from "@/modules/solicitudes/service";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const actor = await requireRole("ADMINISTRADOR", "SUPERVISOR");
    const { id } = await ctx.params;
    const item = await asignarSolicitud(actor, id, await leerBody(request));
    return NextResponse.json({ item });
  } catch (error) {
    return errorResponse(error);
  }
}
