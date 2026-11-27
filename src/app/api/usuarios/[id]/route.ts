import { NextResponse } from "next/server";
import { errorResponse, leerBody } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { actualizarUsuario, obtenerUsuario } from "@/modules/usuarios/service";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  try {
    const actor = await requireRole("ADMINISTRADOR");
    const { id } = await ctx.params;
    return NextResponse.json({ user: await obtenerUsuario(actor, id) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const actor = await requireRole("ADMINISTRADOR");
    const { id } = await ctx.params;
    const user = await actualizarUsuario(actor, id, await leerBody(request));
    return NextResponse.json({ user });
  } catch (error) {
    return errorResponse(error);
  }
}
