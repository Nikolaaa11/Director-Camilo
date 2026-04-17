'use client';

import { Card, Callout, Pill, SectionHeader } from '@/components/ui/Primitives';
import { data, SECTOR_KEYS } from '@/lib/data';
import { calcularReconciliacion, fmt } from '@/lib/calculations';
import { GitCompare, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export function ReconciliacionTab() {
  const recon = calcularReconciliacion();

  // H2: ALACER (%NSP trimestral) vs SIDRA (%NSP calculado de citas)
  const alacerVsSidra = SECTOR_KEYS.map((k) => {
    const alacer = data.alacer[k].q1;
    const sidra = data.nspSidra[k];
    const pctSidra = (sidra.total / sidra.citas) * 100;
    return {
      sector: data.sectores[k].nombre,
      'ALACER (%NSP)': +alacer.pct_a.toFixed(1),
      'SIDRA (%NSP)': +pctSidra.toFixed(1),
      delta: +(alacer.pct_a - pctSidra).toFixed(1),
    };
  });

  // H3: SIDRA total vs suma por prestación
  const h3Chart = recon.map((r) => ({
    sector: data.sectores[r.sector].nombre,
    'SIDRA total': r.sidraTotalCitas,
    'SIDRA por prestación': r.sidraPrestCitas,
    diff: r.diffCitas,
    pctPerdido: r.pctPerdido,
  }));

  const totalCitasPerdidas = recon.reduce((s, r) => s + Math.abs(r.diffCitas), 0);
  const totalNSPPerdidos = recon.reduce((s, r) => s + Math.abs(r.diffNSP), 0);

  return (
    <section id="panel-reconciliacion" role="tabpanel" className="animate-fade-in">
      <SectionHeader
        icon={<GitCompare className="w-4 h-4" />}
        title="Reconciliación de Datos"
        subtitle="H2 (ALACER vs SIDRA) + H3 (SIDRA total vs suma por prestación)"
      />

      <Callout tone="info" title="Por qué los números no cuadran (y eso está bien)">
        <p className="mb-2">
          <strong>ALACER</strong> es registro de <em>producción</em> (REM). <strong>SIDRA</strong>{' '}
          es registro de <em>agendamiento</em>. No miden lo mismo por diseño:
        </p>
        <ul className="list-disc ml-5 space-y-1">
          <li>
            <strong>%NSP ALACER</strong> responde: ¿qué proporción de lo informado al DEIS fue
            ausentismo?
          </li>
          <li>
            <strong>%NSP SIDRA</strong> responde: ¿qué proporción de la capacidad agendada se
            desaprovechó?
          </li>
        </ul>
        <p className="mt-2">
          La decisión analítica correcta depende de la pregunta. Mezclarlos sin distinción visual
          (como hacía v2) es fuente de confusión.
        </p>
      </Callout>

      {/* H2 */}
      <Card padding="lg" className="mt-6 mb-6">
        <SectionHeader title="H2 · %NSP ALACER vs %NSP SIDRA por sector" />
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={alacerVsSidra} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="0" vertical={false} />
              <XAxis dataKey="sector" tick={{ fontSize: 12, fill: '#424245' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip formatter={(v: number) => `${v.toFixed(1)}%`} cursor={{ fill: '#fafafa' }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="ALACER (%NSP)" fill="#0071e3" radius={[6, 6, 0, 0]} />
              <Bar dataKey="SIDRA (%NSP)" fill="#5e55c6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="overflow-x-auto mb-10">
        <Card padding="none">
          <div className="p-5">
            <table className="table-min">
              <thead>
                <tr>
                  <th>Sector</th>
                  <th className="text-right">%NSP ALACER</th>
                  <th className="text-right">%NSP SIDRA</th>
                  <th className="text-right">Δ (pp)</th>
                  <th>Qué decisión cambia</th>
                </tr>
              </thead>
              <tbody>
                {alacerVsSidra.map((r) => {
                  const mag = Math.abs(r.delta);
                  const tone = mag > 3 ? 'warning' : 'neutral';
                  return (
                    <tr key={r.sector}>
                      <td className="font-medium">{r.sector}</td>
                      <td className="text-right">{r['ALACER (%NSP)']}%</td>
                      <td className="text-right">{r['SIDRA (%NSP)']}%</td>
                      <td className="text-right font-semibold">
                        {r.delta > 0 ? '+' : ''}
                        {r.delta}
                      </td>
                      <td className="text-xs text-ink-muted">
                        {mag > 3 ? (
                          <Pill tone={tone as 'warning'}>
                            Usar indicador específico según la pregunta
                          </Pill>
                        ) : (
                          <span className="text-ink-subtle">Ambos consistentes (Δ &lt; 3pp)</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* H3 */}
      <SectionHeader
        title="H3 · SIDRA total vs suma por prestación"
        subtitle="Citas que se pierden al desagregar por prestación"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card padding="lg">
          <div className="kpi-label mb-2">Citas ausentes al desagregar</div>
          <div className="kpi-value text-danger">{fmt.num(totalCitasPerdidas)}</div>
          <div className="kpi-sub mt-1.5">Sumadas entre los 6 sectores</div>
        </Card>
        <Card padding="lg">
          <div className="kpi-label mb-2">NSP ausentes al desagregar</div>
          <div className="kpi-value text-danger">{fmt.num(totalNSPPerdidos)}</div>
          <div className="kpi-sub mt-1.5">Sumadas entre los 6 sectores</div>
        </Card>
      </div>

      <Card padding="lg" className="mb-6">
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={h3Chart} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="0" vertical={false} />
              <XAxis dataKey="sector" tick={{ fontSize: 12, fill: '#424245' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#fafafa' }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="SIDRA total" fill="#86868b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="SIDRA por prestación" fill="#0071e3" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="overflow-x-auto mb-6">
        <Card padding="none">
          <div className="p-5">
            <table className="table-min">
              <thead>
                <tr>
                  <th>Sector</th>
                  <th className="text-right">SIDRA total</th>
                  <th className="text-right">Suma prestaciones</th>
                  <th className="text-right">Δ citas</th>
                  <th className="text-right">% perdido</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {recon.map((r) => {
                  const sec = data.sectores[r.sector];
                  const ok = r.pctPerdido < 1;
                  return (
                    <tr key={r.sector}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ background: sec.color }} />
                          <span className="font-medium">{sec.nombre}</span>
                        </div>
                      </td>
                      <td className="text-right">{fmt.num(r.sidraTotalCitas)}</td>
                      <td className="text-right">{fmt.num(r.sidraPrestCitas)}</td>
                      <td className="text-right font-semibold">
                        {r.diffCitas > 0 ? '+' : ''}
                        {r.diffCitas}
                      </td>
                      <td className="text-right">{fmt.pct(r.pctPerdido)}</td>
                      <td>
                        {ok ? (
                          <Pill tone="success">
                            <CheckCircle2 className="w-3 h-3" />
                            OK
                          </Pill>
                        ) : r.pctPerdido > 10 ? (
                          <Pill tone="danger">
                            <AlertTriangle className="w-3 h-3" />
                            Crítico
                          </Pill>
                        ) : (
                          <Pill tone="warning">
                            <AlertTriangle className="w-3 h-3" />
                            Revisar
                          </Pill>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Callout tone="danger" title="Azul pierde 10,8% al desagregar">
          104 citas de diferencia entre SIDRA total (966) y suma por prestación (862). Es el gap más
          grande del dashboard. Causa probable: prestaciones con pocos casos fueron consolidadas u
          omitidas en el extracto detalle. Verificar con el archivo SIDRA original.
        </Callout>
        <Callout tone="success" title="MAAO y Extensión: reconciliación perfecta">
          Diff = 0 citas, 0 NSP. El extracto por prestación cubre el 100% del universo declarado en
          SIDRA total. Estos sectores son la referencia de integridad de datos.
        </Callout>
      </div>
    </section>
  );
}
