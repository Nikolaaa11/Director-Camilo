import { data, SECTOR_KEYS } from './data';
import type {
  CVSector,
  NSPEstandarizadoSector,
  ProductividadSector,
  ReactividadSector,
  ReconciliacionSector,
  SectorKey,
} from './types';

// ═══════════════════════════════════════════════════════════════
// MÓDULO DE CÁLCULOS ANALÍTICOS — v3.2
// Correcciones del informe de auditoría (Abril 2026)
// ═══════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────
// Formato
// ─────────────────────────────────────────────────────────────
export const fmt = {
  pct: (v: number, decimals = 1) => `${v.toFixed(decimals)}%`,
  num: (v: number) => v.toLocaleString('es-CL'),
  dec: (v: number, decimals = 2) => v.toFixed(decimals),
};

// ─────────────────────────────────────────────────────────────
// Estadísticas básicas
// ─────────────────────────────────────────────────────────────
export function mean(xs: number[]): number {
  if (!xs.length) return 0;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

export function stddev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  const sq = xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1);
  return Math.sqrt(sq);
}

export function coefVar(xs: number[]): number {
  const m = mean(xs);
  return m === 0 ? 0 : (stddev(xs) / m) * 100;
}

// ─────────────────────────────────────────────────────────────
// I1 — Productividad: citas por hora-odontólogo
// ─────────────────────────────────────────────────────────────
export function calcularProductividad(): ProductividadSector[] {
  const semanas = data.meta.semanasTrimestre;
  const raw = SECTOR_KEYS.map((k) => {
    const citasQ1 =
      data.alacer[k].q1.total - data.alacer[k].q1.ausente; // solo atendidas
    const horasTrimestre = data.sectores[k].horasSemanales * semanas;
    const citasPorHora = citasQ1 / horasTrimestre;
    return { sector: k, citasQ1, horasTrimestre, citasPorHora };
  });

  const ordenado = [...raw].sort((a, b) => b.citasPorHora - a.citasPorHora);
  return raw.map((r) => ({
    ...r,
    ranking: ordenado.findIndex((o) => o.sector === r.sector) + 1,
  }));
}

// ─────────────────────────────────────────────────────────────
// I3 — Ratio reactivo / programado
// ─────────────────────────────────────────────────────────────
export function calcularReactividad(): ReactividadSector[] {
  return SECTOR_KEYS.map((k) => {
    const prest = data.nspPrestacion[k];
    const citasTotal = prest.reduce((s, p) => s + p.total, 0);
    const citasReactivas = prest
      .filter((p) => p.tipo === 'reactivo')
      .reduce((s, p) => s + p.total, 0);
    const pctReactivo = citasTotal === 0 ? 0 : (citasReactivas / citasTotal) * 100;
    const perfil: ReactividadSector['perfil'] =
      pctReactivo > 60 ? 'reactivo' : pctReactivo > 30 ? 'mixto' : 'preventivo';
    return { sector: k, citasReactivas, citasTotal, pctReactivo, perfil };
  });
}

// ─────────────────────────────────────────────────────────────
// I4 — CV mensual de %atendido
// ─────────────────────────────────────────────────────────────
export function calcularCV(): CVSector[] {
  return SECTOR_KEYS.map((k) => {
    const a = data.alacer[k];
    const valores = [a.Enero.pct_p, a.Febrero.pct_p, a.Marzo.pct_p];
    const m = mean(valores);
    const sd = stddev(valores);
    const cv = coefVar(valores);
    const estabilidad: CVSector['estabilidad'] =
      cv > 10 ? 'inestable' : cv > 5 ? 'moderada' : 'estable';
    return {
      sector: k,
      enero: a.Enero.pct_p,
      febrero: a.Febrero.pct_p,
      marzo: a.Marzo.pct_p,
      media: m,
      desviacionEstandar: sd,
      cv,
      estabilidad,
    };
  });
}

// ─────────────────────────────────────────────────────────────
// H1 / I2 — NSP estandarizado (direct standardization por mix global)
// ─────────────────────────────────────────────────────────────
//
// Método: para cada sector, calculamos el NSP que tendría si su
// mix de prestaciones fuera el mix global del CESFAM completo.
//
//   NSP_estandarizado_S = Σ_p [ (n_p_global / N_global) × pct_NSP_p_S ]
//
// Donde p corre por las prestaciones comunes entre el sector y el pool global.
// La "coberturaMixGlobal" reporta qué fracción del pool global cubre el
// sector — MAAO y Extensión cubren <60% porque solo tienen urgencias.
// ─────────────────────────────────────────────────────────────

function construirPoolGlobal(): Map<string, number> {
  // Canonicaliza nombres de prestaciones que son la misma realidad clínica
  // con distinto nombre entre sectores. Necesario para que la
  // estandarización sea correcta.
  const canonicalMap: Record<string, string> = {
    'Programa Cero Odontológico': 'Control 0-9',
    'Ctrl. Odon. 0–9 (P. Cero)': 'Control 0-9',
    'Control Odon. 10–19': 'Control 10-19',
    'Dental Morb. Ley 20584': 'Ley 20584',
    'Urgencia/Morbilidad Dental': 'Urgencia',
    'Consulta Morbilidad': 'Consulta Morbilidad',
    'Morbilidad Telesalud Pres.': 'Telesalud Morbilidad',
    'Gestión Caso Telesalud': 'Telesalud Gestión',
    'GES 60 Años': 'GES 60',
    'Atención Preferente': 'At. Preferente',
    'Más Sonrisas': 'Más Sonrisas',
    'Tto. Integral Hombre': 'Tto. Hombre',
    'Sal. Oral Integral Embaraz.': 'Salud Oral Embarazada',
    'Ingreso Embarazada': 'Ingreso Embarazada',
    'Tto. Dental Embarazada': 'Tto. Embarazada',
    'Consulta Abreviada': 'Consulta Abreviada',
  };

  const pool = new Map<string, number>();
  for (const k of SECTOR_KEYS) {
    for (const p of data.nspPrestacion[k]) {
      const canon = canonicalMap[p.p] ?? p.p;
      pool.set(canon, (pool.get(canon) ?? 0) + p.total);
    }
  }
  return pool;
}

export function calcularNSPEstandarizado(): NSPEstandarizadoSector[] {
  const pool = construirPoolGlobal();
  const totalGlobal = Array.from(pool.values()).reduce((a, b) => a + b, 0);

  const canonicalMap: Record<string, string> = {
    'Programa Cero Odontológico': 'Control 0-9',
    'Ctrl. Odon. 0–9 (P. Cero)': 'Control 0-9',
    'Control Odon. 10–19': 'Control 10-19',
    'Dental Morb. Ley 20584': 'Ley 20584',
    'Urgencia/Morbilidad Dental': 'Urgencia',
    'Consulta Morbilidad': 'Consulta Morbilidad',
    'Morbilidad Telesalud Pres.': 'Telesalud Morbilidad',
    'Gestión Caso Telesalud': 'Telesalud Gestión',
    'GES 60 Años': 'GES 60',
    'Atención Preferente': 'At. Preferente',
    'Más Sonrisas': 'Más Sonrisas',
    'Tto. Integral Hombre': 'Tto. Hombre',
    'Sal. Oral Integral Embaraz.': 'Salud Oral Embarazada',
    'Ingreso Embarazada': 'Ingreso Embarazada',
    'Tto. Dental Embarazada': 'Tto. Embarazada',
    'Consulta Abreviada': 'Consulta Abreviada',
  };

  const raw = SECTOR_KEYS.map((k) => {
    // NSP observado del sector en SIDRA = total NSP / total citas
    const prest = data.nspPrestacion[k];
    const sectorCitas = prest.reduce((s, p) => s + p.total, 0);
    const sectorNSP = prest.reduce((s, p) => s + p.nsp, 0);
    const nspObservado = sectorCitas === 0 ? 0 : (sectorNSP / sectorCitas) * 100;

    // Mapa de pct_NSP por prestación canónica del sector
    const pctPorPrestacion = new Map<string, number>();
    for (const p of prest) {
      const canon = canonicalMap[p.p] ?? p.p;
      pctPorPrestacion.set(canon, p.pct);
    }

    // Estandarización directa: pondero el %NSP del sector por el peso
    // global de cada prestación. Solo para prestaciones que el sector atiende.
    let numerador = 0;
    let denominadorCobertura = 0;
    for (const [canon, nGlobal] of pool.entries()) {
      if (pctPorPrestacion.has(canon)) {
        numerador += (nGlobal / totalGlobal) * pctPorPrestacion.get(canon)!;
        denominadorCobertura += nGlobal / totalGlobal;
      }
    }
    // Renormalizamos por la cobertura para no castigar a sectores que
    // no atienden todo el mix (si atiende 50% del pool, renormalizamos)
    const nspEstandarizado = denominadorCobertura === 0 ? 0 : numerador / denominadorCobertura;
    const coberturaMixGlobal = denominadorCobertura * 100;

    return {
      sector: k,
      nspObservado,
      nspEstandarizado,
      delta: nspEstandarizado - nspObservado,
      coberturaMixGlobal,
    };
  });

  // Rankings (menor NSP = mejor)
  const rkObs = [...raw].sort((a, b) => a.nspObservado - b.nspObservado);
  const rkStd = [...raw].sort((a, b) => a.nspEstandarizado - b.nspEstandarizado);

  return raw.map((r) => {
    const rankingObservado = rkObs.findIndex((x) => x.sector === r.sector) + 1;
    const rankingEstandarizado = rkStd.findIndex((x) => x.sector === r.sector) + 1;
    return {
      ...r,
      rankingObservado,
      rankingEstandarizado,
      cambioDeRanking: rankingObservado - rankingEstandarizado, // >0 mejoró, <0 empeoró
    };
  });
}

// ─────────────────────────────────────────────────────────────
// H3 — Reconciliación SIDRA total vs SIDRA por prestación
// ─────────────────────────────────────────────────────────────
export function calcularReconciliacion(): ReconciliacionSector[] {
  return SECTOR_KEYS.map((k) => {
    const sidra = data.nspSidra[k];
    const prest = data.nspPrestacion[k];
    const sidraPrestNSP = prest.reduce((s, p) => s + p.nsp, 0);
    const sidraPrestCitas = prest.reduce((s, p) => s + p.total, 0);
    const diffNSP = sidraPrestNSP - sidra.total;
    const diffCitas = sidraPrestCitas - sidra.citas;
    const pctPerdido =
      sidra.citas === 0 ? 0 : Math.abs(diffCitas / sidra.citas) * 100;
    return {
      sector: k,
      sidraTotalNSP: sidra.total,
      sidraPrestNSP,
      diffNSP,
      sidraTotalCitas: sidra.citas,
      sidraPrestCitas,
      diffCitas,
      pctPerdido,
    };
  });
}

// ─────────────────────────────────────────────────────────────
// Resumen ejecutivo — ponderado (corrige Bug A1)
// ─────────────────────────────────────────────────────────────
export function resumenPonderado(establecimiento?: 'CESFAM VCW' | 'CECOSF Libertadores') {
  const sectores = SECTOR_KEYS.filter(
    (k) => !establecimiento || data.sectores[k].establecimiento === establecimiento,
  );
  let totalCitas = 0;
  let totalAtendidas = 0;
  let totalAusentes = 0;
  for (const k of sectores) {
    const q = data.alacer[k].q1;
    totalCitas += q.total;
    totalAusentes += q.ausente;
    totalAtendidas += q.total - q.ausente;
  }
  return {
    totalCitas,
    totalAtendidas,
    totalAusentes,
    pctAtendidoPonderado: totalCitas === 0 ? 0 : (totalAtendidas / totalCitas) * 100,
    pctNSPPonderado: totalCitas === 0 ? 0 : (totalAusentes / totalCitas) * 100,
  };
}

// ─────────────────────────────────────────────────────────────
// Tendencia intra-trimestre (I5)
// ─────────────────────────────────────────────────────────────
export function calcularTendencia(sector: SectorKey): 'ascendente' | 'descendente' | 'estable' {
  const a = data.alacer[sector];
  const xs = [a.Enero.pct_p, a.Febrero.pct_p, a.Marzo.pct_p];
  const delta = xs[2] - xs[0];
  if (Math.abs(delta) < 3) return 'estable';
  return delta > 0 ? 'ascendente' : 'descendente';
}

// ─────────────────────────────────────────────────────────────
// Score global por sector (combinado para ranking visual)
// ─────────────────────────────────────────────────────────────
export function scoreSector(sector: SectorKey) {
  const pa = data.alacer[sector].q1.pct_p;
  const cv = calcularCV().find((c) => c.sector === sector)!.cv;
  const prod = calcularProductividad().find((p) => p.sector === sector)!.citasPorHora;
  // Score 0-100: 50% atencion + 20% estabilidad (invertido cv) + 30% productividad
  const atencionScore = Math.min(100, pa);
  const estabilidadScore = Math.max(0, 100 - cv * 4);
  const prodScore = Math.min(100, prod * 70);
  return Math.round(atencionScore * 0.5 + estabilidadScore * 0.2 + prodScore * 0.3);
}
