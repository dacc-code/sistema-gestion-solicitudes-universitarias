import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { listarRoles } from "@/modules/usuarios/service";

export const runtime = "nodejs";

export async function GET() {
  try {
    await requireRole("ADMINISTRADOR");
    return NextResponse.json({ items: await listarRoles() });
  } catch (error) {
    return errorResponse(error);
  }
}
