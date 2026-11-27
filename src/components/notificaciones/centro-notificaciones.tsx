"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { fechaFormato } from "@/lib/utils";
import type { NotificacionDTO } from "@/types";

export function CentroNotificaciones({ iniciales }: { iniciales: NotificacionDTO[] }) {
  const router = useRouter();
  const [items, setItems] = useState(iniciales);
  const [filtro, setFiltro] = useState("todas");
  const [pagina, setPagina] = useState(1);
  const POR_PAGINA = 8;

  const filtradas = items.filter((n) =>
    filtro === "todas" ? true : filtro === "leidas" ? n.leida : !n.leida,
  );
  const visibles = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));

  async function marcar(id?: string) {
    const res = await fetch(id ? `/api/notificaciones/${id}` : "/api/notificaciones/leer-todas", {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      ...(id ? { body: JSON.stringify({ leida: true }) } : {}),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((n) => (!id || n.id === id ? { ...n, leida: true } : n)),
      );
      router.refresh();
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="flex items-center gap-2"><Bell size={18} /> Bandeja de notificaciones</CardTitle>
        <div className="flex gap-2">
          <Select value={filtro} onChange={(e) => { setFiltro(e.target.value); setPagina(1); }} className="w-40">
            <option value="todas">Todas</option>
            <option value="no-leidas">No leídas</option>
            <option value="leidas">Leídas</option>
          </Select>
          <Button variant="secondary" size="sm" onClick={() => marcar()} disabled={!items.some((n) => !n.leida)}>
            <Check size={14} /> Marcar todas
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {visibles.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No hay notificaciones en esta vista.</div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibles.map((n) => (
              <li key={n.id} className={`flex items-start gap-3 px-5 py-4 ${n.leida ? "" : "bg-brand-50/40"}`}>
                <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${n.leida ? "bg-slate-300" : "bg-brand-600"}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-800">{n.titulo}</p>
                    <Badge>{n.tipo}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{n.mensaje}</p>
                  <p className="mt-1 text-xs text-slate-400">{fechaFormato(n.fecha)}</p>
                </div>
                {!n.leida && (
                  <Button variant="ghost" size="sm" onClick={() => marcar(n.id)}>Marcar leída</Button>
                )}
              </li>
            ))}
          </ul>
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
  );
}
