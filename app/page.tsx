'use client';

import { useState } from 'react';
import { Header } from '@/components/ui/Header';
import { TabNav, type TabId } from '@/components/ui/TabNav';
import { ResumenTab } from '@/components/tabs/ResumenTab';
import { EstandarizadoTab } from '@/components/tabs/EstandarizadoTab';
import { ProductividadTab } from '@/components/tabs/ProductividadTab';
import { VariabilidadTab } from '@/components/tabs/VariabilidadTab';
import { NSPDetalleTab } from '@/components/tabs/NSPDetalleTab';
import { MetasTab } from '@/components/tabs/MetasTab';
import { ReconciliacionTab } from '@/components/tabs/ReconciliacionTab';

export default function Page() {
  const [tab, setTab] = useState<TabId>('resumen');

  return (
    <main>
      <Header />
      <TabNav active={tab} onChange={setTab} />
      <div className="max-w-[1400px] mx-auto px-8 py-10">
        {tab === 'resumen' && <ResumenTab />}
        {tab === 'estandarizado' && <EstandarizadoTab />}
        {tab === 'productividad' && <ProductividadTab />}
        {tab === 'variabilidad' && <VariabilidadTab />}
        {tab === 'nsp-detalle' && <NSPDetalleTab />}
        {tab === 'metas' && <MetasTab />}
        {tab === 'reconciliacion' && <ReconciliacionTab />}
      </div>
      <footer className="max-w-[1400px] mx-auto px-8 pb-10">
        <div className="pt-8 border-t border-border text-xs text-ink-muted flex items-center justify-between flex-wrap gap-2">
          <div>
            OdontoAPS Dashboard · v3.2 · Q1 2026 · Datos SIDRA + REM (ALACER)
          </div>
          <div className="text-ink-subtle">
            Auditoría aritmética y analítica integrada · 7 hallazgos corregidos
          </div>
        </div>
      </footer>
    </main>
  );
}
