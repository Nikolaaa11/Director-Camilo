'use client';

import { useState } from 'react';
import { Card, InfoDot, Pill, SectionHeader } from '@/components/ui/Primitives';
import { data, DIAS, HORAS, SECTOR_KEYS } from '@/lib/data';
import { fmt } from '@/lib/calculations';
import { AlertTriangle, Calendar } from 'lucide-react';
import type { SectorKey } from '@/lib/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

function semaforo(pct: number): 'success' | 'warning' | 'danger' {
  if (pct >= 25) return 'danger';
  if (pct >= 15) return 'warning';
  return 'success';
}

export function NSPDetalleTab() {
  const [activo, setActivo] = useState<SectorKey>('Verde');

  const prestaciones = data.nspPrestacion[activo];
  const sidra = data.nspSidra[activo];

  const prestChart = prestaciones.map((p) => ({
    name: p.p,
    'NSP %': p.pct,
    fill:
      p.pct >= 25 ? '#dc2626' : p.pct >= 15 ? '#d97706' : '#30a46c',
    total: p.total,
    nsp: p.nsp,
  }));

  const diaChart = DIAS.map((d, i) => ({ dia: d.slice(0, 3), NSP: sidra.dia[i] }));
  const horaChart = HORAS.map((h, i) => ({ hora: h, NSP: sidra.hora[i] }));

  return (
    <section id="panel-nsp-detalle" role="tabpanel" className="animate-fade-in">
      <SectionHeader
        icon={<Calendar className="w-4 h-4" />}
        title="NSP Detalle"
        subtitle="Por prestación, día de semana y franja horaria — fuente SIDRA"
      />

      {/* Sector selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {SECTOR_KEYS.map((k) => {
          const s = data.sectores[k];
          const isActive = activo === k;
          return (
            <button
              key={k}
              onClick={() => setActivo(k)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-ink text-surface border-ink'
                  : 'bg-surface text-ink-secondary border-border hover:border-ink-subtle'
              }`}
              style={isActive ? { background: s.color, borderColor: s.color } : undefined}
            >
              {s.nombre}
            </button>
          );
        })}
      </div>

      {/* Summary card */}
      <Card padding="lg" className="mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-3 h-3 rounded-full" style={{ background: data.sectores[activo].color }} />
              <div className="font-semibold text-lg text-ink">{data.sectores[activo].nombre}</div>
              <Pill>{data.sectores[activo].establecimiento}</Pill>
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed max-w-2xl">
              {data.alertasPrestacion[activo]}
            </p>
          </div>
          <div className="flex gap-5 tabular">
            <div>
              <div className="kpi-label">NSP total</div>
              <div className="text-2xl font-semibold text-ink">{sidra.total}</div>
            </div>
            <div>
              <div className="kpi-label">Citas programadas</div>
              <div className="text-2xl font-semibold text-ink">{fmt.num(sidra.citas)}</div>
            </div>
            <div>
              <div className="kpi-label">% NSP SIDRA</div>
              <div className="text-2xl font-semibold text-ink">
                {fmt.pct((sidra.total / sidra.citas) * 100)}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* H4 warning for Verde */}
      {sidra.horaDiscrepancia && sidra.horaDiscrepancia > 0 && (
        <div className="flex items-start gap-3 p-4 mb-6 rounded-xl border border-warning/30 bg-warning-soft/40">
          <AlertTriangle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
          <div className="text-sm text-ink-secondary">
            <strong className="text-warning">Hallazgo H4 · discrepancia detectada:</strong>{' '}
            total declarado {sidra.total}, suma por día {sidra.dia.reduce((a, b) => a + b, 0)}, suma
            por hora {sidra.hora.reduce((a, b) => a + b, 0)}. Falta {sidra.horaDiscrepancia} NSP sin
            etiqueta horaria en el origen SIDRA. El análisis horario está subestimado.
          </div>
        </div>
      )}

      {/* Por prestación */}
      <Card padding="lg" className="mb-6">
        <SectionHeader
          title="NSP por prestación"
          subtitle="Umbrales: verde ≤15% · amarillo 15–25% · rojo ≥25%"
          action={
            <InfoDot text="Umbrales basados en benchmarks operacionales internos — no son norma MINSAL. Pendiente validación con orientación técnica 2026." />
          }
        />
        <div className="h-[360px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={prestChart} layout="vertical" margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid horizontal={false} strokeDasharray="0" />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} axisLine={false} />
              <YAxis dataKey="name" type="category" width={190} tick={{ fontSize: 11, fill: '#424245' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(v: number, _n, entry: any) => [
                  `${v.toFixed(1)}% · ${entry.payload.nsp}/${entry.payload.total}`,
                  'NSP',
                ]}
                cursor={{ fill: '#fafafa' }}
              />
              <Bar dataKey="NSP %" radius={[0, 6, 6, 0]}>
                {prestChart.map((d, i) => (
                  <Cell key={i} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Día + Hora grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card padding="lg">
          <SectionHeader title="NSP por día de semana" />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diaChart} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="0" vertical={false} />
                <XAxis dataKey="dia" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#fafafa' }} />
                <Bar dataKey="NSP" fill={data.sectores[activo].color} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="lg">
          <SectionHeader title="NSP por franja horaria" />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={horaChart} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="0" vertical={false} />
                <XAxis dataKey="hora" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} interval={1} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#fafafa' }} />
                <Bar dataKey="NSP" fill={data.sectores[activo].color} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </section>
  );
}
