"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";
import type { CategoriaDTO } from "@/types";

export function GestionCategorias({ iniciales }: { iniciales: CategoriaDTO[] }) {
  const router = useRouter();
  const [items, setItems] = useState(iniciales);
  const [busqueda, setBusqueda] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [editando, setEditando] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const filtradas = items.filter((c) =>
    `${c.nombre} ${c.descripcion ?? ""}`.toLowerCase().includes(busqueda.toLowerCase()),
  );

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      const res = await fetch(editando ? `/api/categorias/${editando}` : "/api/categorias", {
        method: editando ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, descripcion }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "No se pudo guardar");
      setItems((prev) =>
        editando
          ? prev.map((c) => (c.id === editando ? data.item : c))
          : [...prev, data.item].sort((a, b) => a.nombre.localeCompare(b.nombre)),
      );
      setNombre("");
      setDescripcion("");
      setEditando(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setCargando(false);
    }
  }

  async function cambiarEstado(c: CategoriaDTO) {
    setError("");
    try {
      const res = await fetch(`/api/categorias/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activa: !c.activa }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "No se pudo cambiar el estado");
      setItems((prev) => prev.map((x) => (x.id === c.id ? data.item : x)));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Categorías registradas</CardTitle>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-3 text-slate-400" size={16} />
            <Input className="pl-9" placeholder="Buscar categoría" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {error && <p role="alert" className="mx-5 mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {filtradas.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">No hay categorías que coincidan.</p>
          ) : (
            <Table>
              <thead><tr><Th>Nombre</Th><Th>Descripción</Th><Th>Estado</Th><Th>Acciones</Th></tr></thead>
              <tbody>
                {filtradas.map((c) => (
                  <tr key={c.id}>
                    <Td className="font-medium">{c.nombre}</Td>
                    <Td className="max-w-xs truncate text-slate-500">{c.descripcion ?? "—"}</Td>
                    <Td><Badge tone={c.activa ? "good" : "warn"}>{c.activa ? "Activa" : "Inactiva"}</Badge></Td>
                    <Td>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => { setEditando(c.id); setNombre(c.nombre); setDescripcion(c.descripcion ?? ""); }}>
                          <Pencil size={14} /> Editar
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => cambiarEstado(c)}>
                          {c.activa ? "Desactivar" : "Activar"}
                        </Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader><CardTitle>{editando ? "Editar categoría" : "Nueva categoría"}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={guardar} className="space-y-4">
            <div>
              <Label htmlFor="cat-nombre">Nombre *</Label>
              <Input id="cat-nombre" required minLength={3} value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="cat-desc">Descripción</Label>
              <Textarea id="cat-desc" rows={4} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={cargando}>{cargando ? "Guardando..." : editando ? "Guardar cambios" : "Crear categoría"}</Button>
              {editando && <Button type="button" variant="secondary" onClick={() => { setEditando(null); setNombre(""); setDescripcion(""); }}>Cancelar</Button>}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
