import { redirect } from "next/navigation";
import { GestionUsuarios } from "@/components/usuarios/gestion-usuarios";
import { getCurrentUser } from "@/lib/auth";
import { listarUsuarios } from "@/modules/usuarios/service";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const user = (await getCurrentUser())!;
  if (user.role !== "ADMINISTRADOR") redirect("/dashboard");
  const usuarios = await listarUsuarios(user, { page: 1, pageSize: 100 });
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Gestión de usuarios</h2>
        <p className="mt-1 text-sm text-slate-500">
          Registre usuarios, edite sus datos y asigne roles. Las contraseñas se almacenan con hash.
        </p>
      </div>
      <GestionUsuarios iniciales={usuarios.items} />
    </div>
  );
}
