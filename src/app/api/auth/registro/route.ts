import { NextResponse } from "next/server";
import { errorResponse, leerBody } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { badRequest } from "@/lib/errors";
import { prisma } from "@/lib/db";
import { registroPublicoSchema } from "@/modules/usuarios/schemas";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (await getCurrentUser()) {
      return NextResponse.json(
        { error: { code: "ALREADY_AUTHENTICATED", message: "Cierre la sesión primero" } },
        { status: 409 },
      );
    }
    const d = registroPublicoSchema.parse(await leerBody(request));
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: d.email,
      password: d.password,
      options: { data: { nombre: d.nombre, apellido: d.apellido } },
    });
    if (error) throw badRequest(error.message);
    if (data.user) {
      const role = await prisma.role.findUnique({ where: { name: "ESTUDIANTE" } });
      if (!role) throw badRequest("No hay rol de estudiante configurado");
      await prisma.usuario.upsert({
        where: { email: d.email },
        create: {
          id: data.user.id,
          nombre: d.nombre,
          apellido: d.apellido,
          email: d.email,
          passwordHash: "",
          activo: true,
          roleId: role.id,
        },
        update: { activo: true },
      });
    }
    if (data.session) await supabase.auth.setSession(data.session);
    const user = await getCurrentUser();
    if (!user) throw badRequest("No se pudo completar el registro del usuario");
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
