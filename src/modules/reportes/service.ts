import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { forbidden } from "@/lib/errors";
import {
  ETIQUETAS_ESTADO,
  ETIQUETAS_PRIORIDAD,
} from "@/modules/solicitudes/estados";
import { listarSolicitudes } from "@/modules/solicitudes/service";
import type { Actor, EstadoSolicitud, Prioridad } from "@/types";

export const filtrosReporteSchema = z.object({
  desde: z.string().optional(),
  hasta: z.string().optional(),
  categoriaId: z.string().optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).optional(),
  responsableId: z.string().optional(),
});

type Filtros = z.infer<typeof filtrosReporteSchema>;

function whereDe(f: Filtros): Prisma.SolicitudWhereInput {
  return {
    ...(f.categoriaId ? { categoriaId: f.categoriaId } : {}),
    ...(f.prioridad ? { prioridad: f.prioridad } : {}),
    ...(f.responsableId
      ? { asignaciones: { some: { funcionarioId: f.responsableId, activa: true } } }
      : {}),
    ...(f.desde || f.hasta
      ? {
          fechaRegistro: {
            ...(f.desde ? { gte: new Date(`${f.desde}T00:00:00.000Z`) } : {}),
            ...(f.hasta ? { lte: new Date(`${f.hasta}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
  };
}

export async function generarResumen(actor: Actor, input: unknown = {}) {
  if (actor.role !== "SUPERVISOR" && actor.role !== "ADMINISTRADOR") {
    throw forbidden("Los reportes son exclusivos del supervisor y administrador");
  }
  const filtros = filtrosReporteSchema.parse(input);
  const where = whereDe(filtros);

  const [total, porEstadoRaw, porCategoriaRaw, porPrioridadRaw, porFuncionarioRaw, fechas] =
    await Promise.all([
      prisma.solicitud.count({ where }),
      prisma.solicitud.groupBy({ by: ["estado"], where, _count: { _all: true } }),
      prisma.solicitud.groupBy({ by: ["categoriaId"], where, _count: { _all: true } }),
      prisma.solicitud.groupBy({ by: ["prioridad"], where, _count: { _all: true } }),
      prisma.asignacion.groupBy({
        by: ["funcionarioId"],
        where: { activa: true, solicitud: where },
        _count: { _all: true },
      }),
      prisma.solicitud.findMany({ where, select: { fechaRegistro: true } }),
    ]);

  const estados = new Map(
    porEstadoRaw.map((r) => [r.estado, r._count._all]),
  );
  const valor = (e: EstadoSolicitud) => estados.get(e) ?? 0;
  const totales = {
    total,
    registradas: valor("REGISTRADA"),
    asignadas: valor("ASIGNADA"),
    enProceso: valor("EN_PROCESO"),
    resueltas: valor("RESUELTA"),
    cerradas: valor("CERRADA"),
    rechazadas: valor("RECHAZADA"),
    reabiertas: valor("REABIERTA"),
  };

  const idsCategoria = porCategoriaRaw.map((r) => r.categoriaId);
  const categorias = await prisma.categoria.findMany({
    where: { id: { in: idsCategoria } },
    select: { id: true, nombre: true },
  });
  const nombresCategoria = new Map(categorias.map((c) => [c.id, c.nombre]));

  const idsFuncionario = porFuncionarioRaw.map((r) => r.funcionarioId);
  const funcionarios = await prisma.usuario.findMany({
    where: { id: { in: idsFuncionario } },
    select: { id: true, nombre: true, apellido: true },
  });
  const nombresFuncionario = new Map(
    funcionarios.map((u) => [u.id, `${u.nombre} ${u.apellido}`]),
  );

  const periodos = new Map<string, number>();
  for (const f of fechas) {
    const key = f.fechaRegistro.toISOString().slice(0, 7);
    periodos.set(key, (periodos.get(key) ?? 0) + 1);
  }

  const recientes = await listarSolicitudes(actor, {
    ...filtros,
    page: 1,
    pageSize: 5,
  });

  return {
    totales,
    porEstado: porEstadoRaw
      .map((r) => ({
        label: ETIQUETAS_ESTADO[r.estado as EstadoSolicitud] ?? r.estado,
        value: r._count._all,
      }))
      .sort((a, b) => b.value - a.value),
    porCategoria: porCategoriaRaw
      .map((r) => ({
        label: nombresCategoria.get(r.categoriaId) ?? r.categoriaId,
        value: r._count._all,
      }))
      .sort((a, b) => b.value - a.value),
    porPrioridad: porPrioridadRaw
      .map((r) => ({
        label: ETIQUETAS_PRIORIDAD[r.prioridad as Prioridad] ?? r.prioridad,
        value: r._count._all,
      }))
      .sort((a, b) => b.value - a.value),
    porFuncionario: porFuncionarioRaw
      .map((r) => ({
        label: nombresFuncionario.get(r.funcionarioId) ?? r.funcionarioId,
        value: r._count._all,
      }))
      .sort((a, b) => b.value - a.value),
    porPeriodo: [...periodos.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => a.label.localeCompare(b.label)),
    recientes: recientes.items,
  };
}
