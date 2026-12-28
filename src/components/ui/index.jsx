'use client';

import React, { forwardRef, useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils/cn';
import { Info, X } from 'lucide-react';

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
      'bg-[#273332] text-white border border-[#3a4241] hover:bg-[#3a4241] hover:border-white/25 shadow-[0_6px_18px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.08)] focus-visible:ring-white/50 disabled:opacity-50',
    contrast:
      'bg-white text-[#142423] border border-white hover:bg-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.22)] focus-visible:ring-white disabled:opacity-50',
    secondary:
      'bg-[#3a4241]/85 text-white border border-white/15 hover:bg-[#3a4241] hover:border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus-visible:ring-white/40 disabled:opacity-50',
    outline:
      'bg-transparent text-white border border-[#3a4241] hover:bg-[#273332] hover:border-white/25 focus-visible:ring-white/40 disabled:opacity-50',
    danger:
      'bg-[#142423] text-red-300 border border-red-400/30 hover:bg-red-500/15 hover:border-red-400/55 hover:text-red-200 focus-visible:ring-red-400/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] disabled:opacity-50',
    ghost:
      'bg-transparent text-white/80 hover:bg-[#273332] hover:text-white focus-visible:ring-white/30 disabled:opacity-50',
  };
  const sizes = {
    sm: 'h-8 px-3.5 text-xs rounded-lg',
    md: 'h-10 px-4 text-sm rounded-lg',
    lg: 'h-11 px-5 text-sm rounded-xl',
  };

  return (
    <button
      type={type}
      data-variant={variant}
      disabled={disabled || loading}
      className={cn(
        'gp-button inline-flex items-center justify-center gap-2 font-medium tracking-[-0.01em] transition-all duration-200 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:pointer-events-none',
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
  { label, error, hint, id, dark: _dark = true, className = '', ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const descriptionId = error || hint ? `${inputId}-description` : undefined;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-white/80">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionId}
        className={cn(
          'w-full rounded-xl border border-[#3a4241] bg-[#142423] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 transition-colors focus:border-white/45 focus:outline-none focus:ring-2 focus:ring-white/10',
          error && 'border-red-500/80 focus:border-red-400 focus:ring-red-500/20',
          className
        )}
        {...props}
      />
      {error && <p id={descriptionId} className="text-xs text-red-300">{error}</p>}
      {!error && hint && <p id={descriptionId} className="text-xs text-white/55">{hint}</p>}
    </div>
  );
});

export const Select = forwardRef(function Select(
  { label, error, id, dark: _dark = true, children, className = '', ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const descriptionId = error ? `${inputId}-description` : undefined;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-white/80">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionId}
        className={cn(
          'w-full rounded-xl border border-[#3a4241] bg-[#142423] px-3.5 py-2.5 text-sm text-white transition-colors focus:border-white/45 focus:outline-none focus:ring-2 focus:ring-white/10',
          error && 'border-red-500/80',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p id={descriptionId} className="text-xs text-red-300">{error}</p>}
    </div>
  );
});

export function Card({ children, className = '' }) {
  return (
    <div
      className={cn(
        'gp-card rounded-2xl border border-[#3a4241] bg-[#273332] text-white shadow-[0_12px_32px_rgba(0,0,0,0.22)] transition-[border-color,box-shadow,transform] duration-200',
        className
      )}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'slate', className = '' }) {
  const tones = {
    slate: 'bg-[#f0f3ef] text-[#58685c] ring-1 ring-[#e0e7dd]',
    green: 'bg-[#e8f4e9] text-[#28643d] ring-1 ring-[#cde6d1]',
    amber: 'bg-[#fff5df] text-[#875d10] ring-1 ring-[#f1dfb8]',
    red: 'bg-[#fcebea] text-[#a13f38] ring-1 ring-[#f1d1cd]',
    indigo: 'bg-[#eef4e9] text-[#47653e] ring-1 ring-[#dce9d5]',
    blue: 'bg-[#edf3ef] text-[#466356] ring-1 ring-[#dce9df]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium capitalize',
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
    paused: 'slate',
  };
  return <Badge tone={map[s] || 'slate'}>{s.replace(/_/g, ' ') || 'unknown'}</Badge>;
}

export function PayoutStatus({ payout }) {
  if (payout.status !== 'paid') return <StatusBadge status={payout.status} />;
  const label = payout.settlementEvidence === 'provider_confirmed'
    ? 'Provider confirmed'
    : payout.settlementEvidence === 'manual_recorded'
      ? 'Manually recorded paid'
      : 'Paid · evidence unverified';
  return <Badge tone={payout.settlementEvidence === 'provider_confirmed' ? 'green' : 'amber'}>{label}</Badge>;
}

export function StatCard({ label, value, sublabel, icon: Icon }) {
  return (
    <Card className="group relative overflow-hidden p-5 hover:border-white/25">
      <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-white/70 transition-transform duration-300 group-hover:scale-x-100" />
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-xs font-medium text-white/65">{label}</p>
        {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-white/60" />}
      </div>
      <p className="mt-2 truncate text-2xl font-semibold leading-tight tracking-tight tabular-nums text-white">
        {value}
      </p>
      {sublabel && (
        <p className="mt-1 truncate text-[11px] text-white/50">{sublabel}</p>
      )}
    </Card>
  );
}

function MetricInfo({ label, description, alignRight, columns, index }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className="group/info relative inline-flex shrink-0">
      <button type="button" aria-label={`About ${label}`} aria-describedby={id}
        onClick={() => setOpen((value) => !value)} onBlur={() => setOpen(false)}
        onKeyDown={(event) => { if (event.key === 'Escape') { setOpen(false); event.currentTarget.blur(); } }}
        className="rounded-full text-[#78877a] hover:text-[#46643f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#628052]">
        <Info aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
      <span id={id} role="tooltip" className={cn('pointer-events-none absolute top-full z-50 mt-2 w-60 max-w-[calc(100vw-3rem)] rounded-lg border border-[#dbe6d7] bg-white p-3 text-left text-xs font-normal leading-5 text-[#344b39] shadow-lg opacity-0 transition-opacity group-hover/info:opacity-100 group-focus-within/info:opacity-100', alignRight ? 'right-0' : 'left-0', columns === 5 && index % 3 === 2 && 'md:right-0 md:left-auto', index === columns - 1 && 'lg:right-0 lg:left-auto', open && 'opacity-100')}>
        {description}
      </span>
    </span>
  );
}

export function MetricStrip({ rows = [], columns = 5 }) {
  const colClass =
    columns === 4
      ? 'grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5';

  return (
    <Card className="divide-y divide-[#3a4241] overflow-visible">
      {rows.map((row, rIdx) => (
        <div
          key={rIdx}
          className={cn(
            'grid divide-y divide-[#3a4241] sm:divide-x sm:divide-y-0',
            colClass
          )}
        >
          {row.map((item, cIdx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label + cIdx}
                className="group relative px-5 py-4 transition-colors duration-150 hover:z-10 hover:bg-[#3a4241]/45 focus-within:z-10"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <p className="truncate text-xs font-medium text-white/65">{item.label}</p>
                    {item.description && <MetricInfo label={item.label} description={item.description} alignRight={cIdx % 2 === 1} columns={columns} index={cIdx} />}
                  </div>
                  {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-white/60 transition-transform group-hover:scale-110" />}
                </div>
                <p className="mt-2 truncate text-2xl font-semibold leading-tight tracking-tight tabular-nums text-white">
                  {item.value}
                </p>
                {item.sublabel && (
                  <p className="mt-1 truncate text-[11px] text-white/50">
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
  return <div className={cn('animate-pulse rounded-xl bg-[#273332]', className)} />;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      {Icon && <Icon className="mb-2.5 h-5 w-5 text-white/55" />}
      <h3 className="text-sm font-medium text-white">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-white/55">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, description, children, size = 'md', dark: _dark = true }) {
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#142423]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={cn(
          'gp-modal-enter gp-light-modal flex max-h-[90vh] w-full flex-col rounded-2xl border border-[#3a4241] bg-[#273332] text-white shadow-[0_24px_60px_rgba(0,0,0,0.45)]',
          widths[size] || widths.md
        )}
      >
        <div className="flex items-start justify-between border-b border-[#3a4241] px-6 py-5">
          <div>
            <h2 className="text-base font-semibold text-white">{title}</h2>
            {description && (
              <p className="mt-1 text-xs text-white/65">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#65766a] transition-colors hover:bg-[#edf4e9] hover:text-[#36553a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#668c4b]"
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
