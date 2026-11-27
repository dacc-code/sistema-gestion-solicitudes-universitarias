export type Rol =
  | "ADMINISTRADOR"
  | "ESTUDIANTE"
  | "FUNCIONARIO"
  | "SUPERVISOR";

export type EstadoSolicitud =
  | "REGISTRADA"
  | "ASIGNADA"
  | "EN_PROCESO"
  | "RESUELTA"
  | "CERRADA"
  | "RECHAZADA"
  | "REABIERTA";

export type Prioridad = "BAJA" | "MEDIA" | "ALTA" | "URGENTE";

export interface Actor {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  role: Rol;
  activo: boolean;
}

export interface PublicUser {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  activo: boolean;
  role: Rol;
  roleId: string;
  createdAt: string;
}

export interface CategoriaDTO {
  id: string;
  nombre: string;
  descripcion: string | null;
  activa: boolean;
  createdAt: string;
}

export interface AsignacionDTO {
  id: string;
  funcionarioId: string;
  funcionarioNombre: string;
  asignadoPorId: string;
  fechaAsignacion: string;
  activa: boolean;
  motivo: string | null;
}

export interface HistorialDTO {
  id: string;
  estadoAnterior: string | null;
  estadoNuevo: string;
  fecha: string;
  usuarioId: string;
  usuarioNombre: string;
  observacion: string | null;
}

export interface ObservacionDTO {
  id: string;
  contenido: string;
  tipo: "OBSERVACION" | "SOLUCION";
  fecha: string;
  usuarioId: string;
  usuarioNombre: string;
}

export interface SolicitudDTO {
  id: string;
  codigo: string;
  fechaRegistro: string;
  descripcion: string;
  prioridad: Prioridad;
  estado: EstadoSolicitud;
  solucion: string | null;
  solicitanteId: string;
  solicitanteNombre: string;
  categoriaId: string;
  categoriaNombre: string;
  responsable: { id: string; nombre: string } | null;
  asignaciones: AsignacionDTO[];
  historial: HistorialDTO[];
  observaciones: ObservacionDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificacionDTO {
  id: string;
  titulo: string;
  mensaje: string;
  tipo: string;
  leida: boolean;
  fecha: string;
  solicitudId: string | null;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
