import { conflict } from "@/lib/errors";
import type { Actor, EstadoSolicitud, Rol } from "@/types";

export interface ReglaTransicion {
  a: EstadoSolicitud;
  roles: Rol[];
  requiereAsignacion?: boolean;
  requiereSolucion?: boolean;
  requiereMotivo?: boolean;
  soloResponsable?: boolean;
}

export const TRANSICIONES: Record<EstadoSolicitud, ReglaTransicion[]> = {
  REGISTRADA: [
    {
      a: "ASIGNADA",
      roles: ["ADMINISTRADOR", "SUPERVISOR"],
      requiereAsignacion: true,
    },
    {
      a: "RECHAZADA",
      roles: ["ADMINISTRADOR", "SUPERVISOR"],
      requiereMotivo: true,
    },
  ],
  ASIGNADA: [
    {
      a: "EN_PROCESO",
      roles: ["ADMINISTRADOR", "SUPERVISOR", "FUNCIONARIO"],
      soloResponsable: true,
    },
    {
      a: "RECHAZADA",
      roles: ["ADMINISTRADOR", "SUPERVISOR"],
      requiereMotivo: true,
    },
  ],
  EN_PROCESO: [
    {
      a: "RESUELTA",
      roles: ["ADMINISTRADOR", "SUPERVISOR", "FUNCIONARIO"],
      requiereSolucion: true,
      soloResponsable: true,
    },
    {
      a: "RECHAZADA",
      roles: ["ADMINISTRADOR", "SUPERVISOR"],
      requiereMotivo: true,
    },
  ],
  RESUELTA: [
    {
      a: "CERRADA",
      roles: ["ADMINISTRADOR", "SUPERVISOR", "FUNCIONARIO"],
      soloResponsable: true,
    },
  ],
  CERRADA: [{ a: "REABIERTA", roles: ["ADMINISTRADOR"] }],
  RECHAZADA: [{ a: "REABIERTA", roles: ["ADMINISTRADOR"] }],
  REABIERTA: [
    {
      a: "ASIGNADA",
      roles: ["ADMINISTRADOR", "SUPERVISOR"],
      requiereAsignacion: true,
    },
  ],
};

export interface SolicitudParaTransicion {
  estado: EstadoSolicitud;
  responsableId: string | null;
  solucion: string | null;
  tieneSolucionPrevia: boolean;
}

export function validarTransicion(
  actor: Actor,
  solicitud: SolicitudParaTransicion,
  destino: EstadoSolicitud,
  observacion: string,
  solucion?: string | null,
): ReglaTransicion {
  if (solicitud.estado === "CERRADA" && destino !== "REABIERTA") {
    throw conflict(
      "Una solicitud CERRADA no puede modificarse; requiere reapertura autorizada",
      "CLOSED_REQUEST",
    );
  }
  if (solicitud.estado === destino) {
    throw conflict("La solicitud ya se encuentra en ese estado", "SAME_STATE");
  }

  const regla = TRANSICIONES[solicitud.estado]?.find((r) => r.a === destino);
  if (!regla) {
    throw conflict(
      `Transición no permitida: ${solicitud.estado} → ${destino}`,
      "INVALID_TRANSITION",
    );
  }
  if (!regla.roles.includes(actor.role)) {
    throw conflict(
      `Su rol (${actor.role}) no está autorizado para esta transición`,
      "ROLE_NOT_ALLOWED",
    );
  }
  if (regla.soloResponsable && actor.role === "FUNCIONARIO") {
    if (!solicitud.responsableId || solicitud.responsableId !== actor.id) {
      throw conflict(
        "Solo el funcionario responsable puede realizar esta transición",
        "NOT_ASSIGNED",
      );
    }
  }
  if (regla.requiereAsignacion && !solicitud.responsableId) {
    throw conflict(
      "Debe asignar un responsable antes de cambiar al estado solicitado",
      "ASSIGNMENT_REQUIRED",
    );
  }
  if (
    regla.requiereSolucion &&
    !(solucion?.trim() || solicitud.solucion?.trim() || solicitud.tieneSolucionPrevia)
  ) {
    throw conflict(
      "Para RESUELTA debe registrar una solución u observación final",
      "SOLUTION_REQUIRED",
    );
  }
  if (regla.requiereMotivo && !observacion?.trim()) {
    throw conflict("Debe indicar el motivo del cambio de estado", "REASON_REQUIRED");
  }
  return regla;
}

export function validarEscritura(estado: EstadoSolicitud, accion: string): void {
  if (estado === "CERRADA") {
    throw conflict(
      `No se puede ${accion} una solicitud CERRADA sin reapertura autorizada`,
      "CLOSED_REQUEST",
    );
  }
}

export const ETIQUETAS_ESTADO: Record<EstadoSolicitud, string> = {
  REGISTRADA: "Registrada",
  ASIGNADA: "Asignada",
  EN_PROCESO: "En proceso",
  RESUELTA: "Resuelta",
  CERRADA: "Cerrada",
  RECHAZADA: "Rechazada",
  REABIERTA: "Reabierta",
};

export const ETIQUETAS_PRIORIDAD = {
  BAJA: "Baja",
  MEDIA: "Media",
  ALTA: "Alta",
  URGENTE: "Urgente",
} as const;
