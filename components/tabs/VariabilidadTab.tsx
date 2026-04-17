'use client';

import { Card, Pill, SectionHeader, Callout } from '@/components/ui/Primitives';
import { data, SECTOR_KEYS } from '@/lib/data';
import { calcularCV, calcularTendencia, fmt } from '@/lib/calculations';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export function VariabilidadTab() {
  const cvs = calcularCV().sort((a, b) => b.cv - a.cv);

  const lineData = data.meta.meses.map((mes, i) => {
    const row: Record<string, number | string> = { mes };
    for (const k of SECTOR_KEYS) {
      const m = data.alacer[k][mes];
      row[data.sectores[k].nombre] = m.pct_p;
    }
    return row;
  });

  return (
    <section id="panel-variabilidad" role="tabpanel" className="animate-fade-in">
      <SectionHeader
        icon={<TrendingUp className="w-4 h-4" />}
        title="Variabilidad & Tendencia Intra-Trimestre"
        subtitle="I4 (Coeficiente de Variación) + I5 (tendencia) — detectores de inestabilidad operacional"
      />

      <Callout tone="info" title="Cómo leer esto">
        El <strong>CV (coeficiente de variación)</strong> mide qué tan disparejo es el desempeño mes
        a mes. CV alto = sector inestable; el equipo puede estar bien pero hay eventos que lo
        empujan (licencias, rotación, errores de registro). Los umbrales usados son{' '}
        <strong>5% estable · 5-10% moderado · 10%+ inestable</strong>.
      </Callout>

      {/* Trend chart */}
      <Card padding="lg" className="mt-6 mb-6">
        <SectionHeader title="% Atendido mes a mes" subtitle="Todos los sectores · Q1 2026" />
        <div className="h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f2f2f4" />
              <XAxis dataKey="mes" tick={{ fontSize: 12, fill: '#424245' }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip formatter={(v: number) => `${v.toFixed(1)}%`} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              {SECTOR_KEYS.map((k) => (
                <Line
                  key={k}
                  type="monotone"
                  dataKey={data.sectores[k].nombre}
                  stroke={data.sectores[k].color}
                  strokeWidth={2.25}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* CV table */}
      <Card padding="lg" className="mb-6">
        <SectionHeader title="Coeficiente de Variación por sector" subtitle="Ordenado de mayor a menor inestabilidad" />
        <div className="overflow-x-auto">
          <table className="table-min">
            <thead>
              <tr>
                <th>Sector</th>
                <th className="text-right">Enero</th>
                <th className="text-right">Febrero</th>
                <th className="text-right">Marzo</th>
                <th className="text-right">Media</th>
                <th className="text-right">σ</th>
                <th className="text-right">CV</th>
                <th>Tendencia</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {cvs.map((c) => {
                const sec = data.sectores[c.sector];
                const trend = calcularTendencia(c.sector);
                const TrendIcon =
                  trend === 'ascendente' ? TrendingUp : trend === 'descendente' ? TrendingDown : Minus;
                const trendColor =
                  trend === 'ascendente'
                    ? 'text-success'
                    : trend === 'descendente'
                      ? 'text-danger'
                      : 'text-ink-muted';
                const estadoTone =
                  c.estabilidad === 'estable'
                    ? 'success'
                    : c.estabilidad === 'moderada'
                      ? 'warning'
                      : 'danger';
                return (
                  <tr key={c.sector}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: sec.color }} />
                        <span className="font-medium">{sec.nombre}</span>
                      </div>
                    </td>
                    <td className="text-right">{fmt.pct(c.enero)}</td>
                    <td className="text-right">{fmt.pct(c.febrero)}</td>
                    <td className="text-right">{fmt.pct(c.marzo)}</td>
                    <td className="text-right text-ink-muted">{fmt.pct(c.media)}</td>
                    <td className="text-right text-ink-muted">{fmt.dec(c.desviacionEstandar)}</td>
                    <td className="text-right font-semibold">{fmt.pct(c.cv)}</td>
                    <td>
                      <div className={`inline-flex items-center gap-1 text-sm ${trendColor}`}>
                        <TrendIcon className="w-3.5 h-3.5" />
                        <span className="capitalize text-xs">{trend}</span>
                      </div>
                    </td>
                    <td>
                      <Pill tone={estadoTone as 'success' | 'warning' | 'danger'}>
                        {c.estabilidad}
                      </Pill>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Key insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Callout tone="danger" title="Verde · CV 12,4% — triple del promedio">
          Del 67,9% en enero saltó al 87,2% en febrero (+20 pp). ¿Cambio de dotación? ¿Licencia?
          ¿Error de registro? Esta es la señal más importante del trimestre.
        </Callout>
        <Callout tone="warning" title="Rojo 2 · patrón enero anómalo">
          63 citas en enero vs 235 en febrero vs 147 en marzo. Recomendación: verificar si el dato
          de enero tiene subregistro.
        </Callout>
        <Callout tone="warning" title="Rojo 1, Rojo 2, Extensión: tendencia descendente">
          Los tres cayeron de enero a marzo. Rojo 2 perdió 15 pp (88,9 → 73,5). Revisar si hay fatiga
          de equipo o cambio en la composición de citas programadas.
        </Callout>
        <Callout tone="success" title="MAAO: estable y alto">
          CV 3,3% con media 92,4%. Cumple la definición de sector robusto.
        </Callout>
      </div>
    </section>
  );
}
