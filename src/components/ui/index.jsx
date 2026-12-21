'use client';

import { forwardRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils/cn';
import { X } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-brand-600 text-white hover:bg-brand-800 focus-visible:ring-brand-500 shadow-sm disabled:opacity-50',
    secondary:
      'bg-[#fdfdfd] text-slate-800 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm',
    danger:
      'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500 shadow-sm',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-950',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'gp-button inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        className
      )}
      {...props}
    >
      {loading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export const Input = forwardRef(function Input(
  { label, error, hint, className = '', ...props },
  ref
) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-medium text-slate-700">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={cn( 'w-full rounded-xl border border-slate-200 bg-[#fdfdfd] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/10',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {!error && hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
});

export const Select = forwardRef(function Select(
  { label, error, children, className = '', ...props },
  ref
) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-medium text-slate-700">
          {label}
        </label>
      )}
      <select
        ref={ref}
        className={cn( 'w-full rounded-xl border border-slate-200 bg-[#fdfdfd] px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/10',
          error && 'border-red-500',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
});

export function Card({ children, className = '' }) {
  return (
    <div
      className={cn(
        'gp-card rounded-lg border border-slate-200 bg-[#fdfdfd] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-[border-color,box-shadow,transform] duration-200',
        className
      )}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'slate', className = '' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700',
    green: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/20',
    amber: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20',
    red: 'bg-red-50 text-red-700 ring-1 ring-red-600/20',
    indigo: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200',
    blue: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200', };
  return (
    <span
      className={cn( 'inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium capitalize',
        tones[tone] || tones.slate,
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const s = String(status || '').toLowerCase();
  const map = {
    active: 'green',
    approved: 'green',
    paid: 'green',
    available: 'green',
    succeeded: 'green',
    pending: 'amber',
    pending_setup: 'amber',
    pending_acceptance: 'amber',
    pending_verification: 'amber',
    pending_invite: 'amber',
    new: 'blue',
    reviewing: 'amber',
    processing: 'blue',
    suspended: 'red',
    rejected: 'red',
    reversed: 'red',
    failed: 'red',
    terminated: 'red',
    inactive: 'slate',
    paused: 'slate', };
  return <Badge tone={map[s] || 'slate'}>{s.replace(/_/g, ' ') || 'unknown'}</Badge>;
}

export function StatCard({ label, value, sublabel, icon: Icon }) {
  return (
    <Card className="group relative overflow-hidden p-5 hover:border-brand-500/25 hover:shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
      <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-brand-500 transition-transform duration-300 group-hover:scale-x-100" />
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-xs font-medium text-slate-600">{label}</p>
        {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-brand-500/75" />}
      </div>
      <p className="mt-2 truncate text-2xl font-semibold leading-tight tracking-tight tabular-nums text-slate-950">
        {value}
      </p>
      {sublabel && (
        <p className="mt-1 truncate text-[11px] text-slate-500">{sublabel}</p>
      )}
    </Card>
  );
}

export function MetricStrip({ rows = [], columns = 5 }) {
  const colClass =
    columns === 4
      ? 'grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5';

  return (
    <Card className="overflow-hidden divide-y divide-slate-200">
      {rows.map((row, rIdx) => (
        <div
          key={rIdx}
          className={cn(
            'grid divide-y divide-slate-200 sm:divide-y-0 sm:divide-x',
            colClass
          )}
        >
          {row.map((item, cIdx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label + cIdx}
                className="group px-5 py-4 transition-colors duration-150 hover:bg-brand-50/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-medium text-slate-600">
                    {item.label}
                  </p>
                  {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-brand-500/70 transition-transform group-hover:scale-110" />}
                </div>
                <p className="mt-2 truncate text-2xl font-semibold leading-tight tracking-tight tabular-nums text-slate-950">
                  {item.value}
                </p>
                {item.sublabel && (
                  <p className="mt-1 truncate text-[11px] text-slate-500">
                    {item.sublabel}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </Card>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={cn('animate-pulse rounded-xl bg-slate-200/75', className)} />;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      {Icon && <Icon className="mb-2.5 h-5 w-5 text-brand-500/65" />}
      <h3 className="text-sm font-medium text-slate-950">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, description, children, size = 'md' }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={cn(
          'gp-modal-enter flex max-h-[90vh] w-full flex-col rounded-lg border border-slate-200 bg-[#fdfdfd] shadow-[0_24px_60px_rgba(15,23,42,0.16)]',
          widths[size] || widths.md
        )}
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-base font-semibold text-slate-950">{title}</h2>
            {description && (
              <p className="mt-1 text-xs text-slate-500">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>,
    document.body
  );
}
