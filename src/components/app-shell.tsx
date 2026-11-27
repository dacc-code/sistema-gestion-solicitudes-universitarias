"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  Bell,
  ClipboardList,
  FilePlus2,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle2,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Actor } from "@/types";

const ITEMS = [
  { href: "/dashboard", label: "Panel", icon: LayoutDashboard, roles: ["ADMINISTRADOR", "ESTUDIANTE", "FUNCIONARIO", "SUPERVISOR"] },
  { href: "/solicitudes", label: "Solicitudes", icon: ClipboardList, roles: ["ADMINISTRADOR", "ESTUDIANTE", "FUNCIONARIO", "SUPERVISOR"] },
  { href: "/solicitudes/nueva", label: "Nueva solicitud", icon: FilePlus2, roles: ["ADMINISTRADOR", "ESTUDIANTE"] },
  { href: "/categorias", label: "Categorías", icon: FolderTree, roles: ["ADMINISTRADOR"] },
  { href: "/usuarios", label: "Usuarios", icon: Users, roles: ["ADMINISTRADOR"] },
  { href: "/reportes", label: "Reportes", icon: BarChart3, roles: ["SUPERVISOR", "ADMINISTRADOR"] },
  { href: "/notificaciones", label: "Notificaciones", icon: Bell, roles: ["ADMINISTRADOR", "ESTUDIANTE", "FUNCIONARIO", "SUPERVISOR"] },
  { href: "/perfil", label: "Mi perfil", icon: UserCircle2, roles: ["ADMINISTRADOR", "ESTUDIANTE", "FUNCIONARIO", "SUPERVISOR"] },
] as const;

const ROLES_LABEL: Record<string, string> = {
  ADMINISTRADOR: "Administrador",
  ESTUDIANTE: "Estudiante",
  FUNCIONARIO: "Funcionario",
  SUPERVISOR: "Supervisor",
};

export function AppShell({ user, children }: { user: Actor; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [sinLeer, setSinLeer] = useState(0);

  useEffect(() => {
    let activo = true;
    fetch("/api/notificaciones?leida=false&pageSize=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (activo && data) setSinLeer(data.total ?? 0);
      })
      .catch(() => undefined);
    return () => {
      activo = false;
    };
  }, [pathname]);

  const items = ITEMS.filter((i) => (i.roles as readonly string[]).includes(user.role));
  const titulo = items.find((i) => pathname.startsWith(i.href))?.label ?? "Panel";

  async function cerrarSesion() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen lg:flex">
      {abierto && (
        <button
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          aria-label="Cerrar menú"
          onClick={() => setAbierto(false)}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-800 bg-slate-900 text-white transition-transform lg:static lg:translate-x-0",
          abierto ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link href="/dashboard" className="flex items-center gap-3" onClick={() => setAbierto(false)}>
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-500 text-sm font-bold">US</span>
            <span className="leading-tight">
              <span className="block text-sm font-bold">Sistema Universitario</span>
              <span className="block text-xs text-slate-400">Gestión de solicitudes</span>
            </span>
          </Link>
          <button className="lg:hidden" onClick={() => setAbierto(false)} aria-label="Cerrar menú">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Navegación principal">
          {items.map((item) => {
            const Icon = item.icon;
            const activo = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setAbierto(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  activo
                    ? "bg-brand-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white",
                )}
              >
                <Icon size={18} />
                <span className="flex-1">{item.label}</span>
                {item.href === "/notificaciones" && sinLeer > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-xs font-bold">
                    {sinLeer}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-800 p-4">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-700 text-xs font-bold">
              {user.nombre[0]}
              {user.apellido[0]}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{user.nombre} {user.apellido}</span>
              <span className="block text-xs text-slate-400">{ROLES_LABEL[user.role]}</span>
            </span>
          </div>
          <Button variant="secondary" size="sm" className="w-full" onClick={cerrarSesion}>
            <LogOut size={15} /> Cerrar sesión
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <button className="lg:hidden" onClick={() => setAbierto(true)} aria-label="Abrir menú">
            <Menu size={22} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-slate-900">{titulo}</h1>
            <p className="hidden text-xs text-slate-500 sm:block">
              Universidad · Panel de {ROLES_LABEL[user.role]}
            </p>
          </div>
          <Link
            href="/notificaciones"
            className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Notificaciones"
          >
            <Bell size={20} />
            {sinLeer > 0 && (
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
            )}
          </Link>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
