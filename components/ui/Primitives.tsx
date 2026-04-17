'use client';

import { clsx } from 'clsx';
import type { ReactNode } from 'react';

// ─────────────────────────────────────────────────────────────
// Card
// ─────────────────────────────────────────────────────────────
export function Card({
  children,
  className,
  padding = 'md',
}: {
  children: ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg' | 'none';
}) {
  const p = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  }[padding];
  return <div className={clsx('card', p, className)}>{children}</div>;
}

// ─────────────────────────────────────────────────────────────
// Section Header
// ─────────────────────────────────────────────────────────────
export function SectionHeader({
  title,
  subtitle,
  icon,
  action,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-5">
      <div className="flex items-start gap-3">
        {icon && (
          <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-canvas border border-border-soft flex items-center justify-center text-ink-muted">
            {icon}
          </div>
        )}
        <div>
          <h2 className="sec-title">{title}</h2>
          {subtitle && <p className="sec-sub">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// KPI Card
// ─────────────────────────────────────────────────────────────
export function KPICard({
  label,
  value,
  sub,
  trend,
  tooltip,
  accent,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  trend?: 'up' | 'down' | 'flat';
  tooltip?: string;
  accent?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}) {
  const accentBar = {
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    info: 'bg-info',
    neutral: 'bg-border-strong',
  }[accent ?? 'neutral'];

  return (
    <div className="card p-5 relative overflow-hidden" title={tooltip}>
      {accent && accent !== 'neutral' && (
        <div className={clsx('absolute left-0 top-0 bottom-0 w-[3px]', accentBar)} />
      )}
      <div className="kpi-label mb-2.5">{label}</div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub mt-1.5">{sub}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Pill / Badge
// ─────────────────────────────────────────────────────────────
export function Pill({
  children,
  tone = 'neutral',
  dot = true,
}: {
  children: ReactNode;
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  dot?: boolean;
}) {
  const tones = {
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
    info: 'bg-info-soft text-info',
    neutral: 'bg-canvas text-ink-muted border border-border',
  };
  const dots = {
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    info: 'bg-info',
    neutral: 'bg-ink-subtle',
  };
  return (
    <span className={clsx('pill', tones[tone])}>
      {dot && <span className={clsx('pill-dot', dots[tone])} />}
      {children}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// Callout / Insight Box
// ─────────────────────────────────────────────────────────────
export function Callout({
  title,
  tone = 'info',
  children,
}: {
  title: string;
  tone?: 'info' | 'success' | 'warning' | 'danger';
  children: ReactNode;
}) {
  const tones = {
    info: 'border-info/30 bg-info-soft/50',
    success: 'border-success/30 bg-success-soft/50',
    warning: 'border-warning/30 bg-warning-soft/50',
    danger: 'border-danger/30 bg-danger-soft/50',
  };
  const titleColors = {
    info: 'text-info',
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-danger',
  };
  return (
    <div className={clsx('rounded-xl border px-5 py-4', tones[tone])}>
      <div className={clsx('text-sm font-semibold mb-1.5', titleColors[tone])}>{title}</div>
      <div className="text-sm text-ink-secondary leading-relaxed">{children}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Tooltip trigger (hover to show umbrales)
// ─────────────────────────────────────────────────────────────
export function InfoDot({ text }: { text: string }) {
  return (
    <span
      className="inline-flex items-center justify-center w-4 h-4 rounded-full border border-border bg-canvas text-[10px] font-medium text-ink-muted cursor-help ml-1 align-middle"
      title={text}
      aria-label={text}
    >
      i
    </span>
  );
}
