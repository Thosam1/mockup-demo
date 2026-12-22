'use client';
import { useState } from 'react';
import { ArrowRightIcon, CheckCircleIcon, ProhibitIcon, ShieldCheckIcon } from '@phosphor-icons/react';
import { ALERT, REVIEWER, TOPICS, fee, overQuarter, usd } from '@/lib/data';
import { RAUM, totalAccounts } from '@/lib/adv';
import { TOURS, type TourId } from '@/lib/tours';
import { useDemo } from './ctx';
import { Ring, Signature } from './visuals';
import { cn } from './ui';

const at = (ms: number) => ({ animationDelay: `${ms}ms`, animationFillMode: 'both' as const });

/** A few seconds of each workflow, built from the same data as the real screens. */
function Preview({ id }: { id: TourId }) {
  const { x, l } = useDemo();
  const line = 'flex items-center justify-between gap-6 rounded-lg bg-surface-2 px-4 py-3 text-sm';
  if (id === 'fee') return (
    <div className="w-full max-w-sm space-y-2.5">
      <div className={cn(line, 'step-in')} style={at(100)}><span className="text-ink-subtle">{x('Vertrag', 'Contract')}</span><span className="tabular-nums">1{x(',', '.')}0{x(' %', '%')}</span></div>
      <div className={cn(line, 'step-in')} style={at(450)}><span className="text-ink-subtle">{x('Rechnung', 'Invoice')}</span><span className="tabular-nums">1{x(',', '.')}2{x(' %', '%')}</span></div>
      <div className={cn(line, 'step-in')} style={at(800)}><span className="text-ink-subtle">{x('Nachgerechnet', 'Recalculated')}</span><span className="tabular-nums">{l(usd(fee.expected))}</span></div>
      <div className={cn(line, 'pop bg-failure-bg')} style={at(1250)}><span className="flex items-center gap-2"><ProhibitIcon weight="bold" className="text-failure" />{x('Gestoppt', 'Stopped')}</span><span className="tabular-nums">+{l(usd(overQuarter))}</span></div>
      <div className="step-in flex items-end justify-between px-1 pt-3" style={at(1700)}><Signature className="h-10" /><span className="text-xs text-ink-subtle">{REVIEWER}</span></div>
    </div>
  );
  if (id === 'adv') return (
    <div className="w-full max-w-sm space-y-3">
      {[['1.A', 'Example Wealth AG'], ['1.F', x('Musterstrasse 12, 8001 Zürich', 'Musterstrasse 12, 8001 Zurich')], ['1.M', x('Ja, FINMA', 'Yes, FINMA')], ['5.F', l(usd(RAUM.discretionary))]].map(([item, value], i) => (
        <div key={item} className="flex items-center gap-4 border-b border-border-secondary pb-2 text-sm"><span className="w-8 text-xs text-ink-disabled">{item}</span><span className="type-in tabular-nums" style={at(150 + i * 350)}>{value}</span></div>
      ))}
      <div className={cn(line, 'pop bg-amber-bg')} style={at(1750)}><span>{x('Zahlen prüfen', 'Check numbers')}</span><span className="tabular-nums">{totalAccounts} ≠ {RAUM.staleTotal}</span></div>
    </div>
  );
  if (id === 'review') return (
    <div className="flex flex-col items-center gap-4">
      <Ring segments={TOPICS.map((t) => ({ key: t.n, label: l(t.name), done: true }))} center={<CheckCircleIcon weight="fill" className="pop size-10 text-success" style={at(850)} />} />
      <div className="step-in text-center" style={at(1100)}><Signature className="mx-auto h-10" /><div className="mt-1 text-xs text-ink-subtle">{REVIEWER}</div></div>
    </div>
  );
  return (
    <div className="w-full max-w-sm space-y-2.5">
      <div className={cn(line, 'step-in')} style={at(100)}><span>{x('Neue Meldung der SEC', 'New SEC alert')}</span><span className="text-xs tabular-nums text-ink-subtle">{ALERT.date}</span></div>
      <div className="step-in rounded-lg bg-[#fbfbf8] px-4 py-3 text-sm leading-6 text-[#1c1c1a]" style={at(550)}><span className="mark-in rounded px-1">{l(ALERT.manual.lines[1].text)}</span></div>
      <div className={cn(line, 'step-in')} style={at(1350)}><span className="flex items-center gap-2"><CheckCircleIcon weight="fill" className="shrink-0 text-success" />{l(ALERT.action)}</span></div>
    </div>
  );
}

export function Start({ onStart }: { onStart: (id: TourId) => void }) {
  const { x, l } = useDemo();
  const [shown, setShown] = useState<TourId>('fee');
  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col px-10 py-8">
      <div className="flex items-center gap-2 text-sm font-semibold tracking-[-0.02em]"><ShieldCheckIcon weight="fill" className="size-5 text-accent" /> Project Compliance</div>
      <div className="flex flex-1 items-center gap-12 py-8">
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl font-semibold tracking-[-0.03em] text-balance">{x('Was möchten Sie sehen?', 'What would you like to see?')}</h1>
          <p className="mt-3 max-w-md text-ink-subtle">{x('Wählen Sie einen Ablauf. Die Tour führt Sie Schritt für Schritt durch das Tool.', 'Choose a workflow. The tour takes you through the tool step by step.')}</p>
          <div className="mt-7 divide-y divide-divider border-y border-divider">
            {TOURS.map((t) => (
              <button
                key={t.id} type="button" data-start={t.id} onClick={() => onStart(t.id)} onMouseEnter={() => setShown(t.id)} onFocus={() => setShown(t.id)}
                className={cn('group flex w-full items-center gap-4 px-3 py-4 text-left outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent', shown === t.id ? 'bg-hover' : '')}
              >
                <span className="min-w-0 flex-1"><span className="block font-medium">{l(t.name)}</span><span className="mt-0.5 block text-sm text-ink-subtle">{l(t.promise)}</span></span>
                <span className="shrink-0 text-xs tabular-nums text-ink-subtle">{t.minutes} min</span>
                <ArrowRightIcon className={cn('size-4 shrink-0 transition-transform duration-200', shown === t.id ? 'translate-x-0.5 text-ink' : 'text-ink-disabled')} />
              </button>
            ))}
          </div>
          <a href="#/cockpit" className="mt-6 inline-flex items-center gap-2 rounded text-sm text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">{x('Ohne Tour frei erkunden', 'Explore freely without a tour')} <ArrowRightIcon /></a>
        </div>
        <div aria-hidden className="flex h-[26rem] w-[28rem] shrink-0 items-center justify-center rounded-2xl border border-border-tertiary bg-panel p-8">
          <div key={shown} className="flex w-full justify-center"><Preview id={shown} /></div>
        </div>
      </div>
    </div>
  );
}
