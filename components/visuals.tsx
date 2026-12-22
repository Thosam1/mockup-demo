'use client';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { FileMagnifyingGlassIcon } from '@phosphor-icons/react';
import type { Source } from '@/lib/source';
import { useDemo } from './ctx';
import { cn } from './ui';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A value that opens its source document at the exact line. */
export function Trace({ src, children, tour, className }: { src: Source; children: ReactNode; tour?: string; className?: string }) {
  const { openSource, x } = useDemo();
  return (
    <button
      type="button" data-trace data-tour={tour} onClick={() => openSource(src)} title={x('Quelle zeigen', 'Show source')}
      className={cn('group inline-flex items-center gap-1.5 rounded text-left outline-none focus-visible:outline-2 focus-visible:outline-accent', className)}
    >
      <span className="underline decoration-ink-disabled decoration-dotted underline-offset-4 group-hover:decoration-accent">{children}</span>
      <FileMagnifyingGlassIcon aria-hidden className="size-4 shrink-0 text-ink-disabled transition-colors group-hover:text-accent" />
      <span className="sr-only">{x('Quelle zeigen', 'Show source')}</span>
    </button>
  );
}

const GLOSSARY: { match: string; de: string; en: string }[] = [
  { match: 'Rule 206(4)-7', de: 'SEC-Regel: schriftliche Compliance-Regeln und jedes Jahr ein Review.', en: 'SEC rule: written compliance policies and a review every year.' },
  { match: 'Rule 204-2', de: 'SEC-Regel zur Aufbewahrung von Unterlagen, meist fünf Jahre.', en: 'SEC rule on keeping records, usually five years.' },
  { match: 'Form ADV', de: 'Öffentliches Formular, mit dem sich Anlageberater bei der SEC registrieren.', en: 'Public form that investment advisers use to register with the SEC.' },
  { match: 'Retrozessionen', de: 'Zahlungen von Dritten, zum Beispiel für den Verkauf eines Fonds.', en: '' },
  { match: 'retrocessions', de: '', en: 'Payments from third parties, for example for selling a fund.' },
];
const pattern = new RegExp(`(${GLOSSARY.map((g) => g.match.replace(/[()]/g, '\\$&')).join('|')})`);

/** Text in which SEC terms explain themselves on hover and on focus. */
export function Explained({ children }: { children: string }) {
  const { x } = useDemo();
  return children.split(pattern).map((part, i) => {
    const g = GLOSSARY.find((y) => y.match === part);
    if (!g) return <Fragment key={i}>{part}</Fragment>;
    const text = x(g.de, g.en);
    return (
      <span key={i} tabIndex={0} aria-label={`${part}: ${text}`} className="group/term relative cursor-help rounded underline decoration-ink-disabled decoration-dotted underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-accent">
        {part}
        <span role="tooltip" className="pointer-events-none absolute left-0 top-full z-50 mt-1.5 hidden w-64 rounded-lg border border-border-secondary bg-surface-3 px-3 py-2 text-xs leading-4 text-ink shadow-lg group-hover/term:block group-focus/term:block">{text}</span>
      </span>
    );
  });
}

export function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reducedMotion()) { const id = requestAnimationFrame(() => setN(value)); return () => cancelAnimationFrame(id); }
    let id = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 600);
      setN(Math.round(value * (1 - (1 - k) ** 3)));
      if (k < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <><span aria-hidden className="tabular-nums">{n}</span><span className="sr-only">{value}</span></>;
}

/** Invented signature that draws itself. */
export const Signature = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 160 48" aria-hidden className={cn('text-ink', className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path className="draw" pathLength={1} d="M8 38C18 20 26 6 30 8c5 3-6 26-3 29 4 3 9-15 14-14 3 1-3 12 1 13 5 1 8-14 12-13 3 1-2 12 2 13 5 0 8-10 13-12 4-1 4 10 8 11 6 1 14-32 20-30 4 2-14 28-10 31 4 2 9-14 15-13 4 1-2 11 3 12 8 1 20-8 48-12" />
  </svg>
);

export type Segment = { key: number; label: string; done: boolean; href?: string; onClick?: () => void };
const polar = (deg: number, r: number) => [60 + r * Math.sin((deg * Math.PI) / 180), 60 - r * Math.cos((deg * Math.PI) / 180)].map((v) => v.toFixed(2)).join(' ');

/** Ten segments, one per SEC topic. The label of the hovered segment shows below. */
export function Ring({ segments, center, className }: { segments: Segment[]; center: ReactNode; className?: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const size = 360 / segments.length;
  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className="relative size-36">
        <svg viewBox="0 0 120 120" className="size-full">
          {segments.map((g, i) => {
            const arc = <path className="draw" style={{ animationDelay: `${i * 60}ms`, animationDuration: '260ms' }} pathLength={1} d={`M${polar(i * size + 3, 50)}A50 50 0 0 1 ${polar((i + 1) * size - 3, 50)}`} />;
            const color = cn('transition-[stroke-width]', g.done ? 'stroke-success' : 'stroke-amber', hover === g.label && '[stroke-width:12]');
            const on = { onMouseEnter: () => setHover(g.label), onMouseLeave: () => setHover(null), onFocus: () => setHover(g.label), onBlur: () => setHover(null) };
            const look = { className: cn('cursor-pointer outline-none', color), fill: 'none', strokeWidth: 8, 'aria-label': g.label, ...on };
            if (g.href) return <a key={g.key} href={g.href} {...look}>{arc}</a>;
            if (!g.onClick) return <g key={g.key} className={color} fill="none" strokeWidth={8}>{arc}</g>;
            return <g key={g.key} role="button" tabIndex={0} onClick={g.onClick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.onClick!(); } }} {...look}>{arc}</g>;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-2xl font-semibold tracking-[-0.02em]">{center}</div>
      </div>
      {segments[0].href || segments[0].onClick ? <div className="mt-2 h-8 max-w-52 text-center text-xs leading-4 text-ink-subtle" aria-hidden>{hover}</div> : null}
    </div>
  );
}
