"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import type { CategoriaDTO, Prioridad, SolicitudDTO } from "@/types";

export function FormularioSolicitud({ categorias }: { categorias: CategoriaDTO[] }) {
  const [categoriaId, setCategoriaId] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [prioridad, setPrioridad] = useState<Prioridad>("MEDIA");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [creada, setCreada] = useState<SolicitudDTO | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      const res = await fetch("/api/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoriaId, descripcion, prioridad }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "No se pudo registrar la solicitud");
      setCreada(data.item);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setCargando(false);
    }
  }

  if (creada) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="space-y-4 p-8 text-center">
          <CheckCircle2 className="mx-auto text-emerald-600" size={48} />
          <h2 className="text-xl font-bold text-slate-900">Solicitud registrada</h2>
          <p className="text-sm text-slate-600">
            Su número de identificación es <strong className="font-mono">{creada.codigo}</strong>,
            registrada el {new Date(creada.fechaRegistro).toLocaleString("es-CO")}.
          </p>
          <p className="text-sm text-slate-600">
            Estado actual: <strong>{creada.estado}</strong>
          </p>
          <div className="flex justify-center gap-3">
            <Link href={`/solicitudes/${creada.id}`}>
              <Button>Ver seguimiento</Button>
            </Link>
            <Button variant="secondary" onClick={() => { setCreada(null); setDescripcion(""); setCategoriaId(""); setPrioridad("MEDIA"); }}>
              Registrar otra
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>Datos de la solicitud</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <Label htmlFor="categoria">Categoría del servicio *</Label>
            <Select id="categoria" required value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
              <option value="">Seleccione una categoría</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </Select>
            {categorias.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">No hay categorías activas disponibles.</p>
            )}
          </div>
          <div>
            <Label htmlFor="prioridad">Prioridad *</Label>
            <Select id="prioridad" value={prioridad} onChange={(e) => setPrioridad(e.target.value as Prioridad)}>
              <option value="BAJA">Baja</option>
              <option value="MEDIA">Media</option>
              <option value="ALTA">Alta</option>
              <option value="URGENTE">Urgente</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="descripcion">Descripción *</Label>
            <Textarea
              id="descripcion"
              required
              minLength={10}
              maxLength={2000}
              rows={6}
              placeholder="Describa claramente qué necesita, incluya fechas o referencias relevantes"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
            <p className="mt-1 text-xs text-slate-500">Mínimo 10 caracteres. {descripcion.length}/2000</p>
          </div>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <div className="flex gap-3">
            <Button type="submit" disabled={cargando || categorias.length === 0}>
              {cargando ? "Registrando..." : "Registrar solicitud"}
            </Button>
            <Link href="/solicitudes"><Button type="button" variant="secondary">Cancelar</Button></Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
