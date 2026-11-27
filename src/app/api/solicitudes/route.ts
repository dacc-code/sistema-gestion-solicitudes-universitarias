import { NextResponse } from "next/server";
import { errorResponse, leerBody, queryObject } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import {
  crearSolicitud,
  listarSolicitudes,
} from "@/modules/solicitudes/service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const actor = await requireUser();
    return NextResponse.json(
      await listarSolicitudes(actor, queryObject(request)),
    );
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireUser();
    const item = await crearSolicitud(actor, await leerBody(request));
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
