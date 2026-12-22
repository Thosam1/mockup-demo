'use client';
import { useEffect, useState } from 'react';
import {
  ArrowRightIcon, CheckCircleIcon, DatabaseIcon, FunnelIcon, PlayIcon, ProhibitIcon, RobotIcon, UserIcon,
} from '@phosphor-icons/react';
import { REVIEWER, TOPICS, type Finding, type Text } from '@/lib/data';
import { evidenceId } from '@/lib/state';
import { now, useDemo } from './ctx';
import { StatusBadge } from './screens';
import { Badge, Button, Card, LinkButton, Rows, Section, cn, rowClass, type Tone } from './ui';

// The seven steps of slide 11, coloured by who does them.
type Lane = 'data' | 'ai' | 'gate' | 'person';
const STEPS: { lane: Lane; name: Text }[] = [
  { lane: 'data', name: { de: 'Sammeln', en: 'Collect' } },
  { lane: 'ai', name: { de: 'Auslesen', en: 'Extract' } },
  { lane: 'gate', name: { de: 'Nachrechnen', en: 'Recalculate' } },
  { lane: 'gate', name: { de: 'Vergleichen', en: 'Compare' } },
  { lane: 'ai', name: { de: 'Erklären', en: 'Explain' } },
  { lane: 'person', name: { de: 'Freigeben', en: 'Approve' } },
  { lane: 'data', name: { de: 'Ablegen', en: 'Store' } },
];
const LANE = {
  data: { tone: 'neutral', icon: <DatabaseIcon />, text: 'text-ink-subtle' },
  ai: { tone: 'ai', icon: <RobotIcon />, text: 'text-accent' },
  gate: { tone: 'gate', icon: <FunnelIcon />, text: 'text-amber-ink' },
  person: { tone: 'person', icon: <UserIcon weight="fill" />, text: 'text-ink' },
} satisfies Record<Lane, { tone: Tone; icon: React.ReactNode; text: string }>;

const AGENT_DONE = 5;

export function FindingDetail({ f }: { f: Finding }) {
  const { s, dispatch, x, l, client } = useDemo();
  const decision = s.decisions[f.id];
  const [step, setStep] = useState(AGENT_DONE);
  const [doc, setDoc] = useState(0);
  const [remedy, setRemedy] = useState(0);
  const [comment, setComment] = useState<string | null>(null);

  useEffect(() => {
    if (step >= AGENT_DONE) return;
    const timer = setTimeout(() => setStep(step + 1), 1100);
    return () => clearTimeout(timer);
  }, [step]);

  const done = decision?.kind === 'signed' ? 7 : step;
  const topic = TOPICS[f.topic - 1];
  const laneName: Record<Lane, string> = {
    data: x('Daten', 'Data'), ai: x('KI-Agent', 'AI agent'), gate: x('Feste Prüfung', 'Fixed check'), person: x('Mensch', 'Person'),
  };
  const laneBadge = (lane: Lane) => <Badge tone={LANE[lane].tone}>{LANE[lane].icon}{laneName[lane]}</Badge>;
  const source = (i: number) => (
    <button type="button" onClick={() => setDoc(i)} className="inline-flex h-5 shrink-0 items-center rounded-md bg-active px-1.5 text-xs text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
      {l(f.docs[i].name)}
    </button>
  );

  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-8 py-8">
      <div className="min-w-0 flex-1">
        <div className="mb-6 flex items-start justify-between gap-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-balance">{l(f.title)}</h1>
            <p className="mt-1.5 text-sm text-ink-subtle">{l(f.summary)}</p>
          </div>
          {!decision && <Button disabled={step < AGENT_DONE} onClick={() => setStep(0)}><PlayIcon weight="fill" /> {x('Prüfung abspielen', 'Replay check')}</Button>}
        </div>

        <ol className="mb-8 grid grid-cols-7 gap-1.5">
          {STEPS.map(({ lane, name }, i) => {
            const n = i + 1;
            const reached = n <= done;
            const active = n === done + 1;
            const stopped = n === 4 && reached;
            return (
              <li key={n} className={cn('rounded-lg border px-2 py-2 transition-colors duration-300', active ? 'border-border-primary bg-active' : 'border-border-tertiary', !reached && !active && 'opacity-45')}>
                <div className={cn('flex items-center gap-1 text-[11px]', LANE[lane].text)}>{LANE[lane].icon}<span className="truncate">{laneName[lane]}</span></div>
                <div className="mt-1 truncate text-[13px] font-medium">{n} {l(name)}</div>
                <div className={cn('mt-0.5 truncate text-xs', stopped ? 'text-failure' : 'text-ink-disabled')}>
                  {stopped ? x('Gestoppt', 'Stopped') : reached ? x('Erledigt', 'Done')
                    : n === 6 && decision?.kind === 'returned' ? x('Zurückgegeben', 'Sent back')
                    : active ? (n === 6 ? x('Wartet auf Sie', 'Waiting on you') : x('Läuft', 'Running')) : x('Offen', 'Pending')}
                </div>
              </li>
            );
          })}
        </ol>

        {step >= 1 && (
          <Section className="step-in" title={x('Unterlagen', 'Documents')} aside={laneBadge('data')}>
            <Card>
              <div role="group" aria-label={x('Unterlagen', 'Documents')} className="flex gap-1 border-b border-divider p-1.5">
                {f.docs.map((d, i) => <Button key={i} size="sm" variant="ghost" aria-pressed={doc === i} onClick={() => setDoc(i)}>{l(d.name)}</Button>)}
              </div>
              <div className="px-4 py-3">
                <div className="mb-2 text-xs text-ink-disabled">{l(f.docs[doc].meta)}</div>
                {f.docs[doc].lines.map((line, i) => (
                  <p key={i} className={cn('my-1 rounded-md px-2 py-1 text-sm', line.hit && step >= 2 ? 'bg-accent-hover text-ink' : 'text-ink-subtle')}>{l(line.text)}</p>
                ))}
              </div>
            </Card>
          </Section>
        )}

        {step >= 2 && (
          <Section className="step-in" title={x('Ausgelesene Werte', 'Extracted values')} aside={laneBadge('ai')}>
            <Rows>
              {f.extracted.map((e, i) => (
                <div key={i} className={rowClass}>
                  <span className="w-48 shrink-0 text-ink-subtle">{l(e.label)}</span>
                  <span className="flex-1 font-medium tabular-nums">{l(e.value)}</span>
                  {source(e.doc)}
                </div>
              ))}
            </Rows>
          </Section>
        )}

        {step >= 3 && (
          <Section className="step-in" title={x('Prüfung ohne KI', 'Check without AI')} aside={laneBadge('gate')}>
            <Rows>
              {(step >= 4 ? f.checks : f.checks.slice(0, -1)).map((c, i) => (
                <div key={i} className={cn(rowClass, 'step-in')}>
                  {c.pass ? <CheckCircleIcon weight="fill" className="size-4 shrink-0 text-success" /> : <ProhibitIcon weight="bold" className="size-4 shrink-0 text-failure" />}
                  <span className="flex-1">{l(c.label)}</span>
                  <span className={cn('shrink-0 font-medium tabular-nums', !c.pass && 'text-failure')}>{l(c.result)}</span>
                </div>
              ))}
            </Rows>
          </Section>
        )}

        {step >= 5 && (
          <Section className="step-in" title={x('Erklärung mit Quellen', 'Explanation with sources')} aside={laneBadge('ai')}>
            <Rows>
              {f.explain.map((e, i) => <div key={i} className={rowClass}><span className="flex-1">{l(e.text)}</span>{source(e.doc)}</div>)}
            </Rows>
          </Section>
        )}

        {step >= 5 && (
          <Section className="step-in" title={x('Ihr Entscheid', 'Your decision')} aside={laneBadge('person')}>
            <Card className="p-4">
              {decision?.kind === 'signed' ? (
                <div className="flex items-center gap-4">
                  <CheckCircleIcon weight="fill" className="size-8 shrink-0 text-success" />
                  <div className="flex-1 text-sm">
                    <div className="font-medium">{l(f.remedies[decision.remedy])}</div>
                    <div className="mt-0.5 text-ink-subtle">{x('Unterschrieben von', 'Signed by')} {REVIEWER}, {decision.at}. {x('Beleg', 'Evidence')} {evidenceId(s, f.id)}</div>
                  </div>
                  <LinkButton href="#/evidence">{x('Beleg ansehen', 'View evidence')} <ArrowRightIcon /></LinkButton>
                </div>
              ) : decision?.kind === 'returned' ? (
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex-1"><div className="font-medium">{x('Zurück an den Agenten', 'Sent back to the agent')}</div><div className="mt-0.5 text-ink-subtle">«{decision.comment}»</div></div>
                  <Button onClick={() => { dispatch({ type: 'resubmit', id: f.id }); setComment(null); setStep(0); }}>{x('Neu prüfen lassen', 'Run again')}</Button>
                </div>
              ) : comment !== null ? (
                <form onSubmit={(e) => { e.preventDefault(); dispatch({ type: 'return', id: f.id, comment, at: now() }); }}>
                  <label className="mb-2 block text-sm font-medium" htmlFor="comment">{x('Was soll der Agent ändern?', 'What should the agent change?')}</label>
                  <textarea id="comment" autoFocus rows={2} value={comment} onChange={(e) => setComment(e.target.value)} className="w-full resize-none rounded-lg border border-border-secondary bg-transparent px-3 py-2 text-sm outline-none focus:border-edge-focus" />
                  <div className="mt-3 flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setComment(null)}>{x('Abbrechen', 'Cancel')}</Button>
                    <Button type="submit" variant="primary" disabled={!comment.trim()}>{x('Zurückgeben', 'Send back')}</Button>
                  </div>
                </form>
              ) : (
                <>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium">{x('Massnahme wählen', 'Choose a remedy')}</legend>
                    {f.remedies.map((r, i) => (
                      <label key={i} className="flex min-h-9 items-center gap-3 rounded-lg px-2 text-sm hover:bg-hover">
                        <input type="radio" name="remedy" checked={remedy === i} onChange={() => setRemedy(i)} className="size-4 accent-white" /> {l(r)}
                      </label>
                    ))}
                  </fieldset>
                  <div className="mt-4 flex items-center justify-between gap-4 border-t border-divider pt-4">
                    <span className="text-xs text-ink-disabled">{x('Der Agent sendet, meldet oder zahlt nie selbst.', 'The agent never sends, files or pays on its own.')}</span>
                    <div className="flex shrink-0 gap-2">
                      <Button onClick={() => setComment('')}>{x('Zurückgeben', 'Send back')}</Button>
                      <Button variant="primary" onClick={() => dispatch({ type: 'sign', id: f.id, remedy, at: now() })}>{x('Freigeben und unterschreiben', 'Approve and sign')}</Button>
                    </div>
                  </div>
                </>
              )}
            </Card>
          </Section>
        )}
      </div>

      <aside className="w-52 shrink-0 text-sm">
        <h2 className="mb-3 font-medium text-ink-muted">{x('Eigenschaften', 'Properties')}</h2>
        <dl className="space-y-3 [&_dd]:mt-0.5 [&_dt]:text-xs [&_dt]:text-ink-disabled">
          <div><dt>Status</dt><dd><StatusBadge id={f.id} /></dd></div>
          <div><dt>{x('Kunde', 'Client')}</dt><dd>{client.name}</dd></div>
          <div><dt>{x('SEC-Thema', 'SEC topic')}</dt><dd>{l(topic.name)}</dd></div>
          <div><dt>{x('Regel', 'Rule')}</dt><dd>{l(topic.rule)}</dd></div>
          <div><dt>{x('Priorität', 'Priority')}</dt><dd>{f.high ? x('Hoch', 'High') : x('Mittel', 'Medium')}</dd></div>
          <div><dt>{x('Fällig', 'Due')}</dt><dd className="tabular-nums">{f.due}</dd></div>
          <div><dt>{x('Verantwortlich', 'Owner')}</dt><dd>{REVIEWER}</dd></div>
        </dl>
        <h2 className="mb-3 mt-8 font-medium text-ink-muted">{x('Protokoll', 'Audit trail')}</h2>
        <ol className="space-y-3 border-l border-border-tertiary pl-4">
          {STEPS.slice(0, Math.min(step, 5)).map(({ lane, name }, i) => (
            <li key={i}><div>{l(name)}</div><div className="text-xs text-ink-disabled">{laneName[lane]}, 22.12.2026 07:0{i + 1}</div></li>
          ))}
          {decision && (
            <li><div className="font-medium">{decision.kind === 'signed' ? x('Unterschrieben', 'Signed') : x('Zurückgegeben', 'Sent back')}</div><div className="text-xs text-ink-disabled">{REVIEWER}, {decision.at}</div></li>
          )}
          {decision?.kind === 'signed' && (
            <li><div>{x('Abgelegt als', 'Stored as')} {evidenceId(s, f.id)}</div><div className="text-xs text-ink-disabled">{laneName.data}, {decision.at}</div></li>
          )}
        </ol>
      </aside>
    </div>
  );
}
