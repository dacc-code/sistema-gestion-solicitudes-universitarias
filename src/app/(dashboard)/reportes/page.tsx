import Link from "next/link";
import { redirect } from "next/navigation";
import { GraficoBarras, GraficoPastel } from "@/components/reportes/graficos";
import { FiltrosReporte } from "@/components/reportes/filtros-reporte";
import { BadgeEstado, BadgePrioridad } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { getCurrentUser } from "@/lib/auth";
import { fechaCorta } from "@/lib/utils";
import { listarCategorias } from "@/modules/categorias/service";
import { generarResumen } from "@/modules/reportes/service";
import { listarFuncionarios } from "@/modules/usuarios/service";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function texto(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

export default async function ReportesPage({ searchParams }: { searchParams: SearchParams }) {
  const user = (await getCurrentUser())!;
  if (user.role !== "SUPERVISOR" && user.role !== "ADMINISTRADOR") redirect("/dashboard");
  const sp = await searchParams;
  const valores = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, texto(v)])) as Record<string, string>;
  const [categorias, funcionarios, resumen] = await Promise.all([
    listarCategorias(true),
    listarFuncionarios(),
    generarResumen(user, valores),
  ]);

  const t = resumen.totales;
  const tarjetas = [
    ["Total", t.total],
    ["Registradas", t.registradas],
    ["Asignadas", t.asignadas],
    ["En proceso", t.enProceso],
    ["Resueltas", t.resueltas],
    ["Cerradas", t.cerradas],
    ["Rechazadas", t.rechazadas],
    ["Reabiertas", t.reabiertas],
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Reportes y estadísticas</h2>
        <p className="mt-1 text-sm text-slate-500">
          Indicadores calculados en tiempo real sobre la base de datos del sistema.
        </p>
      </div>

      <FiltrosReporte categorias={categorias} funcionarios={funcionarios} valores={valores} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tarjetas.map(([label, valor]) => (
          <Card key={label as string}>
            <CardContent className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label as string}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{valor as number}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card><CardContent className="p-5"><GraficoPastel datos={resumen.porEstado} titulo="Distribución por estado" /></CardContent></Card>
        <Card><CardContent className="p-5"><GraficoBarras datos={resumen.porCategoria} titulo="Solicitudes por categoría" /></CardContent></Card>
        <Card><CardContent className="p-5"><GraficoBarras datos={resumen.porPrioridad} titulo="Solicitudes por prioridad" /></CardContent></Card>
        <Card><CardContent className="p-5"><GraficoBarras datos={resumen.porFuncionario} titulo="Solicitudes por funcionario (asignación activa)" /></CardContent></Card>
        <Card className="lg:col-span-2"><CardContent className="p-5"><GraficoBarras datos={resumen.porPeriodo} titulo="Solicitudes por periodo (mes de registro)" /></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Solicitudes recientes</CardTitle></CardHeader>
        <CardContent className="p-0">
          {resumen.recientes.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">No hay solicitudes en el periodo seleccionado.</p>
          ) : (
            <Table>
              <thead><tr><Th>Código</Th><Th>Solicitante</Th><Th>Categoría</Th><Th>Prioridad</Th><Th>Estado</Th><Th>Fecha</Th></tr></thead>
              <tbody>
                {resumen.recientes.map((s) => (
                  <tr key={s.id}>
                    <Td><Link href={`/solicitudes/${s.id}`} className="font-semibold text-brand-600 hover:underline">{s.codigo}</Link></Td>
                    <Td>{s.solicitanteNombre}</Td>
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
