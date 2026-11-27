"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";
import type { PublicUser, Rol } from "@/types";

const ROLES: Rol[] = ["ADMINISTRADOR", "ESTUDIANTE", "FUNCIONARIO", "SUPERVISOR"];
const POR_PAGINA = 8;

interface FormState {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  rol: Rol;
  activo: boolean;
}

const VACIO: FormState = {
  nombre: "",
  apellido: "",
  email: "",
  password: "",
  rol: "ESTUDIANTE",
  activo: true,
};

export function GestionUsuarios({ iniciales }: { iniciales: PublicUser[] }) {
  const router = useRouter();
  const [items, setItems] = useState(iniciales);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [form, setForm] = useState<FormState>(VACIO);
  const [editando, setEditando] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  const filtrados = items.filter((u) =>
    `${u.nombre} ${u.apellido} ${u.email} ${u.role}`.toLowerCase().includes(busqueda.toLowerCase()),
  );
  const paginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const visibles = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  function campo<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    setMensaje("");
    try {
      const res = await fetch(editando ? `/api/usuarios/${editando}` : "/api/usuarios", {
        method: editando ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ...(editando && !form.password ? { password: undefined } : {}),
          activo: form.activo,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "No se pudo guardar el usuario");
      setItems((prev) =>
        editando
          ? prev.map((u) => (u.id === editando ? data.user : u))
          : [...prev, data.user],
      );
      setMensaje(editando ? "Usuario actualizado" : "Usuario creado");
      setForm(VACIO);
      setEditando(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setCargando(false);
    }
  }

  function seleccionar(u: PublicUser) {
    setEditando(u.id);
    setForm({
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      password: "",
      rol: u.role,
      activo: u.activo,
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Usuarios del sistema</CardTitle>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-3 text-slate-400" size={16} />
            <Input className="pl-9" placeholder="Buscar usuario" value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {error && <p role="alert" className="mx-5 mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {mensaje && <p role="status" className="mx-5 mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{mensaje}</p>}
          {visibles.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">No hay usuarios que coincidan.</p>
          ) : (
            <Table>
              <thead><tr><Th>Nombre</Th><Th>Correo</Th><Th>Rol</Th><Th>Estado</Th><Th>Acción</Th></tr></thead>
              <tbody>
                {visibles.map((u) => (
                  <tr key={u.id}>
                    <Td className="font-medium">{u.nombre} {u.apellido}</Td>
                    <Td>{u.email}</Td>
                    <Td>{u.role}</Td>
                    <Td><Badge tone={u.activo ? "good" : "warn"}>{u.activo ? "Activo" : "Inactivo"}</Badge></Td>
                    <Td><Button variant="ghost" size="sm" onClick={() => seleccionar(u)}><Pencil size={14} /> Editar</Button></Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          {paginas > 1 && (
            <div className="flex items-center justify-between px-5 py-3 text-sm text-slate-600">
              <span>Página {pagina} de {paginas}</span>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" disabled={pagina === 1} onClick={() => setPagina((p) => p - 1)}>Anterior</Button>
                <Button size="sm" variant="secondary" disabled={pagina === paginas} onClick={() => setPagina((p) => p + 1)}>Siguiente</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader><CardTitle>{editando ? "Editar usuario" : "Nuevo usuario"}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={guardar} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div><Label htmlFor="u-nombre">Nombre</Label><Input id="u-nombre" required value={form.nombre} onChange={(e) => campo("nombre", e.target.value)} /></div>
              <div><Label htmlFor="u-apellido">Apellido</Label><Input id="u-apellido" required value={form.apellido} onChange={(e) => campo("apellido", e.target.value)} /></div>
            </div>
            <div><Label htmlFor="u-email">Correo</Label><Input id="u-email" type="email" required value={form.email} onChange={(e) => campo("email", e.target.value)} /></div>
            <div>
              <Label htmlFor="u-rol">Rol</Label>
              <Select id="u-rol" value={form.rol} onChange={(e) => campo("rol", e.target.value as Rol)}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="u-password">{editando ? "Nueva contraseña (opcional)" : "Contraseña *"}</Label>
              <Input id="u-password" type="password" minLength={editando ? undefined : 8} required={!editando} value={form.password} onChange={(e) => campo("password", e.target.value)} placeholder={editando ? "Dejar vacío para conservar" : "Mínimo 8 caracteres"} />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={form.activo} onChange={(e) => campo("activo", e.target.checked)} />
              Usuario activo
            </label>
            <div className="flex gap-2">
              <Button type="submit" disabled={cargando}>{cargando ? "Guardando..." : editando ? "Guardar cambios" : "Crear usuario"}</Button>
              {editando && <Button type="button" variant="secondary" onClick={() => { setEditando(null); setForm(VACIO); }}>Cancelar</Button>}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
