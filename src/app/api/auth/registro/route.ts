import { NextResponse } from "next/server";
import { errorResponse, leerBody } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { registroPublicoEstudiante } from "@/modules/usuarios/service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (await getCurrentUser()) {
      return NextResponse.json(
        { error: { code: "ALREADY_AUTHENTICATED", message: "Cierre la sesión primero" } },
        { status: 409 },
      );
    }
    const user = await registroPublicoEstudiante(await leerBody(request));
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
