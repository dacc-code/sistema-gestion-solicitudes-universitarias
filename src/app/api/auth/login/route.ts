import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, leerBody } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { unauthorized } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const d = loginSchema.parse(await leerBody(request));
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(d);
    if (error) throw unauthorized("Correo o contraseña incorrectos");
    const user = await getCurrentUser();
    if (!user) throw unauthorized("El usuario no está registrado en el sistema");
    return NextResponse.json({ user });
  } catch (error) {
    return errorResponse(error);
  }
}
