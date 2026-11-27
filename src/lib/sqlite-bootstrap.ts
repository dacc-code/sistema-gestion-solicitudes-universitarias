import fs from "node:fs";
import { createRequire } from "node:module";
import bcrypt from "bcryptjs";
import { SCHEMA_SQL } from "@/lib/sqlite-schema";

interface Statement {
  run(...parametros: unknown[]): unknown;
}
interface BaseSqlite {
  exec(sql: string): void;
  prepare(sql: string): Statement;
  close(): void;
}

const CLAVES: Record<string, string> = {
  ADMINISTRADOR: "Admin123!",
  ESTUDIANTE: "Estudiante123!",
  FUNCIONARIO: "Funcionario123!",
  SUPERVISOR: "Supervisor123!",
};

const USUARIOS = [
  ["admin@demo.edu", "Ana", "Administrador", "ADMINISTRADOR"],
  ["estudiante@demo.edu", "Emilia", "Estudiante", "ESTUDIANTE"],
  ["funcionario@demo.edu", "Fernando", "Funcionario", "FUNCIONARIO"],
  ["supervisor@demo.edu", "Sofía", "Supervisor", "SUPERVISOR"],
  ["estudiante2@demo.edu", "Diego", "Pacheco", "ESTUDIANTE"],
  ["funcionario2@demo.edu", "Lucía", "Torres", "FUNCIONARIO"],
];

const CATEGORIAS = [
  "Matrícula y inscripción",
  "Certificados y constancias",
  "Becas y ayudas",
  "Infraestructura y laboratorios",
  "Biblioteca y recursos",
  "Servicios estudiantiles",
];

const SOLICITUDES: Array<[string, string, string, number, string, string | null]> = [
  ["REGISTRADA", "ALTA", "estudiante@demo.edu", 0, "Autorización para inscribir 22 créditos en el periodo actual.", null],
  ["ASIGNADA", "MEDIA", "estudiante2@demo.edu", 1, "Constancia de estudio para trámite de exoneración.", "funcionario@demo.edu"],
  ["EN_PROCESO", "URGENTE", "estudiante@demo.edu", 3, "El proyector del laboratorio 3 no enciende.", "funcionario@demo.edu"],
  ["RESUELTA", "ALTA", "estudiante2@demo.edu", 2, "Estado de la postulación a beca de sostenimiento.", "funcionario2@demo.edu"],
  ["CERRADA", "BAJA", "estudiante@demo.edu", 4, "Reserva de sala de estudio en la biblioteca.", "funcionario@demo.edu"],
  ["EN_PROCESO", "MEDIA", "estudiante2@demo.edu", 5, "Agendar tutoría de apoyo en cálculo diferencial.", "funcionario2@demo.edu"],
  ["REABIERTA", "ALTA", "estudiante@demo.edu", 1, "La constancia tiene un error en el número de identificación.", "funcionario@demo.edu"],
];

function ahora(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

/** Crea esquema y datos de demostración cuando la base no existe (serverless). */
export function ensureSqliteReady(url: string | undefined): void {
  if (!url || !url.startsWith("file:")) return;
  const ruta = url.slice("file:".length);
  if (!ruta.startsWith("/tmp/") || fs.existsSync(ruta)) return;

  const require = createRequire(import.meta.url);
  const sqlite = require("node:sqlite") as {
    DatabaseSync: new (ruta: string) => BaseSqlite;
  };
  const db = new sqlite.DatabaseSync(ruta);
  try {
    db.exec(SCHEMA_SQL);
    db.exec("BEGIN");
    const fecha = ahora();
    const rolIds: Record<string, string> = {};
    for (const rol of Object.keys(CLAVES)) {
      rolIds[rol] = crypto.randomUUID();
      db.prepare("INSERT INTO roles (id,name,description) VALUES (?,?,?)").run(
        rolIds[rol], rol, `Rol del sistema: ${rol}`,
      );
    }
    const usuarioIds: Record<string, string> = {};
    for (const [email, nombre, apellido, rol] of USUARIOS) {
      usuarioIds[email] = crypto.randomUUID();
      db.prepare(
        "INSERT INTO usuarios (id,nombre,apellido,email,passwordHash,activo,roleId,createdAt,updatedAt) VALUES (?,?,?,?,?,1,?,?,?)",
      ).run(
        usuarioIds[email], nombre, apellido, email,
        bcrypt.hashSync(CLAVES[rol], 10), rolIds[rol], fecha, fecha,
      );
    }
    const categoriaIds: string[] = [];
    for (const nombre of CATEGORIAS) {
      const id = crypto.randomUUID();
      categoriaIds.push(id);
      db.prepare(
        "INSERT INTO categorias (id,nombre,activa,createdAt,updatedAt) VALUES (?,?,1,?,?)",
      ).run(id, nombre, fecha, fecha);
    }
    const anio = new Date().getFullYear();
    SOLICITUDES.forEach(([estado, prioridad, solicitante, catIdx, descripcion, responsable], i) => {
      const id = crypto.randomUUID();
      const codigo = `SOL-${anio}-${String(i + 1).padStart(4, "0")}`;
      db.prepare(
        "INSERT INTO solicitudes (id,codigo,fechaRegistro,descripcion,prioridad,estado,solicitanteId,categoriaId,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?)",
      ).run(id, codigo, fecha, descripcion, prioridad, estado, usuarioIds[solicitante], categoriaIds[catIdx], fecha, fecha);
      db.prepare(
        "INSERT INTO historial_solicitudes (id,solicitudId,estadoAnterior,estadoNuevo,fecha,usuarioId,observacion) VALUES (?,?,NULL,'REGISTRADA',?,?,?)",
      ).run(crypto.randomUUID(), id, fecha, usuarioIds[solicitante], "Solicitud registrada");
      if (responsable) {
        db.prepare(
          "INSERT INTO asignaciones (id,solicitudId,funcionarioId,asignadoPorId,fechaAsignacion,activa) VALUES (?,?,?,?,?,1)",
        ).run(crypto.randomUUID(), id, usuarioIds[responsable], usuarioIds["admin@demo.edu"], fecha);
        db.prepare(
          "INSERT INTO historial_solicitudes (id,solicitudId,estadoAnterior,estadoNuevo,fecha,usuarioId,observacion) VALUES (?,?,'REGISTRADA','ASIGNADA',?,?,?)",
        ).run(crypto.randomUUID(), id, fecha, usuarioIds["admin@demo.edu"], "Responsable asignado");
      }
      if (["EN_PROCESO", "RESUELTA", "CERRADA", "REABIERTA"].includes(estado)) {
        db.prepare(
          "INSERT INTO historial_solicitudes (id,solicitudId,estadoAnterior,estadoNuevo,fecha,usuarioId,observacion) VALUES (?,?,?,?,?,?,?)",
        ).run(crypto.randomUUID(), id, responsable ? "ASIGNADA" : "REGISTRADA", estado, fecha, responsable ? usuarioIds[responsable] : usuarioIds["admin@demo.edu"], `Movimiento a ${estado}`);
      }
      db.prepare(
        "INSERT INTO notificaciones (id,usuarioId,solicitudId,titulo,mensaje,tipo,leida,fecha) VALUES (?,?,?,?,?,'REGISTRO',0,?)",
      ).run(crypto.randomUUID(), usuarioIds[solicitante], id, "Solicitud registrada", `Su solicitud ${codigo} fue registrada.`, fecha);
    });
    db.exec("COMMIT");
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // La base pudo quedar parcialmente creada; el siguiente arranque la reutiliza.
    }
    if (!fs.existsSync(ruta)) throw error;
  } finally {
    db.close();
  }
}
