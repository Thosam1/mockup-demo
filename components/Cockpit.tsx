'use client';
import { ArrowRightIcon, CheckCircleIcon, DatabaseIcon, FunnelIcon, RobotIcon, UserIcon } from '@phosphor-icons/react';
import { FINDINGS, REVIEWER, TOPICS, type Control } from '@/lib/data';
import { dueThisMonth, evidence, isSigned, nextFinding, openFindings, reviewProgress } from '@/lib/state';
import { evidenceSource } from '@/lib/source';
import { useDemo } from './ctx';
import { CountUp, Ring } from './visuals';
import { Badge, Card, LinkButton, Page, Rows, Section, cn, rowLink } from './ui';

function ControlRow({ c }: { c: Control }) {
  const { s, x, l } = useDemo();
  const status = c.finding && isSigned(s, c.finding) ? 'approved' : c.status;
  const label = { ready: x('Bereit', 'Ready'), waiting: x('Wartet auf Datei', 'Waiting for file'), review: x('In Prüfung', 'In review'), approved: x('Freigegeben', 'Approved') }[status];
  const dot = { ready: 'bg-accent', waiting: 'bg-amber', review: 'bg-content-3', approved: 'bg-success' }[status];
  const [have, need] = l(c.evidence).match(/\d+/g)?.map(Number) ?? [];
  return (
    <a href={c.finding ? `#/findings/${c.finding}` : '#/evidence'} className={rowLink}>
      <span className="min-w-0 flex-1 truncate">{l(c.name)}</span>
      <span className="w-28 text-ink-subtle">{l(c.owner)}</span>
      <span className="flex w-56 items-center gap-3 text-ink-subtle">
        <span className="w-32 whitespace-nowrap tabular-nums">{l(c.evidence)}</span>
        {need && <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-active"><span className={cn('block h-full rounded-full', have < need ? 'bg-amber' : 'bg-content-3')} style={{ width: `${(have / need) * 100}%` }} /></span>}
      </span>
      <span className="flex w-40 items-center gap-2"><span className={cn('size-2 rounded-full', dot)} />{label}</span>
    </a>
  );
}

const Head = ({ n, label }: { n: number; label: string }) => (
  <h2 className="flex items-baseline gap-2.5"><span className="text-3xl font-semibold tracking-[-0.02em]"><CountUp value={n} /></span><span className="text-sm text-ink-subtle">{label}</span></h2>
);

export function Cockpit() {
  const { s, x, l, client, openSource } = useDemo();
  const all = FINDINGS.filter((f) => f.client === client.id);
  const open = openFindings(s, client.id);
  const records = evidence(s, client.id);
  const next = nextFinding(s, client.id);
  const due = dueThisMonth(s, client.id);
  const city = client.city === 'Genf' ? x('Genf', 'Geneva') : client.city === 'Zürich' ? x('Zürich', 'Zurich') : client.city;

  // Findings sit in the last rows of the grid, so the eye finds them in one place.
  const dots = Array.from({ length: client.controls }, (_, i) => all[i - (client.controls - all.length)]);
  const activity = [
    ...all.flatMap((f) => { const d = s.decisions[f.id]; return d ? [{ key: `d${f.id}`, icon: <UserIcon weight="fill" />, tone: 'bg-button-primary-bg text-button-primary-ink', text: `${REVIEWER}: ${d.kind === 'signed' ? x('unterschrieben', 'signed') : x('zurückgegeben', 'sent back')}, ${l(f.title)}`, at: d.at.slice(11) }] : []; }),
    ...all.map((f) => ({ key: f.id, icon: <FunnelIcon />, tone: 'bg-amber-bg text-amber-ink', text: `${x('Gestoppt', 'Stopped')}: ${l(f.title)}`, at: '07:04' })),
    { key: 'ai', icon: <RobotIcon />, tone: 'bg-accent-hover text-accent', text: x(`${all.reduce((n, f) => n + f.extracted.length, 0)} Werte mit Quelle ausgelesen`, `${all.reduce((n, f) => n + f.extracted.length, 0)} values read, each with a source`), at: '07:02' },
    { key: 'data', icon: <DatabaseIcon />, tone: 'bg-active text-ink-muted', text: x(`${all.reduce((n, f) => n + f.docs.length, 0)} Dokumente gesammelt`, `${all.reduce((n, f) => n + f.docs.length, 0)} documents collected`), at: '07:01' },
  ].slice(0, 5);

  return (
    <Page wide title={client.name} lead={`${city} · ${x('bei der SEC registriert', 'SEC-registered adviser')}`}>
      <div className="grid grid-cols-3 gap-3">
        <Card data-tour="next-action" className="col-span-2 flex flex-col p-6">
          {next ? (
            <>
              <div className="flex items-center gap-3 text-sm text-ink-subtle">{x('Ihr nächster Entscheid', 'Your next decision')} {next.high && <Badge tone="failure">{x('Priorität hoch', 'High priority')}</Badge>}</div>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-balance">{l(next.title)}</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-muted">{l(next.summary)}</p>
              <div className="mt-auto flex items-center gap-4 pt-6">
                <LinkButton data-tour="next-action-btn" variant="primary" href={`#/findings/${next.id}`}>{x('Ansehen und entscheiden', 'Review and decide')} <ArrowRightIcon /></LinkButton>
                <span className="text-sm text-ink-subtle">{x('Fällig am', 'Due on')} <span className="tabular-nums">{next.due}</span></span>
              </div>
            </>
          ) : open.length ? (
            <div className="my-auto"><h2 className="text-2xl font-semibold tracking-[-0.02em]">{x('Der Agent arbeitet', 'The agent is working')}</h2><p className="mt-2 text-sm text-ink-muted">{x('Sie haben Fälle zurückgegeben. Im Moment wartet nichts auf Sie.', 'You sent cases back. Nothing is waiting for you right now.')}</p><LinkButton className="mt-5" href="#/findings">{x('Befunde ansehen', 'View findings')} <ArrowRightIcon /></LinkButton></div>
          ) : (
            <div className="my-auto"><CheckCircleIcon weight="fill" className="pop size-9 text-success" /><h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em]">{x('Alle Befunde sind erledigt', 'All findings are closed')}</h2><LinkButton variant="primary" className="mt-5" href="#/review">{s.reviews[client.id] ? x('Jahresreview ansehen', 'View annual review') : x('Jahresreview unterschreiben', 'Sign the annual review')} <ArrowRightIcon /></LinkButton></div>
          )}
        </Card>

        <Card className="flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-sm text-ink-subtle">{x('Entwurf Jahresreview', 'Annual review draft')}</h2><LinkButton size="sm" variant="ghost" href="#/review">{x('Öffnen', 'Open')} <ArrowRightIcon /></LinkButton></div>
          <Ring
            className="my-auto" center={<span className="whitespace-pre"><CountUp value={reviewProgress(s, client.id)} />{x(' %', '%')}</span>}
            segments={TOPICS.map((t) => {
              const f = open.find((o) => o.topic === t.n);
              const e = records.find((r) => r.topic === t.n);
              return { key: t.n, done: !f, label: `${l(t.name)}: ${f ? x('offen', 'open') : x('belegt', 'proven')}`, ...(f ? { href: `#/findings/${f.id}` } : e ? { onClick: () => openSource(evidenceSource(e)) } : {}) };
            })}
          />
        </Card>

        <Card className="p-5">
          <Head n={client.controls} label={x('Kontrollen überwacht', 'controls tracked')} />
          <div className="mt-4 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5">
            {dots.map((f, i) => {
              const style = { animationDelay: `${i * 9}ms` };
              if (!f) return <span key={i} aria-hidden style={style} className="pop aspect-square rounded-[3px] bg-content-4/50" />;
              const signed = isSigned(s, f.id);
              return <a key={i} href={`#/findings/${f.id}`} style={style} title={`${l(f.title)}: ${signed ? x('erledigt', 'closed') : x('offen', 'open')}`} aria-label={`${l(f.title)}: ${signed ? x('erledigt', 'closed') : x('offen', 'open')}`} className={cn('pop aspect-square rounded-[3px] outline-offset-2 transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-accent', signed ? 'bg-success' : 'bg-amber')} />;
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-subtle">
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-content-4/50" />{client.controls - all.length} {x('ohne Befund', 'no finding')}</span>
            <a href="#/findings" className="flex items-center gap-1.5 hover:text-ink"><span className="size-2 rounded-[2px] bg-amber" />{open.length} {open.length === 1 ? x('offener Befund', 'open finding') : x('offene Befunde', 'open findings')}</a>
            {open.length < all.length && <span className="flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-success" />{all.length - open.length} {x('erledigt', 'closed')}</span>}
          </div>
        </Card>

        <Card className="p-5">
          <Head n={due.length} label={x('diesen Monat fällig', 'due this month')} />
          <ol className="relative mt-4 space-y-2.5 text-sm before:absolute before:bottom-2 before:left-[3.5px] before:top-2 before:w-px before:bg-border-secondary">
            {due.map((d) => (
              <li key={d.date + d.name.en} className="relative flex items-center gap-3 pl-5">
                <span aria-hidden className={cn('absolute left-0 size-2 rounded-full', d.finding ? 'bg-amber' : 'bg-content-3')} />
                <span className="w-11 shrink-0 text-xs tabular-nums text-ink-subtle">{d.date.slice(0, 6)}</span>
                {d.finding ? <a href={`#/findings/${d.finding}`} className="leading-5 hover:underline">{l(d.name)}</a> : <span className="truncate text-ink-muted">{l(d.name)}</span>}
              </li>
            ))}
          </ol>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm text-ink-subtle">{x('Heute passiert', 'Today')}</h2>
          <ol className="mt-4 space-y-2.5 text-sm">
            {activity.map((a, i) => (
              <li key={a.key} className="step-in flex items-center gap-3" style={{ animationDelay: `${i * 70}ms`, animationFillMode: 'both' }}>
                <span aria-hidden className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', a.tone)}>{a.icon}</span>
                <span className="min-w-0 flex-1 leading-5">{a.text}</span><span className="text-xs tabular-nums text-ink-subtle">{a.at}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <Section className="mt-7" title={x('Kontrollen im Dezember', 'Controls in December')}>
        <div className="flex gap-3 px-4 pb-2 text-xs text-ink-subtle"><span className="flex-1">{x('Kontrolle', 'Control')}</span><span className="w-28">{x('Verantwortlich', 'Owner')}</span><span className="w-56">{x('Belege', 'Evidence')}</span><span className="w-40">Status</span></div>
        <Rows>{client.rows.map((c) => <ControlRow key={c.name.en} c={c} />)}</Rows>
      </Section>
    </Page>
  );
}
