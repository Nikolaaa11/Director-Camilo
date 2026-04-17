'use client';

import { Card, KPICard, Pill, SectionHeader, Callout } from '@/components/ui/Primitives';
import { data, SECTOR_KEYS } from '@/lib/data';
import { calcularNSPEstandarizado, fmt } from '@/lib/calculations';
import { ArrowDown, ArrowUp, Minus, Scale } from 'lucide-react';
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

export function EstandarizadoTab() {
  const std = calcularNSPEstandarizado();

  const chartData = std.map((s) => ({
    sector: data.sectores[s.sector].nombre,
    Observado: +s.nspObservado.toFixed(1),
    Estandarizado: +s.nspEstandarizado.toFixed(1),
    color: data.sectores[s.sector].color,
    cobertura: s.coberturaMixGlobal,
  }));

  const cambiosDestacados = std
    .filter((s) => Math.abs(s.cambioDeRanking) >= 1 && s.coberturaMixGlobal > 60)
    .sort((a, b) => Math.abs(b.cambioDeRanking) - Math.abs(a.cambioDeRanking));

  return (
    <section id="panel-estandarizado" role="tabpanel" className="animate-fade-in">
      <SectionHeader
        icon={<Scale className="w-4 h-4" />}
        title="NSP Estandarizado por Mix de Prestaciones"
        subtitle="Corrige la paradoja de Simpson (H1) usando estandarización directa epidemiológica"
      />

      <Callout tone="info" title="Qué estás viendo">
        El <strong>NSP observado</strong> refleja lo que cada sector produjo con su mix real de
        prestaciones. El <strong>NSP estandarizado</strong> calcula cuál sería el NSP de ese sector
        si atendiera el mix global del CESFAM — pone a todos en igualdad de condiciones. La{' '}
        <strong>cobertura</strong> indica qué fracción del mix global atiende el sector: cuando es
        baja (MAAO, Extensión), la comparación no es confiable.
      </Callout>

      {/* Main chart */}
      <Card padding="lg" className="mt-6 mb-6">
        <div className="h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="0" vertical={false} />
              <XAxis dataKey="sector" tick={{ fontSize: 12, fill: '#424245' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                label={{ value: '% NSP', angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: '#86868b' } }}
              />
              <Tooltip
                formatter={(v: number) => `${v}%`}
                cursor={{ fill: '#fafafa' }}
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="Observado" fill="#86868b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Estandarizado" fill="#0071e3" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Ranking changes */}
      <SectionHeader title="Cambios de ranking al estandarizar" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {std.map((s) => {
          const sec = data.sectores[s.sector];
          const cambio = s.cambioDeRanking;
          const Icon = cambio > 0 ? ArrowUp : cambio < 0 ? ArrowDown : Minus;
          const tone: 'success' | 'danger' | 'neutral' =
            cambio > 0 ? 'success' : cambio < 0 ? 'danger' : 'neutral';
          const toneClass = {
            success: 'bg-success-soft text-success',
            danger: 'bg-danger-soft text-danger',
            neutral: 'bg-canvas text-ink-muted border border-border',
          }[tone];

          return (
            <Card key={s.sector} padding="md">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: sec.color }} />
                    <div className="font-semibold text-ink">{sec.nombre}</div>
                  </div>
                  <div className="text-2xs text-ink-subtle mt-0.5 uppercase tracking-[0.06em]">
                    {sec.establecimiento}
                  </div>
                </div>
                <div
                  className={`${toneClass} pill`}
                >
                  <Icon className="w-3 h-3" />
                  {cambio === 0 ? 'Sin cambio' : `${cambio > 0 ? '+' : ''}${cambio} pos.`}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-2xs uppercase tracking-[0.06em] text-ink-subtle mb-1">
                    Observado
                  </div>
                  <div className="text-lg font-semibold tabular text-ink">
                    {fmt.pct(s.nspObservado)}
                  </div>
                  <div className="text-xs text-ink-muted">Rank #{s.rankingObservado}</div>
                </div>
                <div>
                  <div className="text-2xs uppercase tracking-[0.06em] text-ink-subtle mb-1">
                    Estandarizado
                  </div>
                  <div className="text-lg font-semibold tabular text-ink">
                    {fmt.pct(s.nspEstandarizado)}
                  </div>
                  <div className="text-xs text-ink-muted">Rank #{s.rankingEstandarizado}</div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-border-soft">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-muted">Cobertura del mix global</span>
                  <span className="tabular font-medium text-ink">
                    {fmt.pct(s.coberturaMixGlobal, 0)}
                  </span>
                </div>
                {s.coberturaMixGlobal < 60 && (
                  <div className="mt-2 text-2xs text-warning leading-snug">
                    Cobertura baja — comparación con otros sectores no concluyente.
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Interpretation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cambiosDestacados.slice(0, 2).map((s) => {
          const sec = data.sectores[s.sector];
          return (
            <Callout
              key={s.sector}
              tone={s.cambioDeRanking > 0 ? 'success' : 'warning'}
              title={`${sec.nombre}: ${s.cambioDeRanking > 0 ? 'mejora' : 'cae'} al estandarizar`}
            >
              NSP observado {fmt.pct(s.nspObservado)} → estandarizado {fmt.pct(s.nspEstandarizado)}.{' '}
              {s.cambioDeRanking > 0
                ? 'Su desempeño real es mejor de lo que sugiere el NSP crudo — su mix incluye prestaciones de mayor NSP intrínseco.'
                : 'Su buen NSP crudo se explica por un mix favorable (prestaciones de bajo NSP natural), no por gestión superior.'}
            </Callout>
          );
        })}
      </div>
    </section>
  );
}
