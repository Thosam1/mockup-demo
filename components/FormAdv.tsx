'use client';
import { useEffect, useState } from 'react';
import { ArrowRightIcon, CheckCircleIcon, ProhibitIcon, RobotIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { REVIEWER, usd } from '@/lib/data';
import { ADV_COUNT, ADV_SECTIONS, RAUM, accountsSource, staleSource, totalAccounts, totalRaum } from '@/lib/adv';
import { isSigned } from '@/lib/state';
import { now, useDemo } from './ctx';
import { Explained, Signature, Trace } from './visuals';
import { Badge, Button, Card, LinkButton, cn } from './ui';

const order = ADV_SECTIONS.flatMap((x) => x.fields.map((f) => f.item));

export function FormAdv() {
  const { s, dispatch, x, l, client, setClient, say } = useDemo();
  const [shown, setShown] = useState(s.advFilled ? ADV_COUNT : 0);
  const [reason, setReason] = useState<string | null>(null);
  const filled = s.advFilled ? shown : 0;
  const complete = filled >= ADV_COUNT;
  const text = reason ?? x('Die Depotliste der Depotbank ist aktueller (30.11.2026).', 'The custodian account list is more recent (30.11.2026).');
  const openConflict = !isSigned(s, 'F-104');

  useEffect(() => {
    if (!s.advFilled || shown >= ADV_COUNT) return;
    const timer = setTimeout(() => setShown(shown + 1), 170);
    return () => clearTimeout(timer);
  }, [s.advFilled, shown]);

  if (client.id !== 'example') return (
    <div className="mx-auto max-w-lg px-8 py-24 text-center">
      <h1 className="text-xl font-semibold">Form ADV</h1>
      <p className="mt-2 text-sm text-ink-subtle">{x('In dieser Demo ist der Entwurf für Example Wealth AG vorbereitet.', 'In this demo the draft is prepared for Example Wealth AG.')}</p>
      <Button className="mt-5" variant="primary" onClick={() => setClient('example')}>{x('Example Wealth AG öffnen', 'Open Example Wealth AG')}</Button>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-6xl gap-10 px-8 py-8">
      <nav aria-label={x('Abschnitte', 'Sections')} className="sticky top-8 w-48 shrink-0 self-start text-sm">
        <div className="mb-3 text-xs text-ink-subtle">Part 1A</div>
        <ol className="space-y-1">
          {ADV_SECTIONS.map((y) => {
            const n = y.fields.filter((f) => order.indexOf(f.item) < filled).length;
            const stopped = y.n === 5 && complete && !s.adv;
            return (
              <li key={y.n}><button type="button" onClick={() => document.getElementById(`item-${y.n}`)?.scrollIntoView({ block: 'start' })} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent">
                <span className="flex-1">Item {y.n}</span>
                {stopped ? <ProhibitIcon weight="bold" className="text-failure" aria-label={x('gestoppt', 'stopped')} /> : n === y.fields.length ? <CheckCircleIcon weight="fill" className="pop text-success" aria-label={x('ausgefüllt', 'filled in')} /> : <span className="text-xs tabular-nums text-ink-subtle">{n}/{y.fields.length}</span>}
              </button></li>
            );
          })}
        </ol>
        <p className="mt-5 text-xs leading-5 text-ink-subtle">{x('Auswahl aus dem Formular der SEC. Feldnamen übersetzt.', 'Selection from the SEC form.')}</p>
      </nav>

      <div className="min-w-0 flex-1">
        <div className="mb-7 flex items-start justify-between gap-6">
          <div>
            <Badge tone="outline">{x('Vorschau, nicht in Version 1', 'Preview, not in version 1')}</Badge>
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.02em]">{x('Entwurf Form ADV', 'Form ADV draft')}</h1>
            <p className="mt-1.5 text-sm text-ink-subtle"><Explained>{x('Der Agent füllt Form ADV aus Ihren Unterlagen aus. Klicken Sie auf eine Antwort, um die Quelle zu sehen.', 'The agent fills in Form ADV from your documents. Click an answer to see its source.')}</Explained></p>
          </div>
          {!s.advFilled ? <Button data-tour="adv-fill" variant="primary" onClick={() => { setShown(0); dispatch({ type: 'advFill' }); }}><RobotIcon /> {x('Entwurf ausfüllen', 'Fill in draft')}</Button>
            : <Badge tone={complete ? 'success' : 'ai'}>{complete ? x(`${ADV_COUNT} Felder mit Quelle`, `${ADV_COUNT} fields with source`) : x('Agent liest …', 'Agent is reading …')}</Badge>}
        </div>

        {ADV_SECTIONS.map((y) => (
          <section key={y.n} id={`item-${y.n}`} className="mb-7 scroll-mt-6">
            <h2 className="mb-1 text-sm font-medium"><span className="text-ink-subtle">Item {y.n}</span>&ensp;{l(y.title)}</h2>
            <div className="divide-y divide-divider border-y border-divider">
              {y.fields.map((f) => {
                const visible = order.indexOf(f.item) < filled;
                return (
                  <div key={f.item} data-tour={f.id} className="flex min-h-12 items-center gap-4 py-2 text-sm">
                    <span className="w-16 shrink-0 text-xs tabular-nums text-ink-subtle">{f.item}</span>
                    <span className="min-w-0 flex-1"><span>{l(f.label)}</span>{f.note && <span className="mt-0.5 block text-xs text-ink-subtle">{l(f.note)}</span>}</span>
                    <span className={cn('flex min-h-8 w-72 shrink-0 items-center rounded-md px-2.5', visible ? 'bg-button-secondary-bg' : 'border border-dashed border-border-secondary')}>
                      {visible && <Trace src={f.src} tour={f.id && `${f.id}-value`} className="type-in font-medium tabular-nums">{l(f.value)}</Trace>}
                    </span>
                  </div>
                );
              })}
            </div>

            {y.n === 5 && complete && (
              <div className="step-in mt-4 space-y-3">
                <Card data-tour="adv-check" className="p-4 text-sm">
                  <div className="flex items-center gap-2.5 font-medium">{s.adv ? <CheckCircleIcon weight="fill" className="size-4 text-success" /> : <ProhibitIcon weight="bold" className="size-4 text-failure" />}{x('Feste Prüfung: Anzahl Depots, 5.F.(2)(f)', 'Fixed check: number of accounts, 5.F.(2)(f)')}</div>
                  <div className="mt-3 grid grid-cols-2 gap-6">
                    <div><div className="mb-1 text-xs text-ink-subtle">{x('Summe der Felder', 'Sum of the fields')}</div><Trace src={accountsSource} className="tabular-nums">{RAUM.discretionaryAccounts} + {RAUM.otherAccounts} = {totalAccounts}</Trace></div>
                    <div><div className="mb-1 text-xs text-ink-subtle">{x('Kundenliste der Firma', 'Client list of the firm')}</div><Trace src={staleSource} tour="adv-stale" className={cn('tabular-nums', !s.adv && 'text-failure')}>{RAUM.staleTotal}</Trace></div>
                  </div>
                </Card>
                {s.adv ? (
                  <p className="flex items-center gap-2 px-1 text-sm text-ink-subtle"><CheckCircleIcon weight="fill" className="shrink-0 text-success" />{x('Bestätigt', 'Confirmed')}: {totalAccounts}. «{s.adv.reason}» {REVIEWER}, {s.adv.at}</p>
                ) : (
                  <Card data-tour="adv-decision" className="p-4 text-sm">
                    <label className="block"><span className="mb-2 block font-medium">{x(`Warum gilt ${totalAccounts}?`, `Why is ${totalAccounts} correct?`)}</span>
                      <input value={text} onChange={(e) => setReason(e.target.value)} className="h-9 w-full rounded-lg border border-border-secondary bg-transparent px-3 outline-none focus:border-edge-focus" /></label>
                    <div className="mt-3 flex items-center justify-between gap-4"><span className="text-xs text-ink-subtle">{x('Vorschlag des Agenten, Sie können ihn ändern.', 'Suggested by the agent, you can change it.')}</span>
                      <Button data-tour="adv-confirm" variant="primary" disabled={!text.trim()} onClick={() => { dispatch({ type: 'advConfirm', reason: text, at: now() }); say({ de: `${totalAccounts} Depots bestätigt. Der Entwurf ist bereit für den US-Anwalt.`, en: `${totalAccounts} accounts confirmed. The draft is ready for US counsel.` }); }}>{x(`${totalAccounts} bestätigen`, `Confirm ${totalAccounts}`)}</Button></div>
                  </Card>
                )}
              </div>
            )}
          </section>
        ))}

        {s.adv && (
          <Card data-tour="adv-done" className="step-in p-5">
            <div className="flex items-start justify-between gap-6">
              <div><h2 className="font-semibold">{x('Entwurf bereit für den US-Anwalt', 'Draft ready for US counsel')}</h2>
                <p className="mt-1 text-sm text-ink-subtle">{totalAccounts} {x('Depots', 'accounts')}, {l(usd(totalRaum))}. {x('Die Firma reicht das Formular selbst ein.', 'The firm files the form itself.')}</p></div>
              <Signature className="h-10 shrink-0" />
            </div>
            {openConflict && (
              <div className="mt-4 flex items-center gap-3 rounded-lg bg-amber-bg px-3 py-2.5 text-sm">
                <WarningCircleIcon weight="fill" className="size-4 shrink-0 text-amber" />
                <span className="flex-1">{x('Noch offen: Die Angabe zu Retrozessionen widerspricht der Buchhaltung.', 'Still open: the statement on retrocessions contradicts the accounts.')}</span>
                <LinkButton data-tour="adv-finding" size="sm" href="#/findings/F-104">{x('Befund öffnen', 'Open finding')} <ArrowRightIcon /></LinkButton>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
