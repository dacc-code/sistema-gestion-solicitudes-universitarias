import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, leerBody } from "@/lib/api";
import {
  createSessionToken,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { unauthorized } from "@/lib/errors";

export const runtime = "nodejs";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const d = loginSchema.parse(await leerBody(request));
    const user = await prisma.usuario.findUnique({
      where: { email: d.email },
      include: { role: true },
    });
    if (!user || !user.activo || !(await verifyPassword(d.password, user.passwordHash))) {
      throw unauthorized("Correo o contraseña incorrectos");
    }
    const role = user.role.name as "ADMINISTRADOR" | "ESTUDIANTE" | "FUNCIONARIO" | "SUPERVISOR";
    const token = await createSessionToken({ sub: user.id, role, email: user.email });
    await setSessionCookie(token);
    return NextResponse.json({
      user: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        activo: user.activo,
        role,
        roleId: user.roleId,
        createdAt: user.createdAt.toISOString(),
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
