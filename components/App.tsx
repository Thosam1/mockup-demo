'use client';
import { useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import {
  ArchiveIcon, ArrowCounterClockwiseIcon, BellIcon, CaretUpDownIcon, FileTextIcon, FlowArrowIcon,
  ListChecksIcon, ShieldCheckIcon, SquaresFourIcon, TrayIcon, WarningCircleIcon,
} from '@phosphor-icons/react';
import { CLIENTS, FINDINGS, REVIEWER, type ClientId, type Lang } from '@/lib/data';
import { initial, openFindings, queueSize, reducer } from '@/lib/state';
import { DemoContext, type Ctx } from './ctx';
import { FindingDetail } from './FindingDetail';
import { AnnualReview, Cockpit, EvidencePage, Findings, Queue, Topics, Updates, Workflow } from './screens';
import { Badge, Button, NavItem, cn } from './ui';

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

export function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '');
  const [page = '', id] = hash.replace(/^#\/?/, '').split('/');
  const [s, dispatch] = useReducer(reducer, initial);
  const [lang, setLang] = useState<Lang>('de');
  const [chosen, setClient] = useState<ClientId>('example');
  const main = useRef<HTMLElement>(null);

  const finding = page === 'findings' && id ? FINDINGS.find((f) => f.id === id) : undefined;
  // An open finding decides the client, so a link from the queue never shows the wrong firm.
  const clientId = finding?.client ?? chosen;
  if (finding && finding.client !== chosen) setClient(finding.client);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { main.current?.scrollTo(0, 0); }, [hash]);

  const ctx = useMemo<Ctx>(() => ({
    s, dispatch, lang, setClient,
    x: (de, en) => (lang === 'de' ? de : en),
    l: (t) => t[lang],
    client: CLIENTS.find((c) => c.id === clientId)!,
  }), [s, lang, clientId]);
  const { x, l, client } = ctx;

  const nav = [
    { page: 'cockpit', label: 'Cockpit', icon: <SquaresFourIcon /> },
    { page: 'findings', label: x('Befunde', 'Findings'), icon: <WarningCircleIcon />, count: openFindings(s, client.id).length },
    { page: 'evidence', label: x('Belege', 'Evidence'), icon: <ArchiveIcon /> },
    { page: 'review', label: x('Jahresreview', 'Annual review'), icon: <FileTextIcon /> },
  ];
  const shared = [
    { page: 'workflow', label: x('Ablauf', 'Workflow'), icon: <FlowArrowIcon /> },
    { page: 'topics', label: x('SEC-Themen', 'SEC topics'), icon: <ListChecksIcon /> },
    { page: 'updates', label: x('Regeländerungen', 'Rule updates'), icon: <BellIcon />, count: s.alert ? 0 : 1 },
  ];
  const current = [...nav, ...shared].find((n) => n.page === page);

  const reset = () => {
    dispatch({ type: 'reset' });
    setClient('example');
    window.location.hash = '#/';
  };

  return (
    <DemoContext.Provider value={ctx}>
      <div className="flex h-dvh min-w-[1080px] bg-page text-ink">
        <aside className="flex w-60 shrink-0 flex-col">
          <div className="flex h-12 shrink-0 items-center gap-2 px-(--sidebar-content-inset) text-sm font-semibold tracking-[-0.02em]">
            <ShieldCheckIcon weight="fill" className="size-5 text-accent" /> Project Compliance
          </div>
          <nav className="flex min-h-0 flex-1 flex-col gap-(--sidebar-section-gap) overflow-auto px-(--sidebar-gutter) py-2">
            <NavItem href="#/" active={page === ''} icon={<TrayIcon />} count={queueSize(s)}>{x('Zu prüfen', 'Review queue')}</NavItem>
            <div className="flex flex-col gap-(--sidebar-row-gap)">
              <label className="relative mb-1 flex h-9 items-center rounded-lg border border-border-tertiary bg-button-secondary-bg hover:bg-button-secondary-hover">
                <span className="sr-only">{x('Kunde wählen', 'Choose client')}</span>
                <select
                  value={client.id}
                  onChange={(e) => {
                    setClient(e.target.value as ClientId);
                    // Leave a finding, or a cross-client page, for the chosen client's cockpit.
                    if (id || !nav.some((n) => n.page === page)) window.location.hash = '#/cockpit';
                  }}
                  className="h-full w-full appearance-none truncate rounded-lg bg-transparent pl-2.5 pr-7 text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {CLIENTS.map((c) => <option key={c.id} value={c.id} className="bg-surface-1">{c.name}</option>)}
                </select>
                <CaretUpDownIcon className="pointer-events-none absolute right-2 size-4 text-ink-disabled" />
              </label>
              {nav.map((n) => <NavItem key={n.page} href={`#/${n.page}`} active={page === n.page} icon={n.icon} count={n.count}>{n.label}</NavItem>)}
            </div>
            <div className="flex flex-col gap-(--sidebar-row-gap)">
              <div className="px-(--sidebar-item-inset) pb-1 text-xs text-ink-disabled">{x('Alle Kunden', 'All clients')}</div>
              {shared.map((n) => <NavItem key={n.page} href={`#/${n.page}`} active={page === n.page} icon={n.icon} count={n.count}>{n.label}</NavItem>)}
            </div>
          </nav>
          <div className="flex shrink-0 items-center gap-2.5 px-(--sidebar-content-inset) py-3">
            <span className="flex size-7 items-center justify-center rounded-full bg-active text-xs font-medium">AK</span>
            <div className="text-xs leading-4"><div className="font-medium">{REVIEWER}</div><div className="text-ink-disabled">Compliance Officer</div></div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col py-2 pr-2">
          <div className="flex min-h-0 flex-1 flex-col overflow-clip rounded-xl border border-border-tertiary bg-panel">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-divider pl-5 pr-3 text-sm">
              {nav.some((n) => n.page === page) && <><span className="text-ink-disabled">{client.name}</span><span className="text-ink-disabled">/</span></>}
              {finding
                ? <><a href="#/findings" className="text-ink-disabled hover:text-ink">{current?.label}</a><span className="text-ink-disabled">/</span><span className="truncate"><span className="text-ink-disabled">{finding.id}</span> {l(finding.title)}</span></>
                : <span>{current?.label ?? x('Zu prüfen', 'Review queue')}</span>}
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <Badge tone="outline">{x('Demo, erfundene Daten', 'Demo, invented data')}</Badge>
                <Button size="sm" variant="ghost" onClick={reset}><ArrowCounterClockwiseIcon /> {x('Zurücksetzen', 'Reset')}</Button>
                <div role="group" aria-label={x('Sprache', 'Language')} className="flex rounded-full bg-button-secondary-bg p-0.5">
                  {(['de', 'en'] as const).map((k) => (
                    <button
                      key={k} type="button" aria-pressed={lang === k} onClick={() => setLang(k)}
                      className={cn('h-6 rounded-full px-2.5 text-xs font-medium uppercase outline-none focus-visible:outline-2 focus-visible:outline-accent', lang === k ? 'bg-button-primary-bg text-button-primary-ink' : 'text-ink-subtle hover:text-ink')}
                    >{k}</button>
                  ))}
                </div>
              </div>
            </header>
            <main ref={main} className="min-h-0 flex-1 overflow-y-auto">
              {finding ? <FindingDetail key={finding.id} f={finding} />
                : page === 'cockpit' ? <Cockpit />
                : page === 'findings' ? <Findings />
                : page === 'evidence' ? <EvidencePage />
                : page === 'review' ? <AnnualReview />
                : page === 'workflow' ? <Workflow />
                : page === 'topics' ? <Topics />
                : page === 'updates' ? <Updates />
                : <Queue />}
            </main>
          </div>
        </div>
      </div>
    </DemoContext.Provider>
  );
}
