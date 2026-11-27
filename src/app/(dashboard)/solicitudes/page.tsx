import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { FiltrosSolicitudes } from "@/components/solicitudes/filtros-solicitudes";
import { BadgeEstado, BadgePrioridad } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { getCurrentUser } from "@/lib/auth";
import { fechaCorta } from "@/lib/utils";
import { listarCategorias } from "@/modules/categorias/service";
import { listarSolicitudes } from "@/modules/solicitudes/service";
import { listarFuncionarios } from "@/modules/usuarios/service";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function texto(valor: string | string[] | undefined): string {
  return Array.isArray(valor) ? (valor[0] ?? "") : (valor ?? "");
}

export default async function SolicitudesPage({ searchParams }: { searchParams: SearchParams }) {
  const user = (await getCurrentUser())!;
  const sp = await searchParams;
  const valores = Object.fromEntries(
    Object.entries(sp).map(([k, v]) => [k, texto(v)]),
  ) as Record<string, string>;
  const page = Number(valores.page ?? 1) || 1;
  const [categorias, funcionarios, resultado] = await Promise.all([
    listarCategorias(true),
    listarFuncionarios(),
    listarSolicitudes(user, { ...valores, page, pageSize: 10 }),
  ]);

  const hrefPagina = (n: number) => {
    const params = new URLSearchParams(valores);
    params.set("page", String(n));
    return `/solicitudes?${params.toString()}`;
  };

  const titulo =
    user.role === "ESTUDIANTE"
      ? "Mis solicitudes"
      : user.role === "FUNCIONARIO"
        ? "Solicitudes asignadas"
        : "Todas las solicitudes";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{titulo}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {resultado.total} {resultado.total === 1 ? "resultado" : "resultados"} encontrados
          </p>
        </div>
        {(user.role === "ESTUDIANTE" || user.role === "ADMINISTRADOR") && (
          <Link href="/solicitudes/nueva">
            <Button><FilePlus2 size={16} /> Nueva solicitud</Button>
          </Link>
        )}
      </div>

      <FiltrosSolicitudes
        categorias={categorias}
        funcionarios={funcionarios}
        valores={valores}
        mostrarResponsable={user.role === "ADMINISTRADOR" || user.role === "SUPERVISOR"}
      />

      <Card>
        <CardHeader>
          <CardTitle>Listado de solicitudes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {resultado.items.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-medium text-slate-700">No se encontraron solicitudes</p>
              <p className="mt-1 text-sm text-slate-500">
                Ajuste los filtros o registre una nueva solicitud.
              </p>
            </div>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Código</Th>
                  <Th>Solicitante</Th>
                  <Th>Categoría</Th>
                  <Th>Descripción</Th>
                  <Th>Prioridad</Th>
                  <Th>Estado</Th>
                  <Th>Responsable</Th>
                  <Th>Fecha</Th>
                </tr>
              </thead>
              <tbody>
                {resultado.items.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <Td>
                      <Link href={`/solicitudes/${s.id}`} className="font-semibold text-brand-600 hover:underline">
                        {s.codigo}
                      </Link>
                    </Td>
                    <Td>{s.solicitanteNombre}</Td>
                    <Td>{s.categoriaNombre}</Td>
                    <Td className="max-w-[18rem] truncate">{s.descripcion}</Td>
                    <Td><BadgePrioridad prioridad={s.prioridad} /></Td>
                    <Td><BadgeEstado estado={s.estado} /></Td>
                    <Td>{s.responsable?.nombre ?? "Sin asignar"}</Td>
                    <Td>{fechaCorta(s.fechaRegistro)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      {resultado.total > resultado.pageSize && (
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>
            Página {resultado.page} de {Math.ceil(resultado.total / resultado.pageSize)}
          </span>
          <div className="flex gap-2">
            {resultado.page > 1 && (
              <Link href={hrefPagina(resultado.page - 1)}><Button variant="secondary" size="sm">Anterior</Button></Link>
            )}
            {resultado.page * resultado.pageSize < resultado.total && (
              <Link href={hrefPagina(resultado.page + 1)}><Button variant="secondary" size="sm">Siguiente</Button></Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
