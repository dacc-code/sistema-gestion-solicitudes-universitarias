import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sistema de Gestión de Solicitudes Universitarias",
  description:
    "Plataforma institucional para registrar, asignar, atender y consultar solicitudes de servicios universitarios.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
