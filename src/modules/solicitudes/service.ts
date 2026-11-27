import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { badRequest, conflict, forbidden, notFound } from "@/lib/errors";
import { puede } from "@/lib/rbac";
import {
  crearNotificaciones,
  notificarPorRoles,
  type Tx,
} from "@/modules/notificaciones/service";
import {
  asignarSchema,
  crearSolicitudSchema,
  listarSolicitudesSchema,
  observacionSchema,
  transicionSchema,
} from "@/modules/solicitudes/schemas";
import {
  validarEscritura,
  validarTransicion,
} from "@/modules/solicitudes/estados";
import type {
  Actor,
  EstadoSolicitud,
  Page,
  SolicitudDTO,
  Prioridad,
} from "@/types";

const incluir = {
  solicitante: { select: { id: true, nombre: true, apellido: true } },
  categoria: { select: { id: true, nombre: true } },
  asignaciones: {
    include: { funcionario: { select: { id: true, nombre: true, apellido: true } } },
    orderBy: { fechaAsignacion: "desc" as const },
  },
  historial: {
    include: { usuario: { select: { id: true, nombre: true, apellido: true } } },
    orderBy: { fecha: "desc" as const },
  },
  observaciones: {
    include: { usuario: { select: { id: true, nombre: true, apellido: true } } },
    orderBy: { fecha: "desc" as const },
  },
} satisfies Prisma.SolicitudInclude;

type SolicitudCompleta = Prisma.SolicitudGetPayload<{ include: typeof incluir }>;

const nombreCompleto = (u: { nombre: string; apellido: string }) =>
  `${u.nombre} ${u.apellido}`.trim();

export function toSolicitudDTO(s: SolicitudCompleta): SolicitudDTO {
  const activa = s.asignaciones.find((a) => a.activa) ?? null;
  return {
    id: s.id,
    codigo: s.codigo,
    fechaRegistro: s.fechaRegistro.toISOString(),
    descripcion: s.descripcion,
    prioridad: s.prioridad as Prioridad,
    estado: s.estado as EstadoSolicitud,
    solucion: s.solucion,
    solicitanteId: s.solicitanteId,
    solicitanteNombre: nombreCompleto(s.solicitante),
    categoriaId: s.categoriaId,
    categoriaNombre: s.categoria.nombre,
    responsable: activa
      ? { id: activa.funcionarioId, nombre: nombreCompleto(activa.funcionario) }
      : null,
    asignaciones: s.asignaciones.map((a) => ({
      id: a.id,
      funcionarioId: a.funcionarioId,
      funcionarioNombre: nombreCompleto(a.funcionario),
      asignadoPorId: a.asignadoPorId,
      fechaAsignacion: a.fechaAsignacion.toISOString(),
      activa: a.activa,
      motivo: a.motivo,
    })),
    historial: s.historial.map((h) => ({
      id: h.id,
      estadoAnterior: h.estadoAnterior,
      estadoNuevo: h.estadoNuevo,
      fecha: h.fecha.toISOString(),
      usuarioId: h.usuarioId,
      usuarioNombre: nombreCompleto(h.usuario),
      observacion: h.observacion,
    })),
    observaciones: s.observaciones.map((o) => ({
      id: o.id,
      contenido: o.contenido,
      tipo: o.tipo as "OBSERVACION" | "SOLUCION",
      fecha: o.fecha.toISOString(),
      usuarioId: o.usuarioId,
      usuarioNombre: nombreCompleto(o.usuario),
    })),
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

function wherePorRol(actor: Actor): Prisma.SolicitudWhereInput {
  if (actor.role === "ESTUDIANTE") return { solicitanteId: actor.id };
  if (actor.role === "FUNCIONARIO") {
    return { asignaciones: { some: { funcionarioId: actor.id, activa: true } } };
  }
  return {};
}

function assertAcceso(
  actor: Actor,
  s: Pick<SolicitudCompleta, "solicitanteId" | "asignaciones">,
): void {
  if (actor.role === "ESTUDIANTE" && s.solicitanteId !== actor.id) {
    throw notFound("Solicitud no encontrada");
  }
  if (
    actor.role === "FUNCIONARIO" &&
    !s.asignaciones.some((a) => a.activa && a.funcionarioId === actor.id)
  ) {
    throw notFound("Solicitud no encontrada");
  }
}

async function buscar(
  id: string,
): Promise<SolicitudCompleta> {
  const s = await prisma.solicitud.findUnique({ where: { id }, include: incluir });
  if (!s) throw notFound("Solicitud no encontrada");
  return s;
}

async function buscarEnTx(tx: Tx, id: string): Promise<SolicitudCompleta> {
  const s = await tx.solicitud.findUnique({ where: { id }, include: incluir });
  if (!s) throw notFound("Solicitud no encontrada");
  return s;
}

export async function crearSolicitud(
  actor: Actor,
  input: unknown,
): Promise<SolicitudDTO> {
  if (!puede(actor, "solicitud:crear")) throw forbidden();
  const datos = crearSolicitudSchema.parse(input);
  const categoria = await prisma.categoria.findFirst({
    where: { id: datos.categoriaId, activa: true },
  });
  if (!categoria) throw badRequest("La categoría seleccionada no está disponible");

  const creada = await prisma.$transaction(async (tx) => {
    const anio = new Date().getFullYear();
    const prefijo = `SOL-${anio}-`;
    const ultima = await tx.solicitud.findFirst({
      where: { codigo: { startsWith: prefijo } },
      orderBy: { codigo: "desc" },
    });
    const consecutivo = ultima
      ? Number(ultima.codigo.slice(prefijo.length)) + 1
      : 1;
    const codigo = `${prefijo}${String(consecutivo).padStart(4, "0")}`;
    const s = await tx.solicitud.create({
      data: {
        codigo,
        descripcion: datos.descripcion,
        prioridad: datos.prioridad,
        estado: "REGISTRADA",
        solicitanteId: actor.id,
        categoriaId: datos.categoriaId,
      },
    });
    await tx.historialSolicitud.create({
      data: {
        solicitudId: s.id,
        estadoAnterior: null,
        estadoNuevo: "REGISTRADA",
        usuarioId: actor.id,
        observacion: "Solicitud registrada por el solicitante",
      },
    });
    await notificarPorRoles(
      tx,
      ["ADMINISTRADOR", "SUPERVISOR"],
      s.id,
      "Nueva solicitud registrada",
      `La solicitud ${codigo} fue registrada por ${nombreCompleto(actor)}.`,
      "REGISTRO",
    );
    await crearNotificaciones(
      tx,
      [actor.id],
      s.id,
      "Solicitud registrada",
      `Su solicitud ${codigo} fue registrada correctamente. Puede seguir su estado desde el panel.`,
      "REGISTRO",
    );
    return s;
  });
  return toSolicitudDTO(await buscar(creada.id));
}

export async function listarSolicitudes(
  actor: Actor,
  filtros: unknown = {},
): Promise<Page<SolicitudDTO>> {
  if (!puede(actor, "solicitud:crear") && !puede(actor, "solicitud:leer-todas") && actor.role !== "FUNCIONARIO" && actor.role !== "SUPERVISOR") {
    throw forbidden();
  }
  const f = listarSolicitudesSchema.parse(filtros);
  const where: Prisma.SolicitudWhereInput = { ...wherePorRol(actor) };
  if (f.estado) where.estado = f.estado;
  if (f.categoriaId) where.categoriaId = f.categoriaId;
  if (f.prioridad) where.prioridad = f.prioridad;
  if (f.q) {
    where.OR = [
      { codigo: { contains: f.q } },
      { descripcion: { contains: f.q } },
    ];
  }
  if (f.responsableId) {
    where.asignaciones = { some: { funcionarioId: f.responsableId, activa: true } };
  }
  if (f.desde || f.hasta) {
    where.fechaRegistro = {
      ...(f.desde ? { gte: new Date(`${f.desde}T00:00:00.000Z`) } : {}),
      ...(f.hasta ? { lte: new Date(`${f.hasta}T23:59:59.999Z`) } : {}),
    };
  }
  const [total, rows] = await Promise.all([
    prisma.solicitud.count({ where }),
    prisma.solicitud.findMany({
      where,
      include: incluir,
      orderBy: { fechaRegistro: "desc" },
      skip: (f.page - 1) * f.pageSize,
      take: f.pageSize,
    }),
  ]);
  return {
    items: rows.map(toSolicitudDTO),
    total,
    page: f.page,
    pageSize: f.pageSize,
  };
}

export async function obtenerSolicitud(
  actor: Actor,
  id: string,
): Promise<SolicitudDTO> {
  const s = await buscar(id);
  assertAcceso(actor, s);
  return toSolicitudDTO(s);
}

export async function asignarSolicitud(
  actor: Actor,
  id: string,
  input: unknown,
): Promise<SolicitudDTO> {
  if (!puede(actor, "solicitud:asignar")) throw forbidden();
  const datos = asignarSchema.parse(input);
  const actual = await buscar(id);
  validarEscritura(actual.estado as EstadoSolicitud, "asignar");
  const funcionario = await prisma.usuario.findFirst({
    where: {
      id: datos.funcionarioId,
      activo: true,
      role: { name: "FUNCIONARIO" },
    },
  });
  if (!funcionario) throw badRequest("El responsable debe ser un funcionario activo");

  await prisma.$transaction(async (tx) => {
    await tx.asignacion.updateMany({
      where: { solicitudId: id, activa: true },
      data: { activa: false },
    });
    await tx.asignacion.create({
      data: {
        solicitudId: id,
        funcionarioId: datos.funcionarioId,
        asignadoPorId: actor.id,
        motivo: datos.motivo ?? null,
        activa: true,
      },
    });
    const esReasignacion = actual.asignaciones.some((a) => a.activa);
    await crearNotificaciones(
      tx,
      [datos.funcionarioId, actual.solicitanteId],
      id,
      esReasignacion ? "Solicitud reasignada" : "Solicitud asignada",
      `La solicitud ${actual.codigo} fue ${esReasignacion ? "reasignada" : "asignada"} a ${nombreCompleto(funcionario)}.`,
      "ASIGNACION",
    );
  });
  return toSolicitudDTO(await buscar(id));
}

export async function agregarObservacion(
  actor: Actor,
  id: string,
  input: unknown,
): Promise<SolicitudDTO> {
  if (!puede(actor, "solicitud:observar")) throw forbidden();
  const datos = observacionSchema.parse(input);
  const actual = await buscar(id);
  assertAcceso(actor, actual);
  validarEscritura(actual.estado as EstadoSolicitud, "observar");

  if (
    (actor.role === "ESTUDIANTE" || actor.role === "SUPERVISOR") &&
    datos.tipo === "SOLUCION"
  ) {
    throw forbidden("Su rol no puede registrar la solución de una solicitud");
  }
  const responsableId = actual.asignaciones.find((a) => a.activa)?.funcionarioId ?? null;
  if (
    datos.tipo === "SOLUCION" &&
    actor.role === "FUNCIONARIO" &&
    responsableId !== actor.id
  ) {
    throw forbidden("Solo el funcionario responsable puede registrar la solución");
  }

  await prisma.$transaction(async (tx) => {
    await tx.observacion.create({
      data: {
        solicitudId: id,
        usuarioId: actor.id,
        contenido: datos.contenido,
        tipo: datos.tipo,
      },
    });
    if (datos.tipo === "SOLUCION") {
      await tx.solicitud.update({ where: { id }, data: { solucion: datos.contenido } });
    }
    const destinatarios = [actual.solicitanteId, responsableId].filter(
      (uid): uid is string => Boolean(uid && uid !== actor.id),
    );
    await crearNotificaciones(
      tx,
      destinatarios,
      id,
      datos.tipo === "SOLUCION" ? "Solución registrada" : "Nueva observación",
      `${nombreCompleto(actor)} registró ${datos.tipo === "SOLUCION" ? "una solución" : "una observación"} en ${actual.codigo}.`,
      datos.tipo === "SOLUCION" ? "SOLUCION" : "OBSERVACION",
    );
  });
  return toSolicitudDTO(await buscar(id));
}

export async function cambiarEstado(
  actor: Actor,
  id: string,
  input: unknown,
): Promise<SolicitudDTO> {
  if (!puede(actor, "solicitud:transicionar") && actor.role !== "ADMINISTRADOR") {
    throw forbidden();
  }
  const datos = transicionSchema.parse(input);
  const actual = await buscar(id);
  assertAcceso(actor, actual);
  const responsableId = actual.asignaciones.find((a) => a.activa)?.funcionarioId ?? null;
  validarTransicion(
    actor,
    {
      estado: actual.estado as EstadoSolicitud,
      responsableId,
      solucion: actual.solucion,
      tieneSolucionPrevia: actual.observaciones.some((o) => o.tipo === "SOLUCION"),
    },
    datos.estado,
    datos.observacion,
    datos.solucion,
  );

  await prisma.$transaction(async (tx) => {
    await tx.solicitud.update({
      where: { id },
      data: {
        estado: datos.estado,
        ...(datos.solucion?.trim() ? { solucion: datos.solucion.trim() } : {}),
        ...(datos.estado === "REABIERTA" ? { solucion: null } : {}),
      },
    });
    await tx.historialSolicitud.create({
      data: {
        solicitudId: id,
        estadoAnterior: actual.estado,
        estadoNuevo: datos.estado,
        usuarioId: actor.id,
        observacion: datos.observacion,
      },
    });
    const destinatarios = [actual.solicitanteId, responsableId].filter(
      (uid): uid is string => Boolean(uid && uid !== actor.id),
    );
    await crearNotificaciones(
      tx,
      destinatarios,
      id,
      `Estado actualizado: ${datos.estado}`,
      `${actual.codigo} pasó de ${actual.estado} a ${datos.estado}. Motivo: ${datos.observacion}`,
      "ESTADO",
    );
  });
  return toSolicitudDTO(await buscar(id));
}

export async function obtenerHistorial(actor: Actor, id: string) {
  const s = await buscar(id);
  assertAcceso(actor, s);
  return toSolicitudDTO(s).historial;
}
