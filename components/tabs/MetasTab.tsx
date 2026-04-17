'use client';

import { Card, Callout, InfoDot, SectionHeader } from '@/components/ui/Primitives';
import { data } from '@/lib/data';
import { fmt } from '@/lib/calculations';
import { Target, TriangleAlert } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from 'recharts';

const META_INFO: Record<string, { nombre: string; fuente: string; formula: string; rango: string }> = {
  IAAPS_16: {
    nombre: 'IAAPS N°16',
    fuente: 'Orientación técnica MINSAL 2025/2026',
    formula: 'Egresos odontológicos integrales año / población objetivo × 100',
    rango: '≥ umbral comunal establecido por Servicio de Salud',
  },
  Meta_3A: {
    nombre: 'Meta 3A',
    fuente: 'Ley 19.813 · Metas Sanitarias',
    formula: 'Egresos odontológicos en niños 6 años / población 6 años × 100',
    rango: 'Umbral definido anualmente',
  },
  Meta_3B: {
    nombre: 'Meta 3B',
    fuente: 'Ley 19.813 · Metas Sanitarias',
    formula: 'Cobertura examen gestantes / gestantes ingresadas × 100',
    rango: 'Umbral definido anualmente',
  },
};

export function MetasTab() {
  const metas = data.metas2026;

  const chartData = (['IAAPS_16', 'Meta_3A', 'Meta_3B'] as const).map((k) => ({
    meta: META_INFO[k].nombre,
    CESFAM: metas[k].cesfam,
    CECOSF: metas[k].cecosf,
    'Ritmo Q1': metas[k].ritmoEsperadoQ1,
  }));

  return (
    <section id="panel-metas" role="tabpanel" className="animate-fade-in">
      <SectionHeader
        icon={<Target className="w-4 h-4" />}
        title="Metas Sanitarias 2026"
        subtitle="Avance Q1 vs ritmo esperado · 25% = un cuarto del año"
      />

      <Callout tone="warning" title="H7 · Validación pendiente">
        El dashboard v2 nombra estos indicadores sin declarar su fórmula contra la norma técnica
        MINSAL 2025/2026. En v3.2 agregamos metadata de cada meta (fuente, fórmula, rango) en los
        tooltips. Queda pendiente reconciliar los valores numéricos con el oficio vigente del
        Servicio de Salud correspondiente.
      </Callout>

      <Card padding="lg" className="mt-6 mb-6">
        <SectionHeader title="Avance Q1 por establecimiento" />
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="0" vertical={false} />
              <XAxis dataKey="meta" tick={{ fontSize: 12, fill: '#424245' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip formatter={(v: number) => `${v.toFixed(1)}%`} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <ReferenceLine y={25} stroke="#d97706" strokeDasharray="4 4" label={{ value: 'Ritmo Q1 esperado (25%)', fill: '#d97706', fontSize: 10, position: 'top' }} />
              <Bar dataKey="CESFAM" fill="#0071e3" radius={[6, 6, 0, 0]} />
              <Bar dataKey="CECOSF" fill="#5e55c6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Meta cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {(['IAAPS_16', 'Meta_3A', 'Meta_3B'] as const).map((k) => {
          const info = META_INFO[k];
          const m = metas[k];
          const maxVal = Math.max(m.cesfam, m.cecosf);
          return (
            <Card key={k} padding="lg">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold text-ink">{info.nombre}</div>
                <InfoDot text={`${info.fuente}\n\nFórmula: ${info.formula}\nRango: ${info.rango}`} />
              </div>
              <div className="text-xs text-ink-muted mb-4 leading-snug">{info.fuente}</div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-ink-secondary">CESFAM VCW</span>
                    <span className="tabular font-semibold">{fmt.pct(m.cesfam)}</span>
                  </div>
                  <div className="h-1.5 bg-canvas rounded-full overflow-hidden relative">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.min((m.cesfam / 100) * 100, 100)}%`, background: '#0071e3' }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-ink-secondary">CECOSF Libertadores</span>
                    <span className="tabular font-semibold">{fmt.pct(m.cecosf)}</span>
                  </div>
                  <div className="h-1.5 bg-canvas rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.min((m.cecosf / 100) * 100, 100)}%`, background: '#5e55c6' }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Callout tone="danger" title="Bug A3 corregido · proyección anual eliminada">
        En v2 se mostraba una proyección lineal ingenua (Q1 × 4) que no considera la estacionalidad
        odontológica APS (bajas en enero-febrero y julio-agosto). En v3.2 eliminamos la proyección
        anual hasta que se tenga una curva estacional validada — mostrar un número engañoso es peor
        que no mostrarlo.
      </Callout>
    </section>
  );
}
