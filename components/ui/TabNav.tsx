'use client';

import {
  BarChart3,
  Scale,
  Gauge,
  TrendingUp,
  Calendar,
  Target,
  GitCompare,
  type LucideIcon,
} from 'lucide-react';

export type TabId =
  | 'resumen'
  | 'estandarizado'
  | 'productividad'
  | 'variabilidad'
  | 'nsp-detalle'
  | 'metas'
  | 'reconciliacion';

export const TABS: Array<{ id: TabId; label: string; icon: LucideIcon }> = [
  { id: 'resumen', label: 'Resumen', icon: BarChart3 },
  { id: 'estandarizado', label: 'Análisis Estandarizado', icon: Scale },
  { id: 'productividad', label: 'Productividad', icon: Gauge },
  { id: 'variabilidad', label: 'Variabilidad', icon: TrendingUp },
  { id: 'nsp-detalle', label: 'NSP Detalle', icon: Calendar },
  { id: 'metas', label: 'Metas 2026', icon: Target },
  { id: 'reconciliacion', label: 'Reconciliación', icon: GitCompare },
];

export function TabNav({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (id: TabId) => void;
}) {
  return (
    <nav
      className="sticky top-[73px] z-30 bg-canvas/80 glass border-b border-border"
      role="tablist"
      aria-label="Secciones del dashboard"
    >
      <div className="max-w-[1400px] mx-auto px-5 flex items-center gap-1 overflow-x-auto">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = active === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${t.id}`}
              id={`tab-${t.id}`}
              onClick={() => onChange(t.id)}
              className="tab-btn flex items-center gap-2"
            >
              <Icon className="w-4 h-4" strokeWidth={2} />
              {t.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
