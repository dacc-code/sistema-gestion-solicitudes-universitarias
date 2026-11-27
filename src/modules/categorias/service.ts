import { prisma } from "@/lib/db";
import { badRequest, conflict, forbidden, notFound } from "@/lib/errors";
import type { Actor, CategoriaDTO } from "@/types";
import {
  actualizarCategoriaSchema,
  crearCategoriaSchema,
} from "@/modules/categorias/schemas";

function toDTO(c: {
  id: string;
  nombre: string;
  descripcion: string | null;
  activa: boolean;
  createdAt: Date;
}): CategoriaDTO {
  return {
    id: c.id,
    nombre: c.nombre,
    descripcion: c.descripcion,
    activa: c.activa,
    createdAt: c.createdAt.toISOString(),
  };
}

function assertAdmin(actor: Actor): void {
  if (actor.role !== "ADMINISTRADOR") throw forbidden();
}

export async function listarCategorias(
  incluirInactivas = false,
): Promise<CategoriaDTO[]> {
  const rows = await prisma.categoria.findMany({
    where: incluirInactivas ? {} : { activa: true },
    orderBy: { nombre: "asc" },
  });
  return rows.map(toDTO);
}

export async function crearCategoria(
  actor: Actor,
  input: unknown,
): Promise<CategoriaDTO> {
  assertAdmin(actor);
  const d = crearCategoriaSchema.parse(input);
  const existente = await prisma.categoria.findFirst({
    where: { nombre: d.nombre },
  });
  if (existente) throw conflict("Ya existe una categoría con ese nombre", "CATEGORIA_DUPLICADA");
  return toDTO(
    await prisma.categoria.create({
      data: {
        nombre: d.nombre,
        descripcion: d.descripcion ?? null,
        activa: d.activa,
      },
    }),
  );
}

export async function actualizarCategoria(
  actor: Actor,
  id: string,
  input: unknown,
): Promise<CategoriaDTO> {
  assertAdmin(actor);
  const d = actualizarCategoriaSchema.parse(input);
  const actual = await prisma.categoria.findUnique({ where: { id } });
  if (!actual) throw notFound("Categoría no encontrada");

  if (d.nombre && d.nombre !== actual.nombre) {
    const duplicada = await prisma.categoria.findFirst({
      where: { nombre: d.nombre, NOT: { id } },
    });
    if (duplicada) throw conflict("Ya existe una categoría con ese nombre", "CATEGORIA_DUPLICADA");
  }
  if (d.activa === false) {
    const abiertas = await prisma.solicitud.count({
      where: {
        categoriaId: id,
        estado: { in: ["REGISTRADA", "ASIGNADA", "EN_PROCESO", "REABIERTA"] },
      },
    });
    if (abiertas > 0) {
      throw conflict(
        "No se puede desactivar una categoría con solicitudes abiertas",
        "CATEGORIA_EN_USO",
      );
    }
  }
  const actualizada = await prisma.categoria.update({
    where: { id },
    data: {
      ...(d.nombre ? { nombre: d.nombre } : {}),
      ...(d.descripcion !== undefined ? { descripcion: d.descripcion } : {}),
      ...(d.activa !== undefined ? { activa: d.activa } : {}),
    },
  });
  return toDTO(actualizada);
}

export async function obtenerCategoria(id: string): Promise<CategoriaDTO> {
  const c = await prisma.categoria.findUnique({ where: { id } });
  if (!c) throw notFound("Categoría no encontrada");
  return toDTO(c);
}

export async function validarCategoriaRegistro(id: string): Promise<void> {
  const c = await prisma.categoria.findFirst({ where: { id, activa: true } });
  if (!c) throw badRequest("La categoría no existe o está inactiva");
}
