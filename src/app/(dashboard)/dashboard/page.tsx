import Link from "next/link";
import { ArrowRight, ClipboardList, FilePlus2 } from "lucide-react";
import { BadgeEstado, BadgePrioridad } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { getCurrentUser } from "@/lib/auth";
import { fechaCorta } from "@/lib/utils";
import { generarResumen } from "@/modules/reportes/service";
import { listarSolicitudes } from "@/modules/solicitudes/service";
import type { SolicitudDTO } from "@/types";

function Metrica({ titulo, valor, tono }: { titulo: string; valor: number; tono: string }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{titulo}</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{valor}</p>
        </div>
        <span className={`grid h-11 w-11 place-items-center rounded-xl ${tono}`}>
          <ClipboardList size={20} />
        </span>
      </CardContent>
    </Card>
  );
}

export default async function DashboardPage() {
  const user = (await getCurrentUser())!;
  const recientes = await listarSolicitudes(user, { page: 1, pageSize: 6 });
  const esSupervisor = user.role === "SUPERVISOR" || user.role === "ADMINISTRADOR";
  const resumen = esSupervisor ? await generarResumen(user) : null;
  const total = recientes.total;

  const metricas = resumen
    ? [
        ["Total de solicitudes", resumen.totales.total, "bg-brand-50 text-brand-600"],
        ["Registradas", resumen.totales.registradas, "bg-sky-50 text-sky-600"],
        ["En proceso", resumen.totales.enProceso, "bg-amber-50 text-amber-600"],
        ["Resueltas", resumen.totales.resueltas, "bg-emerald-50 text-emerald-600"],
      ]
    : [
        [
          user.role === "ESTUDIANTE" ? "Mis solicitudes" : "Solicitudes asignadas",
          total,
          "bg-brand-50 text-brand-600",
        ],
        [
          user.role === "ESTUDIANTE" ? "En proceso" : "En proceso",
          recientes.items.filter((s) => s.estado === "EN_PROCESO").length,
          "bg-amber-50 text-amber-600",
        ],
        [
          "Resueltas",
          recientes.items.filter((s) => s.estado === "RESUELTA").length,
          "bg-emerald-50 text-emerald-600",
        ],
      ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Hola, {user.nombre}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Aquí tiene el estado actual de las solicitudes del sistema.
          </p>
        </div>
        {(user.role === "ESTUDIANTE" || user.role === "ADMINISTRADOR") && (
          <Link href="/solicitudes/nueva">
            <Button>
              <FilePlus2 size={16} /> Nueva solicitud
            </Button>
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricas.map(([titulo, valor, tono]) => (
          <Metrica key={titulo as string} titulo={titulo as string} valor={valor as number} tono={tono as string} />
        ))}
      </div>

      {resumen && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Solicitudes por categoría</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {resumen.porCategoria.length === 0 && (
                <p className="text-sm text-slate-500">No hay datos para el periodo.</p>
              )}
              {resumen.porCategoria.map((c) => {
                const pct = resumen.totales.total ? (c.value / resumen.totales.total) * 100 : 0;
                return (
                  <div key={c.label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="text-slate-600">{c.label}</span>
                      <span className="font-semibold text-slate-800">{c.value}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Actividad reciente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-600">
                Se registraron <strong>{resumen.totales.registradas}</strong> solicitudes,
                <strong> {resumen.totales.asignadas}</strong> asignadas y
                <strong> {resumen.totales.cerradas}</strong> cerradas.
              </p>
              <p className="text-sm text-slate-600">
                El estado con más casos es{" "}
                <strong>{resumen.porEstado[0]?.label ?? "N/A"}</strong>.
              </p>
              <Link href="/reportes" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
                Ver reportes completos <ArrowRight size={15} />
              </Link>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>
            {user.role === "ESTUDIANTE" ? "Mis últimas solicitudes" : "Últimas solicitudes"}
          </CardTitle>
          <Link href="/solicitudes" className="text-sm font-semibold text-brand-600 hover:underline">
            Ver todas
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recientes.items.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-500">Todavía no hay solicitudes para mostrar.</p>
              {(user.role === "ESTUDIANTE" || user.role === "ADMINISTRADOR") && (
                <Link href="/solicitudes/nueva" className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline">
                  Registrar la primera solicitud
                </Link>
              )}
            </div>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Código</Th>
                  <Th>Descripción</Th>
                  <Th>Categoría</Th>
                  <Th>Prioridad</Th>
                  <Th>Estado</Th>
                  <Th>Fecha</Th>
                </tr>
              </thead>
              <tbody>
                {recientes.items.map((s: SolicitudDTO) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <Td>
                      <Link href={`/solicitudes/${s.id}`} className="font-semibold text-brand-600 hover:underline">
                        {s.codigo}
                      </Link>
                    </Td>
                    <Td className="max-w-xs truncate">{s.descripcion}</Td>
                    <Td>{s.categoriaNombre}</Td>
                    <Td><BadgePrioridad prioridad={s.prioridad} /></Td>
                    <Td><BadgeEstado estado={s.estado} /></Td>
                    <Td>{fechaCorta(s.fechaRegistro)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
