'use client';

import { Card, KPICard, Pill, SectionHeader, Callout } from '@/components/ui/Primitives';
import { data, SECTOR_KEYS } from '@/lib/data';
import { calcularProductividad, calcularReactividad, fmt } from '@/lib/calculations';
import { Gauge, GitBranch } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts';

export function ProductividadTab() {
  const prod = calcularProductividad().sort((a, b) => b.citasPorHora - a.citasPorHora);
  const react = calcularReactividad();

  const gap = prod[0].citasPorHora - prod[prod.length - 1].citasPorHora;
  const gapPct = (gap / prod[prod.length - 1].citasPorHora) * 100;

  const prodChartData = prod.map((p) => ({
    sector: data.sectores[p.sector].nombre,
    'Citas/hora': +p.citasPorHora.toFixed(2),
    color: data.sectores[p.sector].color,
  }));

  const reactChartData = SECTOR_KEYS.map((k) => {
    const r = react.find((x) => x.sector === k)!;
    return {
      sector: data.sectores[k].nombre,
      Reactivo: +r.pctReactivo.toFixed(1),
      Programado: +(100 - r.pctReactivo).toFixed(1),
      color: data.sectores[k].color,
    };
  });

  return (
    <section id="panel-productividad" role="tabpanel" className="animate-fade-in">
      <SectionHeader
        icon={<Gauge className="w-4 h-4" />}
        title="Productividad & Perfil de Demanda"
        subtitle="Indicadores I1 (citas/hora) e I3 (reactivo vs programado) — ausentes en v2"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <KPICard
          label="Gap de productividad"
          value={`${gapPct.toFixed(0)}%`}
          sub={`${fmt.dec(prod[0].citasPorHora)} vs ${fmt.dec(prod[prod.length - 1].citasPorHora)} c/h entre máximo y mínimo`}
          accent="warning"
        />
        <KPICard
          label="Mejor productividad"
          value={`${fmt.dec(prod[0].citasPorHora)} c/h`}
          sub={`${data.sectores[prod[0].sector].nombre} · ${fmt.num(prod[0].citasQ1)} citas / ${fmt.num(prod[0].horasTrimestre)} h`}
          accent="success"
        />
        <KPICard
          label="Rango horas-odontólogo"
          value={`${fmt.num(Math.min(...prod.map((p) => p.horasTrimestre)))}–${fmt.num(Math.max(...prod.map((p) => p.horasTrimestre)))} h`}
          sub="Trimestre completo · incluye MAAO (20 h/sem)"
        />
      </div>

      {/* Productividad chart */}
      <Card padding="lg" className="mb-6">
        <SectionHeader title="Citas atendidas por hora-odontólogo" subtitle="I1 · Q1 completo" />
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={prodChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="0" vertical={false} />
              <XAxis dataKey="sector" tick={{ fontSize: 12, fill: '#424245' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: number) => `${v} c/h`} cursor={{ fill: '#fafafa' }} />
              <Bar dataKey="Citas/hora" radius={[6, 6, 0, 0]}>
                {prodChartData.map((d) => (
                  <Cell key={d.sector} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Table */}
      <Card padding="lg" className="mb-10">
        <SectionHeader title="Desglose completo" />
        <div className="overflow-x-auto">
          <table className="table-min">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Sector</th>
                <th>Establecimiento</th>
                <th className="text-right">Citas atendidas</th>
                <th className="text-right">Horas trimestre</th>
                <th className="text-right">Citas/hora</th>
              </tr>
            </thead>
            <tbody>
              {prod.map((p) => {
                const s = data.sectores[p.sector];
                return (
                  <tr key={p.sector}>
                    <td className="font-medium">{p.ranking}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                        <span className="font-medium">{s.nombre}</span>
                      </div>
                    </td>
                    <td className="text-ink-muted text-xs">{s.establecimiento}</td>
                    <td className="text-right">{fmt.num(p.citasQ1)}</td>
                    <td className="text-right text-ink-muted">{fmt.num(p.horasTrimestre)}</td>
                    <td className="text-right font-semibold">{fmt.dec(p.citasPorHora)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Reactivo vs Programado */}
      <SectionHeader
        icon={<GitBranch className="w-4 h-4" />}
        title="Perfil de demanda: reactivo vs programado"
        subtitle="I3 · Ratio de urgencia/morbilidad sobre el total de citas"
      />
      <Card padding="lg" className="mb-6">
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reactChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="0" vertical={false} />
              <XAxis dataKey="sector" tick={{ fontSize: 12, fill: '#424245' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip formatter={(v: number) => `${v}%`} cursor={{ fill: '#fafafa' }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="Reactivo" stackId="a" fill="#dc2626" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Programado" stackId="a" fill="#30a46c" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Callout tone="info" title="Extensión y MAAO: perfil reactivo esperado">
          Extensión (72% reactivo) y MAAO (81% reactivo) son equipos de horario extendido / satelital
          diseñados para absorber urgencia. Su perfil cuadra con la función.
        </Callout>
        <Callout tone="warning" title="Verde: 38% reactivo, inesperado para CESFAM regular">
          Verde es un sector CESFAM con jornada completa. Que casi 4 de cada 10 atenciones sean
          reactivas sugiere que la programación preventiva no está cubriendo su cupo habitual.
        </Callout>
      </div>
    </section>
  );
}
