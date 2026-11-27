import { NextResponse } from "next/server";
import { errorResponse, queryObject } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { generarResumen } from "@/modules/reportes/service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const actor = await requireUser();
    return NextResponse.json(await generarResumen(actor, queryObject(request)));
  } catch (error) {
    return errorResponse(error);
  }
}
