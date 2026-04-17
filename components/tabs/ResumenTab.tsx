'use client';

import { Card, KPICard, Pill, SectionHeader, Callout } from '@/components/ui/Primitives';
import { data, SECTOR_KEYS } from '@/lib/data';
import {
  calcularProductividad,
  calcularCV,
  fmt,
  resumenPonderado,
  scoreSector,
} from '@/lib/calculations';
import { AlertTriangle, Users, Activity, Sparkles } from 'lucide-react';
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

export function ResumenTab() {
  const cesfam = resumenPonderado('CESFAM VCW');
  const cecosf = resumenPonderado('CECOSF Libertadores');
  const productividad = calcularProductividad();
  const cv = calcularCV();

  const scores = SECTOR_KEYS.map((k) => ({
    sector: k,
    nombre: data.sectores[k].nombre,
    color: data.sectores[k].color,
    score: scoreSector(k),
    atencion: data.alacer[k].q1.pct_p,
  })).sort((a, b) => b.score - a.score);

  const peorCV = cv.reduce((a, b) => (a.cv > b.cv ? a : b));
  const mejorProd = productividad[0];

  return (
    <section id="panel-resumen" role="tabpanel" aria-labelledby="tab-resumen" className="animate-fade-in">
      {/* Hero stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
        <KPICard
          label="CESFAM · Atención efectiva"
          value={fmt.pct(cesfam.pctAtendidoPonderado)}
          sub={`${fmt.num(cesfam.totalAtendidas)} de ${fmt.num(cesfam.totalCitas)} citas · ponderado`}
          accent="info"
        />
        <KPICard
          label="CECOSF · Atención efectiva"
          value={fmt.pct(cecosf.pctAtendidoPonderado)}
          sub={`${fmt.num(cecosf.totalAtendidas)} de ${fmt.num(cecosf.totalCitas)} citas · ponderado`}
          accent="info"
        />
        <KPICard
          label="Mayor productividad"
          value={`${fmt.dec(mejorProd.citasPorHora)} c/h`}
          sub={`${data.sectores[mejorProd.sector].nombre} · ${fmt.num(mejorProd.citasQ1)} citas`}
          accent="success"
        />
        <KPICard
          label="Sector más inestable"
          value={`CV ${fmt.pct(peorCV.cv)}`}
          sub={`${data.sectores[peorCV.sector].nombre} · variabilidad mensual`}
          accent="warning"
        />
      </div>

      {/* Ranking + distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-10">
        <div className="lg:col-span-2">
          <Card padding="lg">
            <SectionHeader
              icon={<Activity className="w-4 h-4" />}
              title="Desempeño compuesto por sector"
              subtitle="Score 0–100: 50% atención · 20% estabilidad · 30% productividad"
            />
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scores} layout="vertical" margin={{ left: 0, right: 30, top: 5, bottom: 5 }}>
                  <CartesianGrid horizontal={false} strokeDasharray="0" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <YAxis
                    dataKey="nombre"
                    type="category"
                    width={110}
                    tick={{ fontSize: 12, fill: '#424245' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(v: number) => [`${v}/100`, 'Score']}
                    cursor={{ fill: '#fafafa' }}
                  />
                  <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                    {scores.map((s) => (
                      <Cell key={s.sector} fill={s.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
        <div>
          <Card padding="lg" className="h-full">
            <SectionHeader
              icon={<Users className="w-4 h-4" />}
              title="Volumen Q1"
              subtitle="Citas totales por sector"
            />
            <div className="space-y-3">
              {SECTOR_KEYS.map((k) => {
                const s = data.sectores[k];
                const q = data.alacer[k].q1;
                const maxTotal = Math.max(...SECTOR_KEYS.map((x) => data.alacer[x].q1.total));
                const pct = (q.total / maxTotal) * 100;
                return (
                  <div key={k}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-medium text-ink">{s.nombre}</span>
                      <span className="tabular text-ink-muted">
                        {fmt.num(q.total)} · {fmt.pct(q.pct_p, 0)}
                      </span>
                    </div>
                    <div className="h-1.5 bg-canvas rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: s.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Alertas auditoría */}
      <SectionHeader
        icon={<AlertTriangle className="w-4 h-4" />}
        title="Hallazgos de la auditoría v2.0"
        subtitle="7 correcciones analíticas integradas en este dashboard"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Callout tone="warning" title="H1 · Paradoja de Simpson detectada">
          El ranking de sectores cambia al estandarizar por mix de prestaciones. MAAO deja de ser el
          referente defendible — ver tab <strong>Análisis Estandarizado</strong>.
        </Callout>
        <Callout tone="warning" title="H2 · Denominadores no comparables">
          ALACER y SIDRA miden cosas distintas. %NSP Azul = 15,1% ALACER vs 11,8% SIDRA. Ambos válidos
          para preguntas distintas. Ver tab <strong>Reconciliación</strong>.
        </Callout>
        <Callout tone="danger" title="H3 · Pérdida de 104 citas en Azul">
          SIDRA total reporta 966 citas; suma por prestación reporta 862. <strong>10,8% del
          universo</strong> no aparece al desagregar por prestación.
        </Callout>
        <Callout tone="info" title="H4 · Discrepancia horaria Verde">
          Sector Verde: total=89, suma(día)=89, suma(hora)=88. Falta <strong>1 NSP sin etiqueta
          horaria</strong> en origen SIDRA.
        </Callout>
        <Callout tone="success" title="I1 · Productividad ahora visible">
          Gap del 70% entre Rojo 1 (1,16 c/h) y Verde (0,69 c/h). Indicador ausente en v2.
        </Callout>
        <Callout tone="success" title="I4 · Detector de inestabilidad">
          Verde tiene CV 12,4% — tres veces el promedio. Señal de rotación o cambio de dotación.
        </Callout>
      </div>

      {/* Note about interpretation */}
      <Card padding="lg" className="bg-canvas">
        <div className="flex gap-3">
          <Sparkles className="w-5 h-5 text-ink-muted flex-shrink-0 mt-0.5" />
          <div className="text-sm text-ink-secondary leading-relaxed">
            <strong className="text-ink">Lectura clave v3.2:</strong> los números del resumen son
            promedios <em>ponderados por volumen</em>, no promedios simples. El v2 usaba promedio
            simple ({fmt.pct(82.83)}), que introducía un sesgo sistemático de hasta{' '}
            <span className="tabular">±1 pp</span> según el tamaño relativo de los sectores. Este
            cambio corrige el <em>Bug A1</em> del informe de auditoría.
          </div>
        </div>
      </Card>
    </section>
  );
}
