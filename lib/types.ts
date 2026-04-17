// ═══════════════════════════════════════════════════════════════
// Tipos del dominio — Odontología APS
// ═══════════════════════════════════════════════════════════════

export type SectorKey =
  | 'Verde'
  | 'Azul'
  | 'Extension'
  | 'Rojo1'
  | 'Rojo2'
  | 'MAAO';

export type Establecimiento = 'CESFAM VCW' | 'CECOSF Libertadores';

export interface Sector {
  key: SectorKey;
  nombre: string;
  establecimiento: Establecimiento;
  color: string;
  horasSemanales: number;
}

export interface MesALACER {
  pct_p: number;
  pct_a: number;
  total: number;
}

export interface TrimestreALACER extends MesALACER {
  ausente: number;
}

export interface ALACER {
  Enero: MesALACER;
  Febrero: MesALACER;
  Marzo: MesALACER;
  q1: TrimestreALACER;
}

export interface Prestacion {
  p: string;
  total: number;
  nsp: number;
  pct: number;
  /** Categoría: reactivo (urgencia/morbilidad) o programado (control/preventivo) */
  tipo?: 'reactivo' | 'programado' | 'telesalud';
}

export interface NSPSidraSector {
  dia: number[]; // [Lun, Mar, Mie, Jue, Vie, Sab]
  hora: number[]; // 12 franjas
  total: number;
  citas: number;
  /** H4: true si suma(hora) ≠ total declarado */
  horaDiscrepancia?: number;
}

export interface MetaSanitaria {
  cesfam: number;
  cecosf: number;
  ritmoEsperadoQ1: number;
}

export interface Telesalud {
  contraste: {
    labels: string[];
    atendido: number[];
    colors: string[];
  };
  mensual: Record<'Verde' | 'Azul' | 'Extension', number[]>;
}

export interface DataRoot {
  meta: {
    periodo: string;
    meses: ['Enero', 'Febrero', 'Marzo'];
    establecimientos: Establecimiento[];
    fuente_primaria: string;
    semanasTrimestre: number;
  };
  sectores: Record<SectorKey, Sector>;
  alacer: Record<SectorKey, ALACER>;
  nspPrestacion: Record<SectorKey, Prestacion[]>;
  nspSidra: Record<SectorKey, NSPSidraSector>;
  alertasPrestacion: Record<SectorKey, string>;
  metas2026: {
    IAAPS_16: MetaSanitaria;
    Meta_3A: MetaSanitaria;
    Meta_3B: MetaSanitaria;
  };
  telesalud: Telesalud;
}

// ═══ Resultados de cálculos analíticos ═══

export interface ProductividadSector {
  sector: SectorKey;
  citasQ1: number;
  horasTrimestre: number;
  citasPorHora: number;
  ranking: number;
}

export interface NSPEstandarizadoSector {
  sector: SectorKey;
  nspObservado: number;
  nspEstandarizado: number;
  delta: number;
  coberturaMixGlobal: number;
  rankingObservado: number;
  rankingEstandarizado: number;
  cambioDeRanking: number;
}

export interface CVSector {
  sector: SectorKey;
  enero: number;
  febrero: number;
  marzo: number;
  media: number;
  desviacionEstandar: number;
  cv: number;
  estabilidad: 'estable' | 'moderada' | 'inestable';
}

export interface ReactividadSector {
  sector: SectorKey;
  citasReactivas: number;
  citasTotal: number;
  pctReactivo: number;
  perfil: 'preventivo' | 'mixto' | 'reactivo';
}

export interface ReconciliacionSector {
  sector: SectorKey;
  sidraTotalNSP: number;
  sidraPrestNSP: number;
  diffNSP: number;
  sidraTotalCitas: number;
  sidraPrestCitas: number;
  diffCitas: number;
  pctPerdido: number;
}
