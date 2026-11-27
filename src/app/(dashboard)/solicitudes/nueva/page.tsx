import { redirect } from "next/navigation";
import { FormularioSolicitud } from "@/components/solicitudes/formulario-solicitud";
import { getCurrentUser } from "@/lib/auth";
import { puede } from "@/lib/rbac";
import { listarCategorias } from "@/modules/categorias/service";

export default async function NuevaSolicitudPage() {
  const user = (await getCurrentUser())!;
  if (!puede(user, "solicitud:crear")) redirect("/solicitudes");
  const categorias = await listarCategorias(false);
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Nueva solicitud</h2>
        <p className="mt-1 text-sm text-slate-500">
          El estado inicial será <strong>Registrada</strong>. Recibirá un número de identificación al guardar.
        </p>
      </div>
      <FormularioSolicitud categorias={categorias} />
    </div>
  );
}
