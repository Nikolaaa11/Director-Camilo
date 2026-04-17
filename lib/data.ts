import type { DataRoot, SectorKey } from './types';

/**
 * DATA — Odontología APS · Q1 2026
 * Fuente primaria: SIDRA + REM (ALACER)
 *
 * Hallazgo H4 corregido: Sector Verde declara total=89 pero suma(hora)=88.
 * Se deja campo `horaDiscrepancia` para mostrarlo explícito en la UI
 * en lugar de ocultarlo.
 */

// Heurística de clasificación por nombre de prestación
const TIPO_REACTIVO = [
  'Urgencia',
  'Morbilidad',
  'Consulta Morbilidad',
  'Consulta Abreviada',
];

function clasificar(p: string): 'reactivo' | 'programado' | 'telesalud' {
  if (p.toLowerCase().includes('telesalud')) return 'telesalud';
  if (TIPO_REACTIVO.some((t) => p.includes(t))) return 'reactivo';
  return 'programado';
}

const rawNspPrestacion: Record<SectorKey, Array<Omit<import('./types').Prestacion, 'tipo'>>> = {
  Verde: [
    { p: 'Ctrl. Odon. 0–9 (P. Cero)', total: 131, nsp: 39, pct: 29.8 },
    { p: 'Morbilidad Telesalud Pres.', total: 39, nsp: 12, pct: 30.8 },
    { p: 'Dental Morb. Ley 20584', total: 54, nsp: 11, pct: 20.4 },
    { p: 'Control Odon. 10–19', total: 35, nsp: 6, pct: 17.1 },
    { p: 'Tto. Dental Embarazada', total: 22, nsp: 4, pct: 18.2 },
    { p: 'Consulta Morbilidad', total: 29, nsp: 4, pct: 13.8 },
    { p: 'Urgencia/Morbilidad Dental', total: 143, nsp: 11, pct: 7.7 },
  ],
  Azul: [
    { p: 'Ctrl. Odon. 0–9 (P. Cero)', total: 130, nsp: 32, pct: 24.6 },
    { p: 'Control Odon. 10–19', total: 68, nsp: 17, pct: 25.0 },
    { p: 'Dental Morb. Ley 20584', total: 74, nsp: 17, pct: 23.0 },
    { p: 'Morbilidad Telesalud Pres.', total: 60, nsp: 11, pct: 18.3 },
    { p: 'Ingreso Embarazada', total: 14, nsp: 3, pct: 21.4 },
    { p: 'Urgencia/Morbilidad Dental', total: 200, nsp: 17, pct: 8.5 },
    { p: 'Gestión Caso Telesalud', total: 316, nsp: 9, pct: 2.8 },
  ],
  Extension: [
    { p: 'Morbilidad Telesalud Pres.', total: 110, nsp: 25, pct: 22.7 },
    { p: 'Consulta Morbilidad', total: 42, nsp: 8, pct: 19.0 },
    { p: 'Urgencia/Morbilidad Dental', total: 236, nsp: 35, pct: 14.8 },
  ],
  Rojo1: [
    { p: 'Programa Cero Odontológico', total: 296, nsp: 84, pct: 28.4 },
    { p: 'Más Sonrisas', total: 18, nsp: 5, pct: 27.8 },
    { p: 'Tto. Integral Hombre', total: 8, nsp: 2, pct: 25.0 },
    { p: 'Sal. Oral Integral Embaraz.', total: 38, nsp: 8, pct: 21.1 },
    { p: 'Atención Preferente', total: 31, nsp: 6, pct: 19.4 },
    { p: 'GES 60 Años', total: 12, nsp: 2, pct: 16.7 },
    { p: 'Dental Morb. Ley 20584', total: 209, nsp: 25, pct: 12.0 },
    { p: 'Urgencia/Morbilidad Dental', total: 85, nsp: 6, pct: 7.1 },
  ],
  Rojo2: [
    { p: 'Programa Cero Odontológico', total: 310, nsp: 76, pct: 24.5 },
    { p: 'GES 60 Años', total: 23, nsp: 2, pct: 8.7 },
    { p: 'Atención Preferente', total: 14, nsp: 1, pct: 7.1 },
    { p: 'Urgencia/Morbilidad Dental', total: 19, nsp: 1, pct: 5.3 },
    { p: 'Dental Morb. Ley 20584', total: 105, nsp: 6, pct: 5.7 },
    { p: 'Gestión Caso Telesalud', total: 18, nsp: 0, pct: 0.0 },
  ],
  MAAO: [
    { p: 'Urgencia/Morbilidad Dental', total: 236, nsp: 16, pct: 6.8 },
    { p: 'Atención Preferente', total: 58, nsp: 3, pct: 5.2 },
    { p: 'Consulta Abreviada', total: 5, nsp: 0, pct: 0.0 },
  ],
};

export const data: DataRoot = {
  meta: {
    periodo: '1er Trimestre 2026',
    meses: ['Enero', 'Febrero', 'Marzo'],
    establecimientos: ['CESFAM VCW', 'CECOSF Libertadores'],
    fuente_primaria: 'SIDRA + REM',
    semanasTrimestre: 13,
  },
  sectores: {
    Verde: {
      key: 'Verde',
      nombre: 'Sector Verde',
      establecimiento: 'CESFAM VCW',
      color: '#4a8c1a',
      horasSemanales: 44,
    },
    Azul: {
      key: 'Azul',
      nombre: 'Sector Azul',
      establecimiento: 'CESFAM VCW',
      color: '#0071e3',
      horasSemanales: 44,
    },
    Extension: {
      key: 'Extension',
      nombre: 'Extensión',
      establecimiento: 'CESFAM VCW',
      color: '#c94f28',
      horasSemanales: 44,
    },
    Rojo1: {
      key: 'Rojo1',
      nombre: 'Rojo 1',
      establecimiento: 'CECOSF Libertadores',
      color: '#c8323c',
      horasSemanales: 44,
    },
    Rojo2: {
      key: 'Rojo2',
      nombre: 'Rojo 2',
      establecimiento: 'CECOSF Libertadores',
      color: '#b03160',
      horasSemanales: 44,
    },
    MAAO: {
      key: 'MAAO',
      nombre: 'MAAO',
      establecimiento: 'CECOSF Libertadores',
      color: '#5e55c6',
      horasSemanales: 20,
    },
  },
  alacer: {
    Verde: {
      Enero: { pct_p: 67.9, pct_a: 32.1, total: 28 },
      Febrero: { pct_p: 87.2, pct_a: 12.8, total: 164 },
      Marzo: { pct_p: 80.0, pct_a: 20.0, total: 205 },
      q1: { pct_p: 82.1, pct_a: 17.9, total: 397, ausente: 71 },
    },
    Azul: {
      Enero: { pct_p: 88.8, pct_a: 11.2, total: 205 },
      Febrero: { pct_p: 85.6, pct_a: 14.4, total: 174 },
      Marzo: { pct_p: 80.7, pct_a: 19.3, total: 223 },
      q1: { pct_p: 84.9, pct_a: 15.1, total: 602, ausente: 91 },
    },
    Extension: {
      Enero: { pct_p: 82.3, pct_a: 17.7, total: 124 },
      Febrero: { pct_p: 79.7, pct_a: 20.3, total: 123 },
      Marzo: { pct_p: 82.4, pct_a: 17.6, total: 142 },
      q1: { pct_p: 81.5, pct_a: 18.5, total: 389, ausente: 72 },
    },
    Rojo1: {
      Enero: { pct_p: 84.9, pct_a: 15.1, total: 238 },
      Febrero: { pct_p: 81.2, pct_a: 18.8, total: 144 },
      Marzo: { pct_p: 76.1, pct_a: 23.9, total: 284 },
      q1: { pct_p: 80.3, pct_a: 19.7, total: 666, ausente: 131 },
    },
    Rojo2: {
      Enero: { pct_p: 88.9, pct_a: 11.1, total: 63 },
      Febrero: { pct_p: 83.8, pct_a: 16.2, total: 235 },
      Marzo: { pct_p: 73.5, pct_a: 26.5, total: 147 },
      q1: { pct_p: 81.1, pct_a: 18.9, total: 445, ausente: 84 },
    },
    MAAO: {
      Enero: { pct_p: 95.5, pct_a: 4.5, total: 111 },
      Febrero: { pct_p: 92.4, pct_a: 7.6, total: 119 },
      Marzo: { pct_p: 89.4, pct_a: 10.6, total: 66 },
      q1: { pct_p: 92.9, pct_a: 7.1, total: 296, ausente: 21 },
    },
  },
  // Enriquecer cada prestación con su tipo (reactivo / programado / telesalud)
  nspPrestacion: Object.fromEntries(
    (Object.entries(rawNspPrestacion) as Array<[SectorKey, typeof rawNspPrestacion.Verde]>).map(
      ([k, arr]) => [k, arr.map((p) => ({ ...p, tipo: clasificar(p.p) }))],
    ),
  ) as DataRoot['nspPrestacion'],
  // NSP por día/hora SIDRA — con detección explícita de H4 (Verde: 89 vs 88)
  nspSidra: {
    Verde: {
      dia: [23, 21, 15, 21, 9, 0],
      hora: [6, 7, 23, 1, 9, 0, 18, 17, 7, 0, 0, 0], // suma = 88
      total: 89,
      citas: 477,
      horaDiscrepancia: 1, // H4
    },
    Azul: {
      dia: [26, 23, 26, 13, 26, 0],
      hora: [12, 6, 9, 21, 11, 0, 20, 24, 10, 0, 0, 1],
      total: 114,
      citas: 966,
    },
    Extension: {
      dia: [9, 8, 8, 9, 14, 20],
      hora: [0, 3, 6, 5, 6, 0, 0, 0, 3, 16, 17, 12],
      total: 68,
      citas: 389,
    },
    Rojo1: {
      dia: [32, 32, 25, 23, 28, 0],
      hora: [10, 9, 23, 19, 16, 0, 30, 11, 10, 5, 5, 2],
      total: 140,
      citas: 729,
    },
    Rojo2: {
      dia: [21, 22, 17, 13, 13, 0],
      hora: [2, 4, 17, 14, 5, 0, 14, 15, 13, 0, 1, 1],
      total: 86,
      citas: 503,
    },
    MAAO: {
      dia: [2, 1, 6, 3, 4, 3],
      hora: [0, 2, 1, 0, 0, 0, 0, 0, 0, 5, 7, 4],
      total: 19,
      citas: 299,
    },
  },
  alertasPrestacion: {
    Verde:
      'Programa Cero (Control 0–9) y Morbilidad Telesalud Presencial lideran el NSP con 29,8% y 30,8%. Urgencia/Morbilidad tiene mejor adherencia (7,7%).',
    Azul:
      'Control 0–9, Control 10–19 y Ley 20584 rondan el 23–25% NSP. Gestión Caso Telesalud mantiene solo 2,8% — el mejor indicador de adherencia del sector.',
    Extension:
      'Morbilidad Telesalud Presencial concentra el mayor %NSP (22,7%). Urgencia/Morbilidad Dental tiene mejor comportamiento (14,8%).',
    Rojo1:
      'Programa Cero Odontológico concentra el mayor volumen absoluto (84 NSP) y porcentual (28,4%). Más Sonrisas y Tto. Hombre también superan el 25%.',
    Rojo2:
      'Programa Cero Odontológico domina con 76 NSP (24,5% del total de esa prestación). Ley 20584 y telesalud muestran adherencia adecuada (<6%).',
    MAAO:
      'Perfil de NSP más bajo del equipo. Urgencia Morbilidad solo 6,8% y Atención Preferente 5,2%. Modelo referente de adherencia.',
  },
  metas2026: {
    IAAPS_16: { cesfam: 36.3, cecosf: 46.9, ritmoEsperadoQ1: 25 },
    Meta_3A: { cesfam: 35.6, cecosf: 56.6, ritmoEsperadoQ1: 25 },
    Meta_3B: { cesfam: 37.8, cecosf: 29.7, ritmoEsperadoQ1: 25 },
  },
  telesalud: {
    contraste: {
      labels: ['Gestión Caso (Azul)', 'Verde Presencial', 'Azul Presencial', 'Extensión Presencial'],
      atendido: [97.2, 66.7, 80.0, 75.5],
      colors: ['#30a46c', '#4a8c1a', '#0071e3', '#c94f28'],
    },
    mensual: {
      Verde: [0, 12, 14],
      Azul: [20, 13, 15],
      Extension: [28, 23, 32],
    },
  },
};

export const SECTOR_KEYS: SectorKey[] = ['Verde', 'Azul', 'Extension', 'Rojo1', 'Rojo2', 'MAAO'];
export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const HORAS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
  '14:00', '15:00', '16:00', '17:00', '18:00', '19:00',
];
