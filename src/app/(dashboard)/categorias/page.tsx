import { redirect } from "next/navigation";
import { GestionCategorias } from "@/components/categorias/gestion-categorias";
import { getCurrentUser } from "@/lib/auth";
import { listarCategorias } from "@/modules/categorias/service";

export const dynamic = "force-dynamic";

export default async function CategoriasPage() {
  const user = (await getCurrentUser())!;
  if (user.role !== "ADMINISTRADOR") redirect("/dashboard");
  const categorias = await listarCategorias(true);
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Categorías de servicios</h2>
        <p className="mt-1 text-sm text-slate-500">
          Administre los tipos de solicitudes disponibles para los estudiantes.
        </p>
      </div>
      <GestionCategorias iniciales={categorias} />
    </div>
  );
}
