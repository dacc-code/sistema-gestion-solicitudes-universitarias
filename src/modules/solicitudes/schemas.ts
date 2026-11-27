import { z } from "zod";

export const prioridadSchema = z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]);
export const estadoSchema = z.enum([
  "REGISTRADA",
  "ASIGNADA",
  "EN_PROCESO",
  "RESUELTA",
  "CERRADA",
  "RECHAZADA",
  "REABIERTA",
]);

export const crearSolicitudSchema = z.object({
  categoriaId: z.string().min(1, "Debe seleccionar una categoría"),
  descripcion: z
    .string()
    .trim()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(2000, "La descripción no puede superar 2000 caracteres"),
  prioridad: prioridadSchema,
});

export const asignarSchema = z.object({
  funcionarioId: z.string().min(1, "Debe seleccionar un funcionario"),
  motivo: z.string().trim().max(500).optional().nullable(),
});

export const observacionSchema = z.object({
  contenido: z
    .string()
    .trim()
    .min(3, "La observación debe tener al menos 3 caracteres")
    .max(2000),
  tipo: z.enum(["OBSERVACION", "SOLUCION"]).default("OBSERVACION"),
});

export const transicionSchema = z.object({
  estado: estadoSchema,
  observacion: z
    .string()
    .trim()
    .min(3, "Debe indicar el motivo del cambio")
    .max(1000),
  solucion: z.string().trim().max(2000).optional().nullable(),
});

export const listarSolicitudesSchema = z.object({
  q: z.string().optional(),
  estado: estadoSchema.optional(),
  categoriaId: z.string().optional(),
  prioridad: prioridadSchema.optional(),
  responsableId: z.string().optional(),
  desde: z.string().optional(),
  hasta: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});
