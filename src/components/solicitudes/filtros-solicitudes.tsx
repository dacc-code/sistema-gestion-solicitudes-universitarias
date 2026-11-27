"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import type { CategoriaDTO } from "@/types";

interface Props {
  categorias: CategoriaDTO[];
  funcionarios: { id: string; nombre: string }[];
  valores: Record<string, string>;
  mostrarResponsable: boolean;
}

export function FiltrosSolicitudes({ categorias, funcionarios, valores, mostrarResponsable }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    q: valores.q ?? "",
    estado: valores.estado ?? "",
    categoriaId: valores.categoriaId ?? "",
    prioridad: valores.prioridad ?? "",
    responsableId: valores.responsableId ?? "",
    desde: valores.desde ?? "",
    hasta: valores.hasta ?? "",
  });

  function aplicar(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(form).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    router.push(`/solicitudes?${params.toString()}`);
  }

  function limpiar() {
    setForm({ q: "", estado: "", categoriaId: "", prioridad: "", responsableId: "", desde: "", hasta: "" });
    router.push("/solicitudes");
  }

  const campo = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={aplicar} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="lg:col-span-2">
        <Label htmlFor="f-q">Buscar por código o descripción</Label>
        <div className="relative">
          <Search className="absolute left-3 top-3 text-slate-400" size={16} />
          <Input id="f-q" className="pl-9" placeholder="Ej. SOL-2026-0001 o matrícula" value={form.q} onChange={campo("q")} />
        </div>
      </div>
      <div>
        <Label htmlFor="f-estado">Estado</Label>
        <Select id="f-estado" value={form.estado} onChange={campo("estado")}>
          <option value="">Todos</option>
          {["REGISTRADA", "ASIGNADA", "EN_PROCESO", "RESUELTA", "CERRADA", "RECHAZADA", "REABIERTA"].map((e) => (
            <option key={e} value={e}>{e.replaceAll("_", " ")}</option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor="f-categoria">Categoría</Label>
        <Select id="f-categoria" value={form.categoriaId} onChange={campo("categoriaId")}>
          <option value="">Todas</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor="f-prioridad">Prioridad</Label>
        <Select id="f-prioridad" value={form.prioridad} onChange={campo("prioridad")}>
          <option value="">Todas</option>
          {["BAJA", "MEDIA", "ALTA", "URGENTE"].map((p) => <option key={p} value={p}>{p}</option>)}
        </Select>
      </div>
      {mostrarResponsable && (
        <div>
          <Label htmlFor="f-responsable">Responsable</Label>
          <Select id="f-responsable" value={form.responsableId} onChange={campo("responsableId")}>
            <option value="">Todos</option>
            {funcionarios.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
          </Select>
        </div>
      )}
      <div>
        <Label htmlFor="f-desde">Desde</Label>
        <Input id="f-desde" type="date" value={form.desde} onChange={campo("desde")} />
      </div>
      <div>
        <Label htmlFor="f-hasta">Hasta</Label>
        <Input id="f-hasta" type="date" value={form.hasta} onChange={campo("hasta")} />
      </div>
      <div className="flex items-end gap-2">
        <Button type="submit" className="flex-1">Aplicar filtros</Button>
        <Button type="button" variant="secondary" onClick={limpiar}>Limpiar</Button>
      </div>
    </form>
  );
}
