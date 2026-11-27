import { prisma } from "@/lib/db";
import { forbidden, unauthorized } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import type { Actor, Rol } from "@/types";

/**
 * La sesión la gestiona Supabase Auth. El rol y los datos de negocio siguen en
 * la tabla pública `usuarios`, enlazada por el mismo id que auth.users.
 */
export async function getCurrentUser(): Promise<Actor | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;

  const dbUser = await prisma.usuario.findFirst({
    where: { email: user.email, activo: true },
    include: { role: true },
  });
  if (!dbUser) return null;

  return {
    id: dbUser.id,
    nombre: dbUser.nombre,
    apellido: dbUser.apellido,
    email: dbUser.email,
    role: dbUser.role.name as Rol,
    activo: dbUser.activo,
  };
}

export async function requireUser(): Promise<Actor> {
  const user = await getCurrentUser();
  if (!user) throw unauthorized();
  return user;
}

export async function requireRole(...roles: Rol[]): Promise<Actor> {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw forbidden();
  return user;
}
