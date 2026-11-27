"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

const DEMO = [
  ["Administrador", "admin@demo.edu", "Admin123!"],
  ["Estudiante", "estudiante@demo.edu", "Estudiante123!"],
  ["Funcionario", "funcionario@demo.edu", "Funcionario123!"],
  ["Supervisor", "supervisor@demo.edu", "Supervisor123!"],
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "No se pudo iniciar sesión");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setCargando(false);
    }
  }

  return (
    <Card className="shadow-2xl">
      <CardContent className="space-y-6 p-8">
        <div className="text-center">
          <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-brand-600 text-sm font-bold text-white">
            US
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Bienvenido</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sistema de Gestión de Solicitudes Universitarias
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Correo institucional</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@universidad.edu"
            />
          </div>
          <div>
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={cargando}>
            {cargando ? "Verificando..." : "Iniciar sesión"}
          </Button>
        </form>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Cuentas de demostración (solo desarrollo)
          </p>
          <div className="grid gap-1 text-xs text-slate-600">
            {DEMO.map(([rol, correo, clave]) => (
              <button
                key={correo}
                type="button"
                className="flex items-center justify-between rounded px-2 py-1 text-left hover:bg-white"
                onClick={() => {
                  setEmail(correo);
                  setPassword(clave);
                }}
              >
                <span className="font-medium text-slate-700">{rol}</span>
                <span className="font-mono">{correo}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-slate-500">
          ¿No tiene cuenta?{" "}
          <Link href="/registro" className="font-semibold text-brand-600 hover:underline">
            Registrarse como estudiante
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
