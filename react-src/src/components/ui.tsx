import { ButtonHTMLAttributes, ReactNode, useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/** Shared control looks (same as Cookie Consent Manager's inputs). Selects need room for wp-admin's arrow. */
export const inputCls = 'lal-h-9 lal-rounded-md lal-border lal-border-input lal-bg-card lal-px-3 lal-text-sm lal-text-foreground placeholder:lal-text-muted-foreground disabled:lal-opacity-50';
export const wideInputCls = cn(inputCls, 'lal-w-full lal-max-w-md');
export const textareaCls = 'lal-w-full lal-max-w-xl lal-rounded-md lal-border lal-border-input lal-bg-card lal-px-3 lal-py-2 lal-text-sm lal-text-foreground disabled:lal-opacity-50';
export const selectCls = cn(inputCls, 'lal-pr-8');
export const checkboxCls = 'lal-cursor-pointer';

/** Table looks. The wrapper adds the rounded border and horizontal scroll. */
export const tableWrapCls = 'lal-overflow-x-auto lal-rounded-lg lal-border lal-bg-card';
export const tableCls = 'lal-w-full lal-text-sm';
export const thCls = 'lal-bg-muted/40 lal-px-4 lal-py-2.5 lal-text-left lal-text-xs lal-font-semibold lal-text-muted-foreground';
export const tdCls = 'lal-border-t lal-px-4 lal-py-3 lal-text-left lal-align-middle';

type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'link';

const buttonBase = 'lal-inline-flex lal-items-center lal-justify-center lal-gap-1.5 lal-whitespace-nowrap lal-rounded-md lal-text-sm lal-font-medium lal-no-underline lal-cursor-pointer lal-transition-colors disabled:lal-pointer-events-none disabled:lal-opacity-50';
const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'lal-h-9 lal-px-4 lal-bg-primary lal-text-primary-foreground hover:lal-bg-primary/90 hover:lal-text-primary-foreground',
  secondary: 'lal-h-9 lal-px-4 lal-border lal-border-input lal-bg-card lal-text-foreground hover:lal-bg-muted hover:lal-text-foreground',
  success: 'lal-h-9 lal-px-4 lal-bg-success lal-text-success-foreground hover:lal-bg-success/90 hover:lal-text-success-foreground',
  danger: 'lal-h-9 lal-px-4 lal-border lal-border-destructive/40 lal-bg-card lal-text-destructive hover:lal-bg-destructive/10 hover:lal-text-destructive',
  link: 'lal-bg-transparent lal-p-0 lal-text-primary hover:lal-underline hover:lal-text-primary',
};

/** Class string for anything that should look like a button (e.g. a router `Link` or an `<a>`). */
export function buttonClass(variant: ButtonVariant = 'secondary'): string {
  return cn(buttonBase, buttonVariants[variant]);
}

export function Button({ variant = 'secondary', className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type="button" className={cn(buttonClass(variant), className)} {...props} />;
}

/** 24px stroke icon shell (paths from the Lucide set, as used in Cookie Consent Manager). */
export function Icon({ children, className = 'lal-h-4 lal-w-4' }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn('lal-shrink-0', className)}>
      {children}
    </svg>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <Icon className={cn('lal-h-4 lal-w-4 lal-text-muted-foreground lal-transition-transform', open && 'lal-rotate-180')}>
      <path d="m6 9 6 6 6-6" />
    </Icon>
  );
}

/**
 * Settings-style card: bordered header, collapsible by clicking it (like Cookie Consent Manager).
 * A card with header `actions` is never collapsible, so the header holds no nested interactive controls.
 * A card with an `id` is a search target: opening `#/page#id` expands it, scrolls to it and highlights it.
 */
export function Card({ id, title, description, children, actions, collapsible = true }: { id?: string; title: string; description?: ReactNode; children: ReactNode; actions?: ReactNode; collapsible?: boolean }) {
  const [open, setOpen] = useState(true);
  const [flash, setFlash] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { hash } = useLocation();
  const canCollapse = collapsible && !actions;

  useEffect(() => {
    if (!id || hash !== `#${id}`) return;
    setOpen(true);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      setFlash(true);
    }, 150);
    const hide = setTimeout(() => setFlash(false), 3000);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [hash, id]);

  const heading = (
    <div>
      <h2 className="lal-text-sm lal-font-semibold">{title}</h2>
      {description && <p className="lal-mt-0.5 lal-mb-0 lal-text-xs lal-text-muted-foreground">{description}</p>}
    </div>
  );
  return (
    <section ref={ref} id={id} className={cn('lal-mb-5 lal-rounded-lg lal-border lal-bg-card lal-text-card-foreground lal-shadow-card lal-transition-shadow lal-duration-500', flash && 'lal-ring-2 lal-ring-warning/70')}>
      <div className={cn('lal-flex lal-items-center lal-justify-between lal-gap-4 lal-px-6 lal-py-4', open && 'lal-border-b')}>
        {canCollapse ? (
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="lal-flex lal-flex-1 lal-cursor-pointer lal-items-center lal-justify-between lal-gap-4 lal-bg-transparent lal-p-0 lal-text-left">
            {heading}
            <Chevron open={open} />
          </button>
        ) : (
          <>
            {heading}
            {actions}
          </>
        )}
      </div>
      {open && <div className="lal-px-6 lal-py-4">{children}</div>}
    </section>
  );
}

/** A labelled row: label and help on top, control below. `render` receives the generated id so the label is always associated. */
export function Field({ label, help, render }: { label: ReactNode; help?: ReactNode; render: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="lal-flex lal-flex-col lal-gap-1.5 lal-py-2">
      <div>
        <label htmlFor={id} className="lal-text-sm lal-font-medium">{label}</label>
        {help && <p className="lal-mt-0.5 lal-mb-0 lal-text-xs lal-text-muted-foreground">{help}</p>}
      </div>
      <div>{render(id)}</div>
    </div>
  );
}

export function Toggle({ id, checked, onChange, disabled }: { id?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'lal-relative lal-inline-flex lal-items-center lal-p-0 lal-h-6 lal-w-11 lal-shrink-0 lal-cursor-pointer lal-rounded-full lal-transition-colors',
        checked ? 'lal-bg-primary' : 'lal-bg-muted-foreground/40',
        disabled && 'lal-opacity-50 lal-cursor-not-allowed',
      )}
    >
      <span className={cn('lal-inline-block lal-h-5 lal-w-5 lal-rounded-full lal-bg-white lal-shadow lal-transition-transform', checked ? 'lal-translate-x-5' : 'lal-translate-x-0.5')} />
    </button>
  );
}

const noticeTones = {
  success: 'lal-border-green-300 lal-bg-green-50 lal-text-green-900',
  error: 'lal-border-red-300 lal-bg-red-50 lal-text-red-900',
  warning: 'lal-border-amber-300 lal-bg-amber-50 lal-text-amber-900',
  info: 'lal-border-sky-300 lal-bg-sky-50 lal-text-sky-900',
};

export function Notice({ type, children, onDismiss }: { type: keyof typeof noticeTones; children: ReactNode; onDismiss?: () => void }) {
  return (
    <div data-lal-notice={type} className={cn('lal-my-3 lal-flex lal-items-center lal-justify-between lal-gap-3 lal-rounded-md lal-border lal-p-4 lal-text-sm lal-font-medium', noticeTones[type])} role={type === 'error' ? 'alert' : 'status'}>
      <p className="lal-m-0">{children}</p>
      {onDismiss && (
        <button type="button" className="lal-cursor-pointer lal-bg-transparent lal-p-0 lal-text-lg lal-leading-none lal-text-inherit" onClick={onDismiss} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}

export function RoleChecklist({ roles, value, onChange, idPrefix }: { roles: { value: string; label: string }[]; value: string[]; onChange: (v: string[]) => void; idPrefix: string }) {
  return (
    <div className="lal-flex lal-flex-wrap lal-gap-x-5 lal-gap-y-2">
      {roles.map((r) => (
        <label key={r.value} htmlFor={`${idPrefix}-${r.value}`} className="lal-inline-flex lal-cursor-pointer lal-items-center lal-gap-1.5 lal-text-sm">
          <input
            id={`${idPrefix}-${r.value}`}
            type="checkbox"
            className={checkboxCls}
            checked={value.includes(r.value)}
            onChange={(e) => onChange(e.target.checked ? [...value, r.value] : value.filter((v) => v !== r.value))}
          />
          {r.label}
        </label>
      ))}
    </div>
  );
}

/**
 * Number field that keeps what the user types (so it can be emptied and retyped) and reports
 * a number only when the text is a whole number. The server validates the range.
 */
export function NumberInput({ id, value, onChange, min, max, className = 'lal-w-28' }: { id?: string; value: number; onChange: (v: number) => void; min?: number; max?: number; className?: string }) {
  const [text, setText] = useState(String(value ?? ''));
  useEffect(() => {
    if (String(value) !== text && Number(text) !== value) setText(String(value ?? ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      className={cn(inputCls, className)}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        if (/^\d+$/.test(e.target.value)) onChange(Number(e.target.value));
      }}
    />
  );
}

export function formatTime(ts: number): string {
  return ts ? new Date(ts * 1000).toLocaleString() : '—';
}

export function relativeTime(ts: number): string {
  if (!ts) return '—';
  const s = Math.max(0, Math.round(Date.now() / 1000 - ts));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.round(s / 60)}m`;
  if (s < 86400) return `${Math.round(s / 3600)}h`;
  return `${Math.round(s / 86400)}d`;
}
