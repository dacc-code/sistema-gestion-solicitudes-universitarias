import Link from "next/link";
import { notFound } from "next/navigation";
import { AccionesSolicitud } from "@/components/solicitudes/acciones-solicitud";
import { BadgeEstado, BadgePrioridad } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { fechaFormato } from "@/lib/utils";
import { obtenerSolicitud } from "@/modules/solicitudes/service";
import { listarFuncionarios } from "@/modules/usuarios/service";

export const dynamic = "force-dynamic";

export default async function DetalleSolicitudPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = (await getCurrentUser())!;
  const { id } = await params;
  let solicitud;
  try {
    solicitud = await obtenerSolicitud(user, id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
  const funcionarios = await listarFuncionarios();

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/solicitudes" className="text-sm font-medium text-brand-600 hover:underline">
            ← Volver al listado
          </Link>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">{solicitud.codigo}</h2>
          <p className="mt-1 text-sm text-slate-500">
            Registrada el {fechaFormato(solicitud.fechaRegistro)} por {solicitud.solicitanteNombre}
          </p>
        </div>
        <div className="flex gap-2">
          <BadgeEstado estado={solicitud.estado} />
          <BadgePrioridad prioridad={solicitud.prioridad} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle>Descripción de la solicitud</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{solicitud.descripcion}</p>
              <div className="grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
                <p><span className="text-slate-500">Categoría:</span> <strong>{solicitud.categoriaNombre}</strong></p>
                <p><span className="text-slate-500">Responsable:</span> <strong>{solicitud.responsable?.nombre ?? "Sin asignar"}</strong></p>
              </div>
              {solicitud.solucion && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-xs font-semibold uppercase text-emerald-700">Solución registrada</p>
                  <p className="mt-1 text-sm text-emerald-900">{solicitud.solucion}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Observaciones</CardTitle></CardHeader>
            <CardContent>
              {solicitud.observaciones.length === 0 ? (
                <p className="text-sm text-slate-500">Todavía no hay observaciones registradas.</p>
              ) : (
                <ul className="space-y-3">
                  {solicitud.observaciones.map((o) => (
                    <li key={o.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">{o.usuarioNombre}</span>
                        <span>{fechaFormato(o.fecha)}</span>
                      </div>
                      <p className="whitespace-pre-wrap text-sm text-slate-700">{o.contenido}</p>
                      {o.tipo === "SOLUCION" && (
                        <span className="mt-2 inline-block rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                          Solución
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Historial de movimientos</CardTitle></CardHeader>
            <CardContent>
              {solicitud.historial.length === 0 ? (
                <p className="text-sm text-slate-500">No hay movimientos registrados.</p>
              ) : (
                <ol className="space-y-4 border-l-2 border-slate-100 pl-4">
                  {solicitud.historial.map((h) => (
                    <li key={h.id} className="relative">
                      <span className="absolute -left-[21px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-brand-500" />
                      <div className="flex flex-wrap items-center gap-2">
                        <BadgeEstado estado={h.estadoNuevo as never} />
                        <span className="text-xs text-slate-500">{fechaFormato(h.fecha)}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-700">{h.observacion}</p>
                      <p className="text-xs text-slate-500">Por {h.usuarioNombre}</p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Asignaciones</CardTitle></CardHeader>
            <CardContent>
              {solicitud.asignaciones.length === 0 ? (
                <p className="text-sm text-slate-500">Sin asignaciones registradas.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {solicitud.asignaciones.map((a) => (
                    <li key={a.id} className="rounded-lg border border-slate-100 p-3">
                      <p className="font-medium text-slate-800">{a.funcionarioNombre}</p>
                      <p className="text-xs text-slate-500">{fechaFormato(a.fechaAsignacion)}</p>
                      {a.motivo && <p className="mt-1 text-xs text-slate-600">{a.motivo}</p>}
                      {a.activa && <span className="mt-1 inline-block rounded bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">Activa</span>}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <AccionesSolicitud solicitud={solicitud} user={user} funcionarios={funcionarios} />
        </div>
      </div>
    </div>
  );
}
