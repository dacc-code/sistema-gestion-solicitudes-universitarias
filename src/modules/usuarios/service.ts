import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { actualizarCuentaAuth, crearCuentaAuth } from "@/lib/supabase/admin";
import { prisma } from "@/lib/db";
import { badRequest, conflict, forbidden, notFound } from "@/lib/errors";
import type { Actor, Page, PublicUser, Rol } from "@/types";
import {
  actualizarUsuarioSchema,
  crearUsuarioSchema,
  listarUsuariosSchema,
  registroPublicoSchema,
} from "@/modules/usuarios/schemas";

function toPublicUser(u: {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  activo: boolean;
  role: { name: string };
  roleId: string;
  createdAt: Date;
}): PublicUser {
  return {
    id: u.id,
    nombre: u.nombre,
    apellido: u.apellido,
    email: u.email,
    activo: u.activo,
    role: u.role.name as Rol,
    roleId: u.roleId,
    createdAt: u.createdAt.toISOString(),
  };
}

const incluir = { role: true };

async function assertAdmin(actor: Actor): Promise<void> {
  if (actor.role !== "ADMINISTRADOR") throw forbidden();
}

async function roleByName(nombre: string) {
  const role = await prisma.role.findUnique({ where: { name: nombre } });
  if (!role) throw badRequest(`El rol ${nombre} no existe`);
  return role;
}

export async function listarUsuarios(
  actor: Actor,
  filtros: unknown = {},
): Promise<Page<PublicUser>> {
  await assertAdmin(actor);
  const f = listarUsuariosSchema.parse(filtros);
  const where: Prisma.UsuarioWhereInput = {};
  if (f.q) {
    where.OR = [
      { nombre: { contains: f.q } },
      { apellido: { contains: f.q } },
      { email: { contains: f.q } },
    ];
  }
  if (f.rol) where.role = { name: f.rol };
  if (f.activo !== undefined) where.activo = f.activo;
  const [total, rows] = await Promise.all([
    prisma.usuario.count({ where }),
    prisma.usuario.findMany({
      where,
      include: incluir,
      orderBy: { createdAt: "desc" },
      skip: (f.page - 1) * f.pageSize,
      take: f.pageSize,
    }),
  ]);
  return { items: rows.map(toPublicUser), total, page: f.page, pageSize: f.pageSize };
}

export async function crearUsuario(
  actor: Actor,
  input: unknown,
): Promise<PublicUser> {
  await assertAdmin(actor);
  const d = crearUsuarioSchema.parse(input);
  const role = await roleByName(d.rol);
  const existente = await prisma.usuario.findUnique({ where: { email: d.email } });
  if (existente) throw conflict("Ya existe un usuario con ese correo", "EMAIL_DUPLICADO");
  const authId = await crearCuentaAuth({
    email: d.email,
    password: d.password,
    nombre: d.nombre,
    apellido: d.apellido,
  });
  const user = await prisma.usuario.create({
    data: {
      ...(authId ? { id: authId } : {}),
      nombre: d.nombre,
      apellido: d.apellido,
      email: d.email,
      passwordHash: authId ? "" : await bcrypt.hash(d.password, 10),
      activo: d.activo,
      roleId: role.id,
    },
    include: incluir,
  });
  return toPublicUser(user);
}

export async function obtenerUsuario(
  actor: Actor,
  id: string,
): Promise<PublicUser> {
  await assertAdmin(actor);
  const u = await prisma.usuario.findUnique({ where: { id }, include: incluir });
  if (!u) throw notFound("Usuario no encontrado");
  return toPublicUser(u);
}

export async function actualizarUsuario(
  actor: Actor,
  id: string,
  input: unknown,
): Promise<PublicUser> {
  await assertAdmin(actor);
  const d = actualizarUsuarioSchema.parse(input);
  const actual = await prisma.usuario.findUnique({ where: { id }, include: incluir });
  if (!actual) throw notFound("Usuario no encontrado");

  if (d.email && d.email !== actual.email) {
    const duplicado = await prisma.usuario.findUnique({ where: { email: d.email } });
    if (duplicado) throw conflict("Ya existe un usuario con ese correo", "EMAIL_DUPLICADO");
  }
  const role = d.rol ? await roleByName(d.rol) : null;

  const seraInactivo = d.activo === false || (d.activo === undefined && !actual.activo);
  const hoyEsAdmin = actual.role.name === "ADMINISTRADOR" && actual.activo;
  const dejaraDeSerAdmin =
    hoyEsAdmin && ((d.rol && d.rol !== "ADMINISTRADOR") || seraInactivo);
  if (dejaraDeSerAdmin) {
    const activos = await prisma.usuario.count({
      where: { activo: true, role: { name: "ADMINISTRADOR" } },
    });
    if (activos <= 1) {
      throw conflict("Debe existir al menos un administrador activo", "LAST_ADMIN");
    }
  }

  await actualizarCuentaAuth(id, {
    ...(d.email ? { email: d.email } : {}),
    ...(d.password ? { password: d.password } : {}),
    ...(d.nombre ? { nombre: d.nombre } : {}),
    ...(d.apellido ? { apellido: d.apellido } : {}),
  });

  const actualizado = await prisma.usuario.update({
    where: { id },
    data: {
      ...(d.nombre ? { nombre: d.nombre } : {}),
      ...(d.apellido ? { apellido: d.apellido } : {}),
      ...(d.email ? { email: d.email } : {}),
      ...(role ? { roleId: role.id } : {}),
      ...(d.activo !== undefined ? { activo: d.activo } : {}),
      ...(d.password && !process.env.SUPABASE_SERVICE_ROLE_KEY ? { passwordHash: await bcrypt.hash(d.password, 10) } : {}),
    },
    include: incluir,
  });
  return toPublicUser(actualizado);
}

export async function listarFuncionarios(): Promise<
  { id: string; nombre: string }[]
> {
  const rows = await prisma.usuario.findMany({
    where: { activo: true, role: { name: "FUNCIONARIO" } },
    select: { id: true, nombre: true, apellido: true },
    orderBy: { nombre: "asc" },
  });
  return rows.map((u) => ({ id: u.id, nombre: `${u.nombre} ${u.apellido}` }));
}

export async function listarRoles(): Promise<
  { id: string; name: string; description: string | null }[]
> {
  return prisma.role.findMany({
    select: { id: true, name: true, description: true },
    orderBy: { name: "asc" },
  });
}

export async function registroPublicoEstudiante(
  input: unknown,
): Promise<PublicUser> {
  const d = registroPublicoSchema.parse(input);
  const role = await roleByName("ESTUDIANTE");
  const existente = await prisma.usuario.findUnique({ where: { email: d.email } });
  if (existente) throw conflict("Ya existe un usuario con ese correo", "EMAIL_DUPLICADO");
  const authId = await crearCuentaAuth({
    email: d.email,
    password: d.password,
    nombre: d.nombre,
    apellido: d.apellido,
  });
  const user = await prisma.usuario.create({
    data: {
      ...(authId ? { id: authId } : {}),
      nombre: d.nombre,
      apellido: d.apellido,
      email: d.email,
      passwordHash: authId ? "" : await bcrypt.hash(d.password, 10),
      roleId: role.id,
      activo: true,
    },
    include: incluir,
  });
  return toPublicUser(user);
}
