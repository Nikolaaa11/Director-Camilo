# OdontoAPS — Dashboard Analítico v3.2

> Dashboard analítico para Odontología APS con **7 correcciones analíticas** sobre el v2:
> estandarización por mix (paradoja de Simpson), productividad por hora, variabilidad mensual,
> reconciliación SIDRA/ALACER y detección de discrepancias de datos.

**Stack:** Next.js 14 · React 18 · TypeScript · Tailwind CSS · Recharts · lucide-react
**Estética:** Apple clean white (SF Pro system + Fraunces display)
**Deploy:** Vercel (optimizado · un clic)

---

## Qué corrige este dashboard respecto del v2

| # | Hallazgo del informe de auditoría | Implementación en v3.2 |
|---|---|---|
| H1 / I2 | Paradoja de Simpson no controlada (ranking cambia por mix) | Tab **Análisis Estandarizado** con estandarización directa epidemiológica |
| H2 | Denominadores ALACER vs SIDRA mezclados | Tab **Reconciliación** con comparación explícita por sector |
| H3 | SIDRA total ≠ suma por prestación (Azul pierde 104 citas) | Tabla de reconciliación con semáforo y alerta crítica |
| H4 | `sum(hora) ≠ total` en Verde (88 vs 89) | Badge de discrepancia visible en tab NSP Detalle |
| H5 / I1 | Productividad invisible en v2 | Tab **Productividad** con citas/hora y ranking |
| H6 | Bug UX de botones NSP al refrescar | React state management resuelve el issue de raíz |
| H7 | IAAPS/Metas sin fórmula declarada | Tooltips con fuente normativa y fórmula en cada meta |
| A1 | Promedio simple en lugar de ponderado | Todos los resúmenes usan promedio ponderado por volumen |
| A3 | Proyección anual lineal ingenua | Removida hasta tener curva estacional validada |
| A4 | Umbrales de semáforo sin traza | InfoDots con rango y fuente al hacer hover |
| I3 | Ratio reactivo/programado ausente | Stacked bar + perfiles de sector |
| I4 | CV mensual ausente | Tabla de estabilidad con umbrales 5%/10% |
| I5 | Tendencia intra-trimestre no explicitada | Columna de tendencia + line chart |

---

## Estructura del proyecto

```
odonto-aps-dashboard/
├── app/
│   ├── layout.tsx          # Root layout + metadata
│   ├── page.tsx            # Orquestador de tabs
│   └── globals.css         # Design system (Apple tokens)
├── components/
│   ├── ui/
│   │   ├── Header.tsx      # Glass top navbar
│   │   ├── TabNav.tsx      # Sticky tabs con underline
│   │   └── Primitives.tsx  # Card, KPICard, Pill, Callout, InfoDot
│   └── tabs/
│       ├── ResumenTab.tsx           # KPIs + hallazgos de auditoría
│       ├── EstandarizadoTab.tsx     # H1/I2 · Simpson corregido
│       ├── ProductividadTab.tsx     # I1 · citas/hora + I3 reactivo
│       ├── VariabilidadTab.tsx      # I4 · CV + I5 · tendencia
│       ├── NSPDetalleTab.tsx        # Por prestación, día, hora
│       ├── MetasTab.tsx             # IAAPS + Meta 3A/3B
│       └── ReconciliacionTab.tsx    # H2/H3 · ALACER vs SIDRA
├── lib/
│   ├── types.ts            # Domain types
│   ├── data.ts             # Datos Q1 2026 tipados
│   └── calculations.ts     # NSP estandarizado, CV, productividad
├── public/                 # (assets opcionales)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
├── postcss.config.js
├── vercel.json
└── README.md
```

---

## Desarrollo local

Requisitos: **Node.js ≥ 18.17**

```bash
# 1) Instalar dependencias
npm install

# 2) Levantar el dev server
npm run dev

# Abrir http://localhost:3000
```

Scripts disponibles:

```bash
npm run dev         # Dev server con HMR
npm run build       # Build de producción
npm run start       # Servir el build
npm run lint        # ESLint
npm run type-check  # TypeScript sin emitir
```

---

## Deploy a Vercel (paso a paso)

### Opción A — desde GitHub (recomendado)

**1. Subir el proyecto a GitHub**

```bash
# Desde la raíz del proyecto
git init
git add .
git commit -m "feat: OdontoAPS dashboard v3.2 con 7 correcciones de auditoría"
git branch -M main

# Crear un repo nuevo en github.com/new (privado o público)
# Luego vincularlo:
git remote add origin https://github.com/TU_USUARIO/odonto-aps-dashboard.git
git push -u origin main
```

**2. Conectar con Vercel**

1. Ir a [vercel.com/new](https://vercel.com/new)
2. **Import Git Repository** → seleccionar `odonto-aps-dashboard`
3. Vercel detecta Next.js automáticamente — no cambiar ninguna configuración
4. Click en **Deploy**
5. En ~60 segundos tienes una URL `*.vercel.app`

**3. Dominio personalizado (opcional)**

Settings → Domains → Add → `dashboard.cehtacapital.cl` (o el que prefieras)
Vercel guía el cambio de DNS en tu registrador.

### Opción B — sin GitHub (Vercel CLI)

```bash
npm i -g vercel
vercel login
vercel             # primera vez: responde las preguntas (framework: Next.js)
vercel --prod      # deploy a producción
```

---

## Próximos pasos (v3.3+)

Priorizado desde el informe de auditoría:

1. **Backend real** — reemplazar `lib/data.ts` con un `fetch('/api/dashboard')` apuntando a un
   backend que consuma SIDRA + REM directamente. La estructura `DataRoot` está diseñada para eso.
2. **Extracto SIDRA cross-tab día × hora × prestación** — habilita el Indicador I6 (heatmap por
   franjas críticas) que hoy no está por falta de datos.
3. **Nivel 2 · análisis por profesional** — requiere DPIA Ley 21.719 y decisión sobre el uso
   (desarrollo/soporte vs evaluación). Agregar tabla de variabilidad intra-sector.
4. **Retrospectiva trimestral** — 1 reunión/hora para priorizar el backlog.

---

## Stack y decisiones técnicas

**Por qué Next.js 14 App Router**
- SSR de prepago — el HTML inicial renderiza con datos, el JS hidrata interactividad
- File-based routing — agregar páginas es crear archivos
- Deploy a Vercel de 60 segundos

**Por qué Tailwind + design tokens custom**
- El `tailwind.config.ts` define los tokens Apple (canvas, ink, border, sector.*)
- Cambiar la paleta completa es editar un archivo
- Zero CSS runtime overhead

**Por qué Recharts y no Chart.js**
- API React declarativa — nada de `useEffect` para limpiar instancias
- Tree-shaking — solo pagas por los gráficos que usas
- Animaciones built-in respetando `prefers-reduced-motion`

**Accesibilidad**
- Contraste AA/AAA sobre canvas `#fafafa` (`#1d1d1f` = 15.4:1)
- Focus visibles (`outline: 2px solid #0071e3`)
- `role="tabpanel"` en cada tab + `aria-selected` en los botones
- `prefers-reduced-motion` respetado globalmente

---

## Licencia

Uso interno — Cehta Capital. Basado en el informe de auditoría
`Auditoria_Analitica_Dashboard_OdontoAPS_v2.md` (Abril 2026).
