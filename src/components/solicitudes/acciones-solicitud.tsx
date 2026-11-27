"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { TRANSICIONES } from "@/modules/solicitudes/estados";
import type { Actor, EstadoSolicitud, SolicitudDTO } from "@/types";

async function accion(url: string, method: string, body: unknown) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? "No se pudo completar la acción");
  return data;
}

export function AccionesSolicitud({
  solicitud,
  user,
  funcionarios,
}: {
  solicitud: SolicitudDTO;
  user: Actor;
  funcionarios: { id: string; nombre: string }[];
}) {
  const router = useRouter();
  const [funcionarioId, setFuncionarioId] = useState(solicitud.responsable?.id ?? "");
  const [motivoAsignacion, setMotivoAsignacion] = useState("");
  const [observacion, setObservacion] = useState("");
  const [tipoObservacion, setTipoObservacion] = useState<"OBSERVACION" | "SOLUCION">("OBSERVACION");
  const [estado, setEstado] = useState<EstadoSolicitud | "">("");
  const [motivoEstado, setMotivoEstado] = useState("");
  const [solucion, setSolucion] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const cerrada = solicitud.estado === "CERRADA";
  const puedeAsignar = ["ADMINISTRADOR", "SUPERVISOR"].includes(user.role) && !cerrada;
  const puedeObservar = !cerrada && ["ADMINISTRADOR", "FUNCIONARIO", "SUPERVISOR", "ESTUDIANTE"].includes(user.role);
  const puedeSolucionar = ["ADMINISTRADOR", "FUNCIONARIO"].includes(user.role);
  const transiciones = (TRANSICIONES[solicitud.estado] ?? [])
    .filter((t) => t.roles.includes(user.role) && !(cerrada && t.a !== "REABIERTA"));
  const puedeTransicionar = transiciones.length > 0;

  async function ejecutar(fn: () => Promise<unknown>, exito: string) {
    setCargando(true);
    setError("");
    setMensaje("");
    try {
      await fn();
      setMensaje(exito);
      setObservacion("");
      setMotivoEstado("");
      setSolucion("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setCargando(false);
    }
  }

  if (!puedeAsignar && !puedeObservar && !puedeTransicionar) {
    return (
      <Card>
        <CardContent className="p-5 text-sm text-slate-500">
          No tiene acciones disponibles para esta solicitud.
          {cerrada && " Una solicitud cerrada solo puede reabrirse por un administrador."}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {mensaje && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{mensaje}</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {puedeAsignar && (
        <Card>
          <CardHeader><CardTitle>Asignar responsable</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label htmlFor="responsable">Funcionario</Label>
              <Select id="responsable" value={funcionarioId} onChange={(e) => setFuncionarioId(e.target.value)}>
                <option value="">Seleccione un funcionario</option>
                {funcionarios.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="motivo-asig">Motivo (opcional)</Label>
              <Input id="motivo-asig" value={motivoAsignacion} onChange={(e) => setMotivoAsignacion(e.target.value)} placeholder="Ej. Disponibilidad de carga" />
            </div>
            <Button
              size="sm"
              disabled={cargando || !funcionarioId}
              onClick={() => ejecutar(
                () => accion(`/api/solicitudes/${solicitud.id}/asignacion`, "PATCH", { funcionarioId, motivo: motivoAsignacion }),
                "Responsable asignado correctamente",
              )}
            >
              {solicitud.responsable ? "Reasignar" : "Asignar"}
            </Button>
          </CardContent>
        </Card>
      )}

      {puedeObservar && (
        <Card>
          <CardHeader><CardTitle>Registrar observación</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {puedeSolucionar && (
              <div>
                <Label htmlFor="tipo-obs">Tipo</Label>
                <Select id="tipo-obs" value={tipoObservacion} onChange={(e) => setTipoObservacion(e.target.value as "OBSERVACION" | "SOLUCION")}>
                  <option value="OBSERVACION">Observación</option>
                  <option value="SOLUCION">Solución</option>
                </Select>
              </div>
            )}
            <Textarea
              aria-label="Contenido de la observación"
              placeholder="Escriba una observación o la solución aplicada"
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
            />
            <Button
              size="sm"
              disabled={cargando || observacion.trim().length < 3}
              onClick={() => ejecutar(
                () => accion(`/api/solicitudes/${solicitud.id}/observaciones`, "POST", { contenido: observacion, tipo: puedeSolucionar ? tipoObservacion : "OBSERVACION" }),
                "Observación registrada",
              )}
            >
              Guardar observación
            </Button>
          </CardContent>
        </Card>
      )}

      {puedeTransicionar && (
        <Card>
          <CardHeader><CardTitle>Actualizar estado</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label htmlFor="nuevo-estado">Nuevo estado</Label>
              <Select id="nuevo-estado" value={estado} onChange={(e) => setEstado(e.target.value as EstadoSolicitud)}>
                <option value="">Seleccione una transición</option>
                {transiciones.map((t) => <option key={t.a} value={t.a}>{t.a.replaceAll("_", " ")}</option>)}
              </Select>
            </div>
            {estado === "RESUELTA" && (
              <div>
                <Label htmlFor="solucion-estado">Solución final (requerida)</Label>
                <Textarea id="solucion-estado" value={solucion} onChange={(e) => setSolucion(e.target.value)} placeholder="Describa la solución aplicada" />
              </div>
            )}
            <div>
              <Label htmlFor="motivo-estado">Motivo del cambio (obligatorio)</Label>
              <Textarea id="motivo-estado" value={motivoEstado} onChange={(e) => setMotivoEstado(e.target.value)} placeholder="Explique por qué cambia el estado" />
            </div>
            <Button
              size="sm"
              disabled={cargando || !estado || motivoEstado.trim().length < 3}
              onClick={() => ejecutar(
                () => accion(`/api/solicitudes/${solicitud.id}/transiciones`, "POST", {
                  estado,
                  observacion: motivoEstado,
                  ...(solucion.trim() ? { solucion } : {}),
                }),
                `Estado actualizado a ${estado}`,
              )}
            >
              Aplicar cambio de estado
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
