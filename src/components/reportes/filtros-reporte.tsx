"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import type { CategoriaDTO } from "@/types";

export function FiltrosReporte({
  categorias,
  funcionarios,
  valores,
}: {
  categorias: CategoriaDTO[];
  funcionarios: { id: string; nombre: string }[];
  valores: Record<string, string>;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    desde: valores.desde ?? "",
    hasta: valores.hasta ?? "",
    categoriaId: valores.categoriaId ?? "",
    prioridad: valores.prioridad ?? "",
    responsableId: valores.responsableId ?? "",
  });

  function aplicar(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(form).forEach(([k, v]) => v && params.set(k, v));
    router.push(`/reportes?${params.toString()}`);
  }

  const campo = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={aplicar} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
      <div><Label htmlFor="r-desde">Desde</Label><Input id="r-desde" type="date" value={form.desde} onChange={campo("desde")} /></div>
      <div><Label htmlFor="r-hasta">Hasta</Label><Input id="r-hasta" type="date" value={form.hasta} onChange={campo("hasta")} /></div>
      <div>
        <Label htmlFor="r-cat">Categoría</Label>
        <Select id="r-cat" value={form.categoriaId} onChange={campo("categoriaId")}>
          <option value="">Todas</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor="r-pri">Prioridad</Label>
        <Select id="r-pri" value={form.prioridad} onChange={campo("prioridad")}>
          <option value="">Todas</option>
          {["BAJA", "MEDIA", "ALTA", "URGENTE"].map((p) => <option key={p} value={p}>{p}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor="r-resp">Responsable</Label>
        <Select id="r-resp" value={form.responsableId} onChange={campo("responsableId")}>
          <option value="">Todos</option>
          {funcionarios.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
        </Select>
      </div>
      <div className="flex items-end"><Button type="submit" className="w-full">Aplicar</Button></div>
    </form>
  );
}
