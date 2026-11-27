"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORES = ["#2563eb", "#0ea5e9", "#f59e0b", "#10b981", "#6366f1", "#ef4444", "#a855f7"];

type Dato = { label: string; value: number };

export function GraficoBarras({ datos, titulo }: { datos: Dato[]; titulo: string }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-slate-700">{titulo}</h3>
      <div className="h-64">
        {datos.length === 0 ? (
          <p className="text-sm text-slate-500">Sin datos para el filtro seleccionado.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datos} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} interval={0} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function GraficoPastel({ datos, titulo }: { datos: Dato[]; titulo: string }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-slate-700">{titulo}</h3>
      <div className="h-64">
        {datos.length === 0 ? (
          <p className="text-sm text-slate-500">Sin datos para el filtro seleccionado.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={datos} dataKey="value" nameKey="label" cx="50%" cy="50%" outerRadius={80} label>
                {datos.map((d, i) => <Cell key={d.label} fill={COLORES[i % COLORES.length]} />)}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
