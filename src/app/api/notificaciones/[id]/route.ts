import { NextResponse } from "next/server";
import { errorResponse, leerBody } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { marcarLeida } from "@/modules/notificaciones/service";
import { z } from "zod";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const actor = await requireUser();
    const { id } = await ctx.params;
    const body = z.object({ leida: z.literal(true) }).parse(await leerBody(request));
    const item = await marcarLeida(actor, id);
    return NextResponse.json({ item, ...body });
  } catch (error) {
    return errorResponse(error);
  }
}
