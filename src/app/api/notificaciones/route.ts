import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, queryObject } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { listarNotificaciones } from "@/modules/notificaciones/service";

export const runtime = "nodejs";

const filtros = z.object({
  leida: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

export async function GET(request: Request) {
  try {
    const actor = await requireUser();
    return NextResponse.json(
      await listarNotificaciones(actor, filtros.parse(queryObject(request))),
    );
  } catch (error) {
    return errorResponse(error);
  }
}
