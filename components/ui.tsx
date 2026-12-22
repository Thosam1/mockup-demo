'use client';
// Button, Badge, NavItem and Panel header use the class recipes of macro-inc/macro
// (SolidJS, AGPL-3.0), ported to React for the private demo only.
import type { ComponentProps, ReactNode } from 'react';

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

const BUTTON = {
  primary: 'bg-button-primary-bg text-button-primary-ink border-transparent shadow-button not-disabled:hover:bg-button-primary-hover not-disabled:active:bg-button-primary-pressed',
  secondary: 'bg-button-secondary-bg text-ink-muted border-transparent shadow-button not-disabled:hover:text-ink not-disabled:hover:bg-button-secondary-hover aria-pressed:bg-button-secondary-pressed aria-pressed:text-ink',
  outline: 'bg-transparent text-ink-muted border-border-secondary not-disabled:hover:text-ink not-disabled:hover:bg-button-outline-hover',
  ghost: 'bg-button-tertiary-bg text-ink-muted border-transparent not-disabled:hover:bg-button-tertiary-hover not-disabled:hover:text-ink aria-pressed:bg-button-tertiary-pressed aria-pressed:text-ink',
};

const buttonClass = (variant: keyof typeof BUTTON, size: 'sm' | 'md') =>
  cn(
    'relative inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border font-medium select-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-edge-focus',
    size === 'sm' ? 'h-6 gap-1 px-2.5 text-xs' : 'h-8 gap-2 px-3.5 text-sm',
    BUTTON[variant],
  );

type Look = { variant?: keyof typeof BUTTON; size?: 'sm' | 'md' };

export function Button({ variant = 'secondary', size = 'md', className, ...rest }: ComponentProps<'button'> & Look) {
  return <button type="button" {...rest} className={cn(buttonClass(variant, size), className)} />;
}

export function LinkButton({ variant = 'secondary', size = 'md', className, ...rest }: ComponentProps<'a'> & Look) {
  return <a {...rest} className={cn(buttonClass(variant, size), className)} />;
}

const TONE = {
  neutral: 'bg-button-secondary-bg text-ink-muted',
  outline: 'text-ink-subtle border-border-secondary',
  ai: 'bg-accent-hover text-accent',
  gate: 'bg-amber-bg text-amber-ink',
  person: 'bg-button-primary-bg text-button-primary-ink',
  success: 'bg-success-bg text-success',
  failure: 'bg-failure-bg text-failure',
};
export type Tone = keyof typeof TONE;

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={cn('inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-transparent px-2 text-xs font-medium', TONE[tone])}>
      {children}
    </span>
  );
}

export function NavItem({ active, icon, count, children, href }: { active: boolean; icon: ReactNode; count?: number; children: ReactNode; href: string }) {
  return (
    <a
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex h-(--sidebar-row-height) w-full min-w-0 shrink-0 items-center gap-(--sidebar-label-gap) rounded-lg px-(--sidebar-item-inset) text-sm leading-5 outline-none focus-visible:outline-2 focus-visible:outline-accent',
        active ? 'bg-active text-ink' : 'text-ink-muted hover:bg-hover hover:text-ink',
      )}
    >
      <span aria-hidden className="flex size-(--sidebar-icon-slot) shrink-0 items-center justify-center [&>svg]:size-(--sidebar-icon-size)">{icon}</span>
      <span className="truncate">{children}</span>
      {!!count && <span className="ml-auto text-xs tabular-nums text-ink-disabled">{count}</span>}
    </a>
  );
}

/** Page body: title, optional lead and actions, then content. */
export function Page({ title, lead, actions, children, wide }: { title: ReactNode; lead?: ReactNode; actions?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn('mx-auto w-full px-8 py-8', wide ? 'max-w-6xl' : 'max-w-5xl')}>
      <div className="mb-6 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-balance">{title}</h1>
          {lead && <p className="mt-1.5 max-w-2xl text-sm text-ink-subtle">{lead}</p>}
        </div>
        {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

export function Section({ title, aside, children, className }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('mb-7', className)}>
      <div className="mb-2 flex min-h-6 items-center justify-between gap-4">
        <h2 className="text-sm font-medium text-ink-muted">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export const Card = ({ className, ...rest }: ComponentProps<'div'>) => (
  <div {...rest} className={cn('min-w-0 rounded-xl border border-border-tertiary bg-button-secondary-bg', className)} />
);

export const Rows = ({ children }: { children: ReactNode }) => (
  <div className="divide-y divide-divider overflow-hidden rounded-xl border border-border-tertiary">{children}</div>
);

export const rowClass = 'flex min-h-11 w-full items-center gap-3 px-4 py-2 text-left text-sm';
export const rowLink = cn(rowClass, 'hover:bg-hover outline-none focus-visible:bg-active');

export const Bar = ({ value }: { value: number }) => (
  <div className="h-1.5 overflow-hidden rounded-full bg-active">
    <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${value}%` }} />
  </div>
);
