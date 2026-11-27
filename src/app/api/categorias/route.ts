import { NextResponse } from "next/server";
import { errorResponse, leerBody, queryObject } from "@/lib/api";
import { requireRole, requireUser } from "@/lib/auth";
import { crearCategoria, listarCategorias } from "@/modules/categorias/service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requireUser();
    const q = queryObject(request);
    return NextResponse.json({
      items: await listarCategorias(q.incluirInactivas === "true"),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireRole("ADMINISTRADOR");
    const item = await crearCategoria(actor, await leerBody(request));
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
