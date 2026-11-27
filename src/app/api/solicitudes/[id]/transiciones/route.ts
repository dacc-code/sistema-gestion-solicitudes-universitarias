import { NextResponse } from "next/server";
import { errorResponse, leerBody } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { cambiarEstado } from "@/modules/solicitudes/service";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  try {
    const actor = await requireUser();
    const { id } = await ctx.params;
    const item = await cambiarEstado(actor, id, await leerBody(request));
    return NextResponse.json({ item });
  } catch (error) {
    return errorResponse(error);
  }
}
