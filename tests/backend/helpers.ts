import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import type { Actor } from "@/types";

export interface BaseDePrueba {
  admin: Actor;
  estudiante: Actor;
  estudiante2: Actor;
  funcionario: Actor;
  funcionario2: Actor;
  supervisor: Actor;
  categoriaId: string;
  categoria2Id: string;
}

export const base = {} as BaseDePrueba;

const actorDe = (u: { id: string; nombre: string; apellido: string; email: string }, role: Actor["role"]): Actor => ({
  id: u.id,
  nombre: u.nombre,
  apellido: u.apellido,
  email: u.email,
  role,
  activo: true,
});

export async function resetDb(): Promise<void> {
  await prisma.notificacion.deleteMany();
  await prisma.observacion.deleteMany();
  await prisma.historialSolicitud.deleteMany();
  await prisma.asignacion.deleteMany();
  await prisma.solicitud.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.role.deleteMany();

  for (const name of ["ADMINISTRADOR", "ESTUDIANTE", "FUNCIONARIO", "SUPERVISOR"]) {
    await prisma.role.create({ data: { name } });
  }
  const roles = Object.fromEntries(
    (await prisma.role.findMany()).map((r) => [r.name, r.id]),
  );
  const hash = await bcrypt.hash("Prueba123!", 4);
  const crear = async (
    email: string,
    nombre: string,
    roleName: keyof typeof roles,
  ) => {
    const u = await prisma.usuario.create({
      data: {
        email,
        nombre,
        apellido: "Prueba",
        passwordHash: hash,
        roleId: roles[roleName],
        activo: true,
      },
    });
    return actorDe(u, roleName as Actor["role"]);
  };

  base.admin = await crear("admin@test.edu", "Admin", "ADMINISTRADOR");
  base.estudiante = await crear("e1@test.edu", "EstudianteUno", "ESTUDIANTE");
  base.estudiante2 = await crear("e2@test.edu", "EstudianteDos", "ESTUDIANTE");
  base.funcionario = await crear("f1@test.edu", "FuncionarioUno", "FUNCIONARIO");
  base.funcionario2 = await crear("f2@test.edu", "FuncionarioDos", "FUNCIONARIO");
  base.supervisor = await crear("s1@test.edu", "Supervisor", "SUPERVISOR");

  const c1 = await prisma.categoria.create({
    data: { nombre: "Matrícula", activa: true },
  });
  const c2 = await prisma.categoria.create({
    data: { nombre: "Certificados", activa: true },
  });
  base.categoriaId = c1.id;
  base.categoria2Id = c2.id;
}
