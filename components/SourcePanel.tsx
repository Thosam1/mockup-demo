'use client';
import { useEffect, useRef } from 'react';
import { ArrowRightIcon, DatabaseIcon, FunnelIcon, RobotIcon, UserIcon, XIcon } from '@phosphor-icons/react';
import { REVIEWER } from '@/lib/data';
import { place, type Source } from '@/lib/source';
import { useDemo } from './ctx';
import { reducedMotion } from './visuals';
import { Badge, Button, LinkButton, cn } from './ui';

/** Grey bars stand for the rest of the page. */
const Filler = ({ rows }: { rows: number[] }) => <div aria-hidden className="space-y-2.5">{rows.map((w, i) => <div key={i} className="h-2 rounded-full bg-[#e3e3df]" style={{ width: `${w}%` }} />)}</div>;

export function SourcePanel({ src, onClose, showFindingLink }: { src: Source; onClose: () => void; showFindingLink: boolean }) {
  const { s, x, l } = useDemo();
  const page = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const { doc } = src;
  const where = l(place(src));

  useEffect(() => {
    const box = page.current!, el = line.current!;
    box.scrollTo({ top: el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [src]);

  const decision = src.finding ? s.decisions[src.finding] : undefined;
  const open = x('wartet auf Entscheid', 'waiting for decision');
  const person = src.kind === 'evidence' ? `${REVIEWER}, ${src.date}`
    : src.kind === 'adv' ? (s.adv ? `${REVIEWER}, ${s.adv.at}` : open)
    : src.kind === 'manual' ? (s.alert ? `${REVIEWER}, ${s.alert.at}` : open)
    : decision?.kind === 'signed' ? `${REVIEWER}, ${decision.at}` : open;
  const trail = [
    { icon: <DatabaseIcon />, tone: 'bg-surface-4 text-ink-muted', what: x('Dokument', 'Document'), detail: l(doc.meta) },
    { icon: <RobotIcon />, tone: 'bg-accent-hover text-accent', what: x('Von der KI gelesen', 'Read by AI'), detail: src.kind === 'evidence' ? src.date! : '22.12.2026 07:02' },
    { icon: <FunnelIcon />, tone: 'bg-amber-bg text-amber-ink', what: x('Feste Prüfung', 'Fixed check'), detail: doc.stale ? x('Datum zu alt', 'Date too old') : src.kind === 'evidence' ? x('bestanden', 'passed') : '22.12.2026 07:04' },
    { icon: <UserIcon weight="fill" />, tone: 'bg-button-primary-bg text-button-primary-ink', what: x('Person', 'Person'), detail: person },
  ];

  return (
    <aside data-tour="source" aria-label={x('Quelle', 'Source')} className="slide-in fixed bottom-2 right-2 top-2 z-[110] flex w-[27rem] flex-col overflow-hidden rounded-xl border border-border-secondary bg-surface-2 shadow-2xl">
      <header className="flex items-start gap-3 border-b border-divider p-4">
        <div className="min-w-0 flex-1">
          <div className="text-xs text-ink-disabled">{x('Quelle', 'Source')}: {where}</div>
          <h2 className="mt-0.5 font-semibold">{l(doc.name)}</h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-subtle">{l(doc.meta)} {doc.stale ? <Badge tone="failure">{x('veraltet', 'outdated')}</Badge> : <Badge tone="success">{x('gültig', 'valid')}</Badge>}</div>
        </div>
        <Button data-tour="source-close" size="sm" onClick={onClose}><XIcon /> {x('Schliessen', 'Close')}</Button>
      </header>
      <div ref={page} className="relative min-h-0 flex-1 overflow-y-auto bg-surface-0 p-4">
        <div className="rounded-sm bg-[#fbfbf8] px-7 py-8 text-[#1c1c1a] shadow-lg">
          <div className="mb-5 border-b border-[#d9d9d4] pb-3 text-sm font-semibold">{l(doc.name)}</div>
          <Filler rows={[92, 97, 88, 94, 60, 0, 95, 90, 97, 72, 0, 93, 96, 85, 91, 54]} />
          <div className="my-6 space-y-2">
            {doc.lines.map((y, i) => (
              <p key={i} ref={i === src.line ? line : undefined} aria-current={i === src.line || undefined} className={cn('rounded px-2 py-1.5 text-sm leading-6', i === src.line && 'mark-in font-medium')}>{l(y.text)}</p>
            ))}
          </div>
          <Filler rows={[94, 89, 96, 70, 0, 91, 97, 86, 93, 48, 0, 95, 90, 66]} />
        </div>
      </div>
      <footer className="border-t border-divider p-4">
        <h3 className="mb-3 text-xs text-ink-disabled">{x('Weg dieses Werts', 'Trail of this value')}</h3>
        <ol className="relative space-y-2.5 text-sm ">
          {trail.map((y, i) => (
            <li key={i} className="step-in relative flex items-center gap-3" style={{ animationDelay: `${300 + i * 120}ms`, animationFillMode: 'both' }}>
              <span aria-hidden className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', y.tone)}>{y.icon}</span>
              <span className="flex-1">{y.what}</span><span className="text-xs tabular-nums text-ink-subtle">{y.detail}</span>
            </li>
          ))}
        </ol>
        {src.finding && showFindingLink && <LinkButton size="sm" className="mt-4" href={`#/findings/${src.finding}`} onClick={onClose}>{x('Befund öffnen', 'Open finding')} {src.finding} <ArrowRightIcon /></LinkButton>}
      </footer>
    </aside>
  );
}
