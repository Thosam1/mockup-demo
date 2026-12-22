'use client';
import { useState } from 'react';
import {
  ArchiveIcon, ArrowRightIcon, ArrowSquareOutIcon, BellIcon, CheckCircleIcon, CircleDashedIcon, DownloadSimpleIcon,
  FileTextIcon, FunnelIcon, RobotIcon, UserIcon, WarningCircleIcon,
} from '@phosphor-icons/react';
import { ALERT, CLIENTS, EVIDENCE, FINDINGS, PHASES, REVIEWER, TOPICS, type Control, type Topic } from '@/lib/data';
import { evidence, isSigned, openFindings, reviewProgress, reviewReady, waiting } from '@/lib/state';
import { now, useDemo } from './ctx';
import { Badge, Bar, Button, Card, LinkButton, Page, Rows, Section, cn, rowClass, rowLink, type Tone } from './ui';

export function StatusBadge({ id }: { id: string }) {
  const { s, x } = useDemo();
  const d = s.decisions[id];
  if (d?.kind === 'signed') return <Badge tone="success">{x('Erledigt', 'Closed')}</Badge>;
  if (d?.kind === 'returned') return <Badge tone="ai">{x('Beim Agenten', 'With agent')}</Badge>;
  return <Badge tone="gate">{x('Wartet auf Sie', 'Waiting on you')}</Badge>;
}

const clientName = (id: string) => CLIENTS.find((c) => c.id === id)!.name;

function FindingRow({ id, showClient }: { id: string; showClient?: boolean }) {
  const { x, l } = useDemo();
  const f = FINDINGS.find((y) => y.id === id)!;
  return (
    <a href={`#/findings/${f.id}`} className={rowLink}>
      <WarningCircleIcon weight={f.high ? 'fill' : 'regular'} className={cn('size-4 shrink-0', f.high ? 'text-failure' : 'text-amber')} aria-label={f.high ? x('Priorität hoch', 'High priority') : x('Priorität mittel', 'Medium priority')} />
      <span className="w-12 shrink-0 text-xs tabular-nums text-ink-disabled">{f.id}</span>
      <span className="min-w-0 flex-1 truncate">{l(f.title)}</span>
      <span className="w-52 shrink-0 truncate text-xs text-ink-subtle">{showClient ? clientName(f.client) : l(TOPICS[f.topic - 1].name)}</span>
      <span className="w-20 shrink-0 text-xs tabular-nums text-ink-subtle">{f.due}</span>
      <span className="flex w-28 shrink-0 justify-end"><StatusBadge id={f.id} /></span>
    </a>
  );
}

export function Queue() {
  const { s, x, l, setClient } = useDemo();
  const list = waiting(s);
  const high = list.filter((f) => f.high);
  const rest = list.filter((f) => !f.high);
  const ready = CLIENTS.filter((c) => reviewReady(s, c.id));
  const other = !s.requestReleased || !s.alert || ready.length > 0;
  return (
    <Page wide title={x('Zu prüfen', 'Review queue')} lead={x('Die Agenten haben vorbereitet, die festen Prüfungen haben gestoppt. Jetzt braucht es Ihren Entscheid.', 'The agents have prepared, the fixed checks have stopped. Now your decision is needed.')}>
      {high.length > 0 && <Section title={x('Priorität hoch', 'High priority')}><Rows>{high.map((f) => <FindingRow key={f.id} id={f.id} showClient />)}</Rows></Section>}
      {rest.length > 0 && <Section title={x('Priorität mittel', 'Medium priority')}><Rows>{rest.map((f) => <FindingRow key={f.id} id={f.id} showClient />)}</Rows></Section>}
      {other && (
        <Section title={x('Weitere Freigaben', 'Other approvals')}>
          <Rows>
            {ready.map((c) => (
              <a key={c.id} href="#/review" onClick={() => setClient(c.id)} className={rowLink}>
                <FileTextIcon className="size-4 shrink-0 text-ink-subtle" /><span className="flex-1">{x('Jahresreview unterschreiben', 'Sign the annual review')}</span><span className="text-xs text-ink-subtle">{c.name}</span>
              </a>
            ))}
            {!s.requestReleased && (
              <a href="#/evidence" onClick={() => setClient('example')} className={rowLink}>
                <ArchiveIcon className="size-4 shrink-0 text-ink-subtle" /><span className="flex-1">{x('SEC verlangt die Gebührenkontrolle 2024', 'SEC requests the 2024 fee check')}</span><span className="text-xs text-ink-subtle">Example Wealth AG</span>
              </a>
            )}
            {!s.alert && (
              <a href="#/updates" className={rowLink}>
                <BellIcon className="size-4 shrink-0 text-ink-subtle" /><span className="flex-1">{l(ALERT.title)}</span><span className="text-xs text-ink-subtle">{x('Alle Kunden', 'All clients')}</span>
              </a>
            )}
          </Rows>
        </Section>
      )}
      {list.length === 0 && !other && <Card className="p-10 text-center text-sm text-ink-subtle">{x('Nichts zu prüfen.', 'Nothing to review.')}</Card>}
    </Page>
  );
}

function ControlRow({ c }: { c: Control }) {
  const { s, x, l } = useDemo();
  const status = c.finding && isSigned(s, c.finding) ? 'approved' : c.status;
  const label = { ready: x('Bereit', 'Ready'), waiting: x('Wartet auf Datei', 'Waiting for file'), review: x('In Prüfung', 'In review'), approved: x('Freigegeben', 'Approved') }[status];
  const dot = { ready: 'bg-accent', waiting: 'bg-amber', review: 'bg-content-3', approved: 'bg-success' }[status];
  const cells = (
    <>
      <span className="flex-1">{l(c.name)}</span>
      <span className="w-28 text-ink-subtle">{l(c.owner)}</span>
      <span className="w-36 tabular-nums text-ink-subtle">{l(c.evidence)}</span>
      <span className="flex w-40 items-center gap-2"><span className={cn('size-2 rounded-full', dot)} />{label}</span>
    </>
  );
  return c.finding ? <a href={`#/findings/${c.finding}`} className={rowLink}>{cells}</a> : <a href="#/evidence" className={rowLink}>{cells}</a>;
}

export function Cockpit() {
  const { s, x, client } = useDemo();
  const open = openFindings(s, client.id).length;
  const progress = reviewProgress(s, client.id);
  const closed = FINDINGS.filter((f) => f.client === client.id && f.due.endsWith('.12.2026') && isSigned(s, f.id)).length;
  const stats = [
    { n: client.controls, label: x('Kontrollen überwacht', 'controls tracked') },
    { n: open, label: x('offene Befunde', 'open findings'), href: '#/findings' },
    { n: client.due - closed, label: x('diesen Monat fällig', 'due this month') },
  ];
  return (
    <Page title={client.name} lead={`${client.city === 'Genf' ? x('Genf', 'Geneva') : client.city === 'Zürich' ? x('Zürich', 'Zurich') : client.city} · ${x('bei der SEC registriert', 'SEC-registered adviser')}`}>
      <div className="mb-7 grid grid-cols-3 gap-3">
        {stats.map((k) => {
          const body = <><div className="text-3xl font-semibold tabular-nums tracking-[-0.02em]">{k.n}</div><div className="mt-1 text-sm text-ink-subtle">{k.label}</div></>;
          return <Card key={k.label} className="overflow-hidden">{k.href ? <a href={k.href} className="block p-4 hover:bg-hover">{body}</a> : <div className="p-4">{body}</div>}</Card>;
        })}
      </div>
      <Section title={x('Kontrollen im Dezember', 'Controls in December')}>
        <div className="flex gap-3 px-4 pb-2 text-xs text-ink-disabled"><span className="flex-1">{x('Kontrolle', 'Control')}</span><span className="w-28">{x('Verantwortlich', 'Owner')}</span><span className="w-36">{x('Belege', 'Evidence')}</span><span className="w-40">Status</span></div>
        <Rows>{client.rows.map((c) => <ControlRow key={c.name.en} c={c} />)}</Rows>
      </Section>
      <Section title={x('Entwurf Jahresreview', 'Annual review draft')} aside={<span className="text-sm tabular-nums">{progress}{x(' %', '%')}</span>}>
        <Bar value={progress} />
        <LinkButton href="#/review" className="mt-4">{x('Entwurf öffnen', 'Open draft')} <ArrowRightIcon /></LinkButton>
      </Section>
    </Page>
  );
}

export function Findings() {
  const { s, x, client } = useDemo();
  const [filter, setFilter] = useState<'open' | 'closed' | 'all'>('open');
  const all = FINDINGS.filter((f) => f.client === client.id);
  const list = all.filter((f) => filter === 'all' || isSigned(s, f.id) === (filter === 'closed'));
  const tabs = [['open', x('Offen', 'Open')], ['closed', x('Erledigt', 'Closed')], ['all', x('Alle', 'All')]] as const;
  return (
    <Page wide title={x('Befunde', 'Findings')} lead={x('Jeder Befund bleibt offen, bis die Korrektur dokumentiert und unterschrieben ist.', 'Each finding stays open until the fix is documented and signed.')}
      actions={tabs.map(([k, label]) => <Button key={k} variant="ghost" aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</Button>)}>
      {list.length ? <Rows>{list.map((f) => <FindingRow key={f.id} id={f.id} />)}</Rows> : <Card className="p-10 text-center text-sm text-ink-subtle">{filter === 'closed' ? x('Noch kein Befund erledigt.', 'No finding closed yet.') : x('Keine offenen Befunde.', 'No open findings.')}</Card>}
    </Page>
  );
}

function OrderBadge({ order }: { order: Topic['order'] }) {
  const { x } = useDemo();
  const tone: Record<Topic['order'], Tone> = { first: 'person', second: 'neutral', later: 'outline' };
  return <Badge tone={tone[order]}>{{ first: x('Zuerst', 'First'), second: x('Danach', 'Second'), later: x('Später', 'Later') }[order]}</Badge>;
}

export function Topics() {
  const { x, l } = useDemo();
  const [n, setN] = useState(8);
  const topic = TOPICS[n - 1];
  const f = FINDINGS.find((y) => y.topic === n);
  return (
    <Page wide title={x('Zehn SEC-Themen', 'Ten SEC topics')} lead={x('Rule 206(4)-7 verlangt passende schriftliche Regeln und eine jährliche Prüfung. Die Marke zeigt, was wir zuerst bauen.', 'Rule 206(4)-7 requires suitable written policies and a yearly review. The tag shows what we build first.')}>
      <div className="flex items-start gap-6">
        <div className="min-w-0 flex-1">
          <Rows>
            {TOPICS.map((y) => (
              <button key={y.n} type="button" aria-pressed={n === y.n} onClick={() => setN(y.n)} className={cn(rowLink, n === y.n && 'bg-active')}>
                <span className="w-5 text-xs tabular-nums text-ink-disabled">{y.n}</span><span className="flex-1">{l(y.name)}</span><OrderBadge order={y.order} />
              </button>
            ))}
          </Rows>
        </div>
        <Card className="w-[26rem] shrink-0 p-5 text-sm">
          <h2 className="mb-4 text-lg font-semibold tracking-[-0.02em]">{l(topic.name)}</h2>
          <dl className="space-y-4 [&_dt]:mb-0.5 [&_dt]:text-xs [&_dt]:text-ink-disabled">
            <div><dt>{x('Regel', 'Rule')}</dt><dd>{l(topic.rule)}</dd></div>
            <div><dt>{x('Wieso', 'Why')}</dt><dd>{l(topic.why)}</dd></div>
            <div><dt>{x('Was das Tool macht', 'What the tool does')}</dt><dd>{l(topic.does)}</dd></div>
            <div><dt>{x('Beispiel (erfunden)', 'Example (invented)')}</dt><dd>{l(topic.example)}</dd></div>
          </dl>
          <LinkButton href={f ? `#/findings/${f.id}` : '#/evidence'} className="mt-5">{x('Beispiel öffnen', 'Open example')} <ArrowRightIcon /></LinkButton>
        </Card>
      </div>
    </Page>
  );
}

export function Workflow() {
  const { x, l } = useDemo();
  const [i, setI] = useState(3);
  const p = PHASES[i];
  const roles: { tone: Tone; icon: React.ReactNode; who: string; text: string }[] = [
    { tone: 'ai', icon: <RobotIcon />, who: x('KI-Agent', 'AI agent'), text: l(p.agent) },
    { tone: 'gate', icon: <FunnelIcon />, who: x('Feste Prüfung', 'Fixed check'), text: l(p.check) },
    { tone: 'person', icon: <UserIcon weight="fill" />, who: x('Mensch', 'Person'), text: l(p.person) },
  ];
  return (
    <Page title={x('Ablauf in sechs Phasen', 'Workflow in six phases')} lead={x('In jeder Phase gilt: Der Agent bereitet vor, eine feste Prüfung stoppt Fehler, eine Person entscheidet.', 'In every phase the agent prepares, a fixed check stops errors, and a person decides.')}>
      <div className="mb-6 grid grid-cols-6 gap-1.5">
        {PHASES.map((y, k) => (
          <button key={k} type="button" aria-pressed={i === k} onClick={() => setI(k)} className={cn('rounded-lg border px-3 py-2.5 text-left outline-none focus-visible:outline-2 focus-visible:outline-accent', i === k ? 'border-border-primary bg-active' : 'border-border-tertiary hover:bg-hover')}>
            <div className="text-xs tabular-nums text-ink-disabled">{k + 1}</div><div className="mt-0.5 truncate text-sm font-medium">{l(y.name)}</div>
          </button>
        ))}
      </div>
      <div key={i} className="step-in">
        <div className="mb-7 grid grid-cols-3 gap-3">
          {roles.map((r) => <Card key={r.who} className="p-4"><Badge tone={r.tone}>{r.icon}{r.who}</Badge><p className="mt-3 text-sm">{r.text}</p></Card>)}
        </div>
        <Section title={l(p.outputTitle)} aside={p.later && <Badge tone="outline">{x('Später, nicht in Version 1', 'Later, not in version 1')}</Badge>}>
          <Rows>
            {p.output.map((o, k) => (
              <div key={k} className={rowClass}>
                {o.state === 'ok' ? <CheckCircleIcon weight="fill" className="size-4 shrink-0 text-success" /> : <CircleDashedIcon className="size-4 shrink-0 text-amber" />}
                <span className="flex-1">{l(o.left)}</span><span className="text-ink-subtle">{l(o.right)}</span>
              </div>
            ))}
          </Rows>
          {p.link && <LinkButton href={p.link.href} className="mt-4">{l(p.link.label)} <ArrowRightIcon /></LinkButton>}
        </Section>
      </div>
    </Page>
  );
}

export function EvidencePage() {
  const { s, dispatch, x, l, client } = useDemo();
  const record = EVIDENCE[0]; // Fee check 2024, the record the SEC asks for.
  const list = evidence(s, client.id);
  const download = () => {
    const text = [
      x('DEMO, erfundene Daten', 'DEMO, invented data'), '', `${record.id}  ${l(record.name)}`, clientName(record.client),
      `${x('Ergebnis', 'Result')}: ${l(record.result)}`, `${x('Datum', 'Date')}: ${record.date}`, `${x('Prüfer', 'Reviewer')}: ${record.by}`,
      `${x('Freigegeben', 'Released')}: ${s.requestReleased}`,
    ].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.id}-demo.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Page wide title={x('Belege', 'Evidence')} lead={x('Jede Kontrolle mit Ergebnis, Datum und Prüfer. Rule 204-2 verlangt meist fünf Jahre Aufbewahrung.', 'Every control with result, date and reviewer. Rule 204-2 usually requires five years of retention.')}>
      {client.id === record.client && (
        <Card className="mb-7 p-5">
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="font-medium">{x('Die SEC verlangt die Gebührenkontrolle von 2024', 'The SEC asks for the 2024 fee check')}</div>
              <p className="mt-1 text-sm text-ink-subtle">{s.requestReleased ? `${x('Freigegeben von', 'Released by')} ${REVIEWER}, ${s.requestReleased}. ${x('Die Firma sendet das Paket selbst.', 'The firm sends the package itself.')}` : x('Der Agent hat den Beleg gefunden. Geben Sie das Paket frei, danach sendet es die Firma.', 'The agent has found the record. Release the package, then the firm sends it.')}</p>
            </div>
            {s.requestReleased
              ? <Button onClick={download}><DownloadSimpleIcon /> {x('Paket exportieren', 'Export package')}</Button>
              : <Button variant="primary" onClick={() => dispatch({ type: 'release', at: now() })}>{x('Paket freigeben', 'Release package')}</Button>}
          </div>
          <dl className="mt-4 grid grid-cols-4 gap-4 border-t border-divider pt-4 text-sm [&_dt]:text-xs [&_dt]:text-ink-disabled">
            <div><dt>{x('Beleg', 'Record')}</dt><dd>{record.id}</dd></div><div><dt>{x('Ergebnis', 'Result')}</dt><dd>{l(record.result)}</dd></div>
            <div><dt>{x('Datum', 'Date')}</dt><dd>{record.date}</dd></div><div><dt>{x('Prüfer', 'Reviewer')}</dt><dd>{record.by}</dd></div>
          </dl>
        </Card>
      )}
      <Section title={x('Archiv', 'Archive')} aside={<span className="text-xs text-ink-disabled">{list.length} {x('Belege', 'records')}</span>}>
        <Rows>
          {list.map((e) => {
            const cells = (
              <>
                <span className="w-14 shrink-0 text-xs tabular-nums text-ink-disabled">{e.id}</span>
                <span className="w-72 shrink-0 truncate">{l(e.name)}</span>
                <span className="min-w-0 flex-1 truncate text-ink-subtle">{l(e.result)}</span>
                <span className="w-24 shrink-0 text-xs text-ink-subtle">{e.by}</span><span className="w-20 shrink-0 text-right text-xs tabular-nums text-ink-subtle">{e.date}</span>
              </>
            );
            return e.finding ? <a key={e.id} href={`#/findings/${e.finding}`} className={rowLink}>{cells}</a> : <div key={e.id} className={rowClass}>{cells}</div>;
          })}
        </Rows>
      </Section>
    </Page>
  );
}

export function AnnualReview() {
  const { s, dispatch, x, l, client } = useDemo();
  const progress = reviewProgress(s, client.id);
  const open = openFindings(s, client.id);
  const records = evidence(s, client.id);
  const signedAt = s.reviews[client.id];
  return (
    <Page title={x('Jahresreview 2026', 'Annual review 2026')} lead={signedAt ? x('Bericht nach Rule 206(4)-7. Jede Aussage verweist auf einen Beleg.', 'Report under Rule 206(4)-7. Every statement points to a record.') : x('Entwurf nach Rule 206(4)-7. Jede Aussage verweist auf einen Beleg.', 'Draft under Rule 206(4)-7. Every statement points to a record.')}
      actions={signedAt ? <Badge tone="success">{x('Unterschrieben', 'Signed')}</Badge> : <Button variant="primary" disabled={open.length > 0} onClick={() => dispatch({ type: 'signReview', client: client.id, at: now() })}>{x('Prüfen und unterschreiben', 'Review and sign')}</Button>}>
      <div className="mb-7">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-ink-subtle">
            {signedAt ? `${REVIEWER}, ${signedAt}` : open.length === 0 ? x('Bereit zur Unterschrift', 'Ready to sign')
              : open.length === 1 ? x('1 offener Befund sperrt die Unterschrift', '1 open finding blocks the signature')
              : x(`${open.length} offene Befunde sperren die Unterschrift`, `${open.length} open findings block the signature`)}
          </span>
          <span className="tabular-nums">{progress}{x(' %', '%')}</span>
        </div>
        <Bar value={progress} />
      </div>
      <Rows>
        {TOPICS.map((y) => {
          const f = open.find((o) => o.topic === y.n);
          const e = records.find((r) => r.topic === y.n);
          return (
            <a key={y.n} href={f ? `#/findings/${f.id}` : '#/evidence'} className={rowLink}>
              <span className="w-5 text-xs tabular-nums text-ink-disabled">{y.n}</span>
              <span className="w-56 shrink-0">{l(y.name)}</span>
              <span className="min-w-0 flex-1 truncate text-ink-subtle">{f ? l(f.title) : e?.finding ? l(e.result) : x('Kontrolle geprüft, keine Abweichung', 'Control tested, no exception')}</span>
              {f ? <Badge tone="gate">{f.id} {x('offen', 'open')}</Badge> : <Badge tone="success">{e?.id}</Badge>}
            </a>
          );
        })}
        {s.alert?.approved && (
          <a href="#/updates" className={rowLink}><span className="w-5 text-xs text-ink-disabled">+</span><span className="flex-1">{l(ALERT.action)}</span><Badge tone="neutral">{x('Neu aus SEC Risk Alert', 'New from SEC risk alert')}</Badge></a>
        )}
      </Rows>
    </Page>
  );
}

export function Updates() {
  const { s, dispatch, x, l } = useDemo();
  const facts = [
    [x('Was sich geändert hat', 'What changed'), l(ALERT.changed)], [x('Dringlichkeit', 'Urgency'), l(ALERT.urgency)],
    [x('Betroffen', 'Affected'), l(ALERT.affected)], [x('Vorschlag', 'Proposed action'), l(ALERT.action)],
  ];
  return (
    <Page title={x('Regeländerungen', 'Rule updates')} lead={x('Der Agent liest nur amtliche Quellen. Ohne Freigabe ändert sich kein Ablauf.', 'The agent reads official sources only. No workflow changes without approval.')}>
      <Card className="p-5">
        <div className="mb-5 flex items-start justify-between gap-6">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.02em]">{l(ALERT.title)}</h2>
            <a href={ALERT.source} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-link hover:underline">SEC Division of Examinations, {ALERT.date} <ArrowSquareOutIcon /></a>
          </div>
          {s.alert ? <Badge tone={s.alert.approved ? 'success' : 'neutral'}>{s.alert.approved ? x('Freigegeben', 'Approved') : x('Abgelehnt', 'Rejected')}</Badge> : <Badge tone="gate">{x('Wartet auf Sie', 'Waiting on you')}</Badge>}
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-5 text-sm">
          {facts.map(([k, v]) => <div key={k}><dt className="mb-0.5 text-xs text-ink-disabled">{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-divider pt-4">
          {s.alert ? (
            <><span className="text-sm text-ink-subtle">{REVIEWER}, {s.alert.at}</span>{s.alert.approved && <LinkButton href="#/review">{x('Im Jahresreview ansehen', 'View in annual review')} <ArrowRightIcon /></LinkButton>}</>
          ) : (
            <><span className="text-xs text-ink-disabled">{x('Gilt für alle drei Kunden', 'Applies to all three clients')}</span>
              <div className="flex gap-2"><Button onClick={() => dispatch({ type: 'alert', approved: false, at: now() })}>{x('Ablehnen', 'Reject')}</Button><Button variant="primary" onClick={() => dispatch({ type: 'alert', approved: true, at: now() })}>{x('Änderung freigeben', 'Approve change')}</Button></div></>
          )}
        </div>
      </Card>
    </Page>
  );
}
