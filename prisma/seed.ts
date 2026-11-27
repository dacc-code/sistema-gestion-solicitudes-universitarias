import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ROLES = ["ADMINISTRADOR", "ESTUDIANTE", "FUNCIONARIO", "SUPERVISOR"];

const DEMO_PASSWORD = {
  ADMINISTRADOR: "Admin123!",
  ESTUDIANTE: "Estudiante123!",
  FUNCIONARIO: "Funcionario123!",
  SUPERVISOR: "Supervisor123!",
} as const;

async function main() {
  for (const name of ROLES) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: {
        name,
        description: `Rol del sistema: ${name}`,
      },
    });
  }
  const roles = Object.fromEntries(
    (await prisma.role.findMany()).map((r) => [r.name, r.id]),
  ) as Record<string, string>;

  const usuarios = [
    { email: "admin@demo.edu", nombre: "Ana", apellido: "Administrador", rol: "ADMINISTRADOR" },
    { email: "estudiante@demo.edu", nombre: "Emilia", apellido: "Estudiante", rol: "ESTUDIANTE" },
    { email: "funcionario@demo.edu", nombre: "Fernando", apellido: "Funcionario", rol: "FUNCIONARIO" },
    { email: "supervisor@demo.edu", nombre: "Sofía", apellido: "Supervisor", rol: "SUPERVISOR" },
    { email: "estudiante2@demo.edu", nombre: "Diego", apellido: "Pacheco", rol: "ESTUDIANTE" },
    { email: "funcionario2@demo.edu", nombre: "Lucía", apellido: "Torres", rol: "FUNCIONARIO" },
  ];
  const ids: Record<string, string> = {};
  for (const u of usuarios) {
    const guardado = await prisma.usuario.upsert({
      where: { email: u.email },
      update: {
        nombre: u.nombre,
        apellido: u.apellido,
        roleId: roles[u.rol],
        activo: true,
      },
      create: {
        nombre: u.nombre,
        apellido: u.apellido,
        email: u.email,
        passwordHash: await bcrypt.hash(DEMO_PASSWORD[u.rol as keyof typeof DEMO_PASSWORD] ?? "Demo123!", 10),
        roleId: roles[u.rol],
        activo: true,
      },
    });
    ids[u.email] = guardado.id;
  }

  const categorias = [
    ["Matrícula y inscripción", "Gestión de matrícula, créditos y cambios de asignatura."],
    ["Certificados y constancias", "Emisión de certificados académicos y constancias de estudio."],
    ["Becas y ayudas", "Información, postulación y seguimiento de beneficios económicos."],
    ["Infraestructura y laboratorios", "Solicitudes de espacios, equipos y soporte de laboratorio."],
    ["Biblioteca y recursos", "Acceso a libros, bases de datos y reservas de salas."],
    ["Servicios estudiantiles", "Psicología, tutorías, transporte y bienestar estudiantil."],
  ];
  const categoriaIds: string[] = [];
  for (const [nombre, descripcion] of categorias) {
    const c = await prisma.categoria.upsert({
      where: { nombre },
      update: { descripcion, activa: true },
      create: { nombre, descripcion, activa: true },
    });
    categoriaIds.push(c.id);
  }

  const anio = new Date().getFullYear();
  const diasAtras = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
  const ejemplos = [
    { n: 1, cat: 0, pri: "ALTA", est: "REGISTRADA", sol: "estudiante@demo.edu", desc: "Solicito autorización para inscribir 22 créditos en el periodo académico actual.", resp: null },
    { n: 2, cat: 1, pri: "MEDIA", est: "ASIGNADA", sol: "estudiante2@demo.edu", desc: "Necesito la constancia de estudio para un trámite de exoneración del servicio militar.", resp: "funcionario@demo.edu" },
    { n: 3, cat: 3, pri: "URGENTE", est: "EN_PROCESO", sol: "estudiante@demo.edu", desc: "El proyector del laboratorio 3 no enciende y tenemos clase práctica en dos horas.", resp: "funcionario@demo.edu" },
    { n: 4, cat: 2, pri: "ALTA", est: "RESUELTA", sol: "estudiante2@demo.edu", desc: "Consulto el estado de mi postulación a la beca de sostenimiento del semestre.", resp: "funcionario2@demo.edu" },
    { n: 5, cat: 4, pri: "BAJA", est: "CERRADA", sol: "estudiante@demo.edu", desc: "Solicito la reserva de una sala de estudio en la biblioteca para el examen final.", resp: "funcionario@demo.edu" },
    { n: 6, cat: 5, pri: "MEDIA", est: "EN_PROCESO", sol: "estudiante2@demo.edu", desc: "Quisiera agendar una sesión de tutoría de apoyo en cálculo diferencial.", resp: "funcionario2@demo.edu" },
    { n: 7, cat: 0, pri: "MEDIA", est: "RECHAZADA", sol: "estudiante2@demo.edu", desc: "Solicito cambio de carrera sin cumplir los requisitos de admisión del programa.", resp: "funcionario@demo.edu" },
    { n: 8, cat: 1, pri: "ALTA", est: "REABIERTA", sol: "estudiante@demo.edu", desc: "La constancia emitida tiene un error en el número de identificación.", resp: "funcionario@demo.edu" },
  ];

  for (let i = 0; i < ejemplos.length; i++) {
    const e = ejemplos[i];
    const codigo = `SOL-${anio}-${String(i + 1).padStart(4, "0")}`;
    const existente = await prisma.solicitud.findUnique({ where: { codigo } });
    if (existente) continue;
    const fecha = diasAtras(e.n);
    const solicitud = await prisma.solicitud.create({
      data: {
        codigo,
        descripcion: e.desc,
        prioridad: e.pri,
        estado: e.est,
        fechaRegistro: fecha,
        solicitanteId: ids[e.sol],
        categoriaId: categoriaIds[e.cat],
        solucion:
          e.est === "RESUELTA" || e.est === "CERRADA"
            ? "Se atendió la solicitud y se notificó al interesado por el canal institucional."
            : null,
      },
    });
    await prisma.historialSolicitud.create({
      data: {
        solicitudId: solicitud.id,
        estadoAnterior: null,
        estadoNuevo: "REGISTRADA",
        fecha,
        usuarioId: ids[e.sol],
        observacion: "Solicitud registrada",
      },
    });
    if (e.resp) {
      await prisma.asignacion.create({
        data: {
          solicitudId: solicitud.id,
          funcionarioId: ids[e.resp],
          asignadoPorId: ids["admin@demo.edu"],
          fechaAsignacion: new Date(fecha.getTime() + 3600_000),
          activa: true,
          motivo: "Asignación automática de demostración",
        },
      });
      if (e.est !== "REGISTRADA") {
        await prisma.historialSolicitud.create({
          data: {
            solicitudId: solicitud.id,
            estadoAnterior: "REGISTRADA",
            estadoNuevo: "ASIGNADA",
            fecha: new Date(fecha.getTime() + 3600_000),
            usuarioId: ids["admin@demo.edu"],
            observacion: "Responsable asignado",
          },
        });
      }
    }
    if (["EN_PROCESO", "RESUELTA", "CERRADA", "RECHAZADA", "REABIERTA"].includes(e.est)) {
      await prisma.historialSolicitud.create({
        data: {
          solicitudId: solicitud.id,
          estadoAnterior: e.resp ? "ASIGNADA" : "REGISTRADA",
          estadoNuevo: e.est,
          fecha: new Date(fecha.getTime() + 7200_000),
          usuarioId: e.resp ? ids[e.resp] : ids["admin@demo.edu"],
          observacion: `Movimiento de demostración hacia ${e.est}`,
        },
      });
    }
    await prisma.notificacion.create({
      data: {
        usuarioId: ids[e.sol],
        solicitudId: solicitud.id,
        titulo: "Solicitud registrada",
        mensaje: `Su solicitud ${codigo} fue registrada correctamente.`,
        tipo: "REGISTRO",
        fecha,
      },
    });
  }

  console.log("Seed completado: 4 roles, 6 usuarios, 6 categorías y 8 solicitudes de demostración.");
  console.log("Contraseñas de demostración (solo desarrollo): admin=Admin123!, estudiante=Estudiante123!, funcionario=Funcionario123!, supervisor=Supervisor123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
