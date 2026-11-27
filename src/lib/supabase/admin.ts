import { conflict } from "@/lib/errors";
import { createAdminClient } from "@/lib/supabase/server";

interface DatosAuth {
  email: string;
  password: string;
  nombre: string;
  apellido: string;
}

/** Crea el usuario en Supabase Auth. Devuelve null si no hay configuración (tests). */
export async function crearCuentaAuth(datos: DatosAuth): Promise<string | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: datos.email,
    password: datos.password,
    email_confirm: true,
    user_metadata: { nombre: datos.nombre, apellido: datos.apellido },
  });
  if (error || !data.user) {
    throw conflict(error?.message ?? "No se pudo crear el usuario en Supabase Auth", "AUTH_ERROR");
  }
  return data.user.id;
}

export async function actualizarCuentaAuth(
  id: string,
  datos: Partial<DatosAuth>,
): Promise<void> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(id, {
    ...(datos.email ? { email: datos.email } : {}),
    ...(datos.password ? { password: datos.password } : {}),
    ...(datos.nombre || datos.apellido
      ? {
          user_metadata: {
            ...(datos.nombre ? { nombre: datos.nombre } : {}),
            ...(datos.apellido ? { apellido: datos.apellido } : {}),
          },
        }
      : {}),
  });
  if (error) throw conflict(error.message, "AUTH_ERROR");
}
