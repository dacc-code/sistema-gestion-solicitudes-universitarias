import { CentroNotificaciones } from "@/components/notificaciones/centro-notificaciones";
import { getCurrentUser } from "@/lib/auth";
import { listarNotificaciones } from "@/modules/notificaciones/service";

export const dynamic = "force-dynamic";

export default async function NotificacionesPage() {
  const user = (await getCurrentUser())!;
  const notificaciones = await listarNotificaciones(user, { page: 1, pageSize: 100 });
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Notificaciones</h2>
        <p className="mt-1 text-sm text-slate-500">
          Avisos internos de registro, asignación, cambios de estado y soluciones.
        </p>
      </div>
      <CentroNotificaciones iniciales={notificaciones.items} />
    </div>
  );
}
