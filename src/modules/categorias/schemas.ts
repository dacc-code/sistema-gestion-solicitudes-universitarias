import { z } from "zod";

export const crearCategoriaSchema = z.object({
  nombre: z.string().trim().min(3, "El nombre es obligatorio").max(80),
  descripcion: z.string().trim().max(500).optional().nullable(),
  activa: z.boolean().default(true),
});

export const actualizarCategoriaSchema = z.object({
  nombre: z.string().trim().min(3).max(80).optional(),
  descripcion: z.string().trim().max(500).optional().nullable(),
  activa: z.boolean().optional(),
});
