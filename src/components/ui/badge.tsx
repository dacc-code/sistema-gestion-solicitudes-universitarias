import { cn } from "@/lib/utils";
import type { EstadoSolicitud, Prioridad } from "@/types";
import {
  ETIQUETAS_ESTADO,
  ETIQUETAS_PRIORIDAD,
} from "@/modules/solicitudes/estados";

const estilos: Record<EstadoSolicitud, string> = {
  REGISTRADA: "bg-sky-50 text-sky-700 ring-sky-200",
  ASIGNADA: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  EN_PROCESO: "bg-amber-50 text-amber-700 ring-amber-200",
  RESUELTA: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  CERRADA: "bg-slate-100 text-slate-600 ring-slate-200",
  RECHAZADA: "bg-red-50 text-red-700 ring-red-200",
  REABIERTA: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200",
};

const prioridades: Record<Prioridad, string> = {
  BAJA: "bg-slate-50 text-slate-600 ring-slate-200",
  MEDIA: "bg-blue-50 text-blue-700 ring-blue-200",
  ALTA: "bg-orange-50 text-orange-700 ring-orange-200",
  URGENTE: "bg-red-50 text-red-700 ring-red-200",
};

export function BadgeEstado({ estado }: { estado: EstadoSolicitud }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        estilos[estado] ?? estilos.REGISTRADA,
      )}
    >
      {ETIQUETAS_ESTADO[estado] ?? estado}
    </span>
  );
}

export function BadgePrioridad({ prioridad }: { prioridad: Prioridad }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        prioridades[prioridad],
      )}
    >
      {ETIQUETAS_PRIORIDAD[prioridad]}
    </span>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "good" | "warn";
}) {
  const tones = {
    neutral: "bg-slate-100 text-slate-600",
    good: "bg-emerald-50 text-emerald-700",
    warn: "bg-amber-50 text-amber-700",
  };
  return (
    <span className={cn("rounded-md px-2 py-1 text-xs font-medium", tones[tone])}>
      {children}
    </span>
  );
}
