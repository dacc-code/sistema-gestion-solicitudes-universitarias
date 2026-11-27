import { NextResponse } from "next/server";
import { errorResponse, leerBody, queryObject } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import {
  crearUsuario,
  listarUsuarios,
} from "@/modules/usuarios/service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const actor = await requireRole("ADMINISTRADOR");
    return NextResponse.json(await listarUsuarios(actor, queryObject(request)));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireRole("ADMINISTRADOR");
    const user = await crearUsuario(actor, await leerBody(request));
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
