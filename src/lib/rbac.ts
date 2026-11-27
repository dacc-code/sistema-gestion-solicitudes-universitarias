import type { Actor } from "@/types";

export const PERMISOS = [
  "usuario:leer",
  "usuario:escribir",
  "categoria:escribir",
  "solicitud:crear",
  "solicitud:leer-todas",
  "solicitud:asignar",
  "solicitud:observar",
  "solicitud:transicionar",
  "reporte:leer",
] as const;

export type Permiso = (typeof PERMISOS)[number];

const MATRIZ: Record<Actor["role"], readonly Permiso[]> = {
  ADMINISTRADOR: PERMISOS,
  ESTUDIANTE: ["solicitud:crear", "solicitud:observar"],
  FUNCIONARIO: ["solicitud:observar", "solicitud:transicionar"],
  SUPERVISOR: [
    "solicitud:observar",
    "solicitud:asignar",
    "solicitud:transicionar",
    "reporte:leer",
  ],
};

export const ROLES: Actor["role"][] = [
  "ADMINISTRADOR",
  "ESTUDIANTE",
  "FUNCIONARIO",
  "SUPERVISOR",
];

export function puede(actor: Actor, permiso: Permiso): boolean {
  return MATRIZ[actor.role]?.includes(permiso) ?? false;
}
