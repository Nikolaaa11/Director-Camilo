'use client';

import { Activity, Calendar, Building2 } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-40 glass border-b border-border">
      <div className="max-w-[1400px] mx-auto px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-ink flex items-center justify-center text-surface">
            <Activity className="w-5 h-5" strokeWidth={2.25} />
          </div>
          <div>
            <div className="text-[15px] font-semibold tracking-tighter2 text-ink">
              OdontoAPS <span className="text-ink-subtle font-normal">· Dashboard Analítico</span>
            </div>
            <div className="text-2xs uppercase tracking-[0.08em] text-ink-subtle mt-0.5">
              Versión 3.2 · Auditada
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="pill bg-canvas border border-border text-ink-secondary">
            <Calendar className="w-3 h-3" />
            Q1 2026
          </span>
          <span className="pill bg-info-soft text-info">
            <Building2 className="w-3 h-3" />
            CESFAM VCW
          </span>
          <span className="pill bg-canvas border border-border text-ink-secondary">
            <Building2 className="w-3 h-3" />
            CECOSF Libertadores
          </span>
        </div>
      </div>
    </header>
  );
}
