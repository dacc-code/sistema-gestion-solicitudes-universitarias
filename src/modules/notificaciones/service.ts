import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { notFound } from "@/lib/errors";
import type { Actor, NotificacionDTO, Page } from "@/types";

export type Tx = Prisma.TransactionClient;

export async function crearNotificaciones(
  tx: Tx,
  destinatarios: string[],
  solicitudId: string | null,
  titulo: string,
  mensaje: string,
  tipo: string,
): Promise<void> {
  const ids = [...new Set(destinatarios.filter(Boolean))];
  if (ids.length === 0) return;
  await tx.notificacion.createMany({
    data: ids.map((usuarioId) => ({
      usuarioId,
      solicitudId,
      titulo,
      mensaje,
      tipo,
    })),
  });
}

export async function notificarPorRoles(
  tx: Tx,
  roles: string[],
  solicitudId: string,
  titulo: string,
  mensaje: string,
  tipo: string,
): Promise<void> {
  const usuarios = await tx.usuario.findMany({
    where: { activo: true, role: { name: { in: roles } } },
    select: { id: true },
  });
  await crearNotificaciones(
    tx,
    usuarios.map((u) => u.id),
    solicitudId,
    titulo,
    mensaje,
    tipo,
  );
}

function toDTO(n: {
  id: string;
  titulo: string;
  mensaje: string;
  tipo: string;
  leida: boolean;
  fecha: Date;
  solicitudId: string | null;
}): NotificacionDTO {
  return {
    id: n.id,
    titulo: n.titulo,
    mensaje: n.mensaje,
    tipo: n.tipo,
    leida: n.leida,
    fecha: n.fecha.toISOString(),
    solicitudId: n.solicitudId,
  };
}

export async function listarNotificaciones(
  actor: Actor,
  filtros: { leida?: boolean; page?: number; pageSize?: number } = {},
): Promise<Page<NotificacionDTO>> {
  const page = filtros.page ?? 1;
  const pageSize = filtros.pageSize ?? 10;
  const where = {
    usuarioId: actor.id,
    ...(filtros.leida !== undefined ? { leida: filtros.leida } : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.notificacion.count({ where }),
    prisma.notificacion.findMany({
      where,
      orderBy: { fecha: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { items: rows.map(toDTO), total, page, pageSize };
}

export async function marcarLeida(
  actor: Actor,
  id: string,
): Promise<NotificacionDTO> {
  const notificacion = await prisma.notificacion.findFirst({
    where: { id, usuarioId: actor.id },
  });
  if (!notificacion) throw notFound("Notificación no encontrada");
  const actualizada = await prisma.notificacion.update({
    where: { id },
    data: { leida: true },
  });
  return toDTO(actualizada);
}

export async function marcarTodasLeidas(actor: Actor): Promise<number> {
  const result = await prisma.notificacion.updateMany({
    where: { usuarioId: actor.id, leida: false },
    data: { leida: true },
  });
  return result.count;
}
