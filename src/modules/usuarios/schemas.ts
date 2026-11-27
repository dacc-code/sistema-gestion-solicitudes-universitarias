import { z } from "zod";

export const rolesValidos = [
  "ADMINISTRADOR",
  "ESTUDIANTE",
  "FUNCIONARIO",
  "SUPERVISOR",
] as const;

export const crearUsuarioSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre es obligatorio").max(80),
  apellido: z.string().trim().min(2, "El apellido es obligatorio").max(80),
  email: z.string().trim().toLowerCase().email("Correo electrónico inválido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  rol: z.enum(rolesValidos),
  activo: z.boolean().default(true),
});

export const actualizarUsuarioSchema = z.object({
  nombre: z.string().trim().min(2).max(80).optional(),
  apellido: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  rol: z.enum(rolesValidos).optional(),
  activo: z.boolean().optional(),
  password: z.string().min(8).optional(),
});

export const registroPublicoSchema = z
  .object({
    nombre: z.string().trim().min(2).max(80),
    apellido: z.string().trim().min(2).max(80),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
    confirmarPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmarPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmarPassword"],
  });

export const listarUsuariosSchema = z.object({
  q: z.string().optional(),
  rol: z.enum(rolesValidos).optional(),
  activo: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});
