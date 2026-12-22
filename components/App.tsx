'use client';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import {
  ArchiveIcon, ArrowCounterClockwiseIcon, BellIcon, CaretUpDownIcon, ChatCircleTextIcon, CheckCircleIcon, FileTextIcon, IdentificationCardIcon, MoonIcon, PathIcon, SunIcon, FlowArrowIcon,
  ListChecksIcon, ShieldCheckIcon, SquaresFourIcon, TrayIcon, WarningCircleIcon,
} from '@phosphor-icons/react';
import { CLIENTS, FINDINGS, REVIEWER, type ClientId, type Lang, type Text } from '@/lib/data';
import { initial, openFindings, queueSize, reducer, type State } from '@/lib/state';
import type { Source } from '@/lib/source';
import { TOURS, type TourId } from '@/lib/tours';
import { Chat } from './Chat';
import { Cockpit } from './Cockpit';
import { FormAdv } from './FormAdv';
import { SourcePanel } from './SourcePanel';
import { Start } from './Start';
import { TourEnd, TourStep } from './Tour';
import { DemoContext, type Ctx } from './ctx';
import { FindingDetail } from './FindingDetail';
import { AnnualReview, EvidencePage, Findings, Queue, Topics, Updates, Workflow } from './screens';
import { Badge, Button, LinkButton, NavItem, cn } from './ui';

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

/** The attribute on <html> holds the theme, so no React state is needed. */
function toggleTheme() {
  const html = document.documentElement;
  const light = html.dataset.themeLight !== 'true';
  html.dataset.themeLight = String(light);
  try { localStorage.theme = light ? 'light' : 'dark'; } catch { /* storage blocked: applies until reload */ }
}

export function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '');
  const [page = '', id] = hash.replace(/^#\/?/, '').split('/');
  const [s, dispatch] = useReducer(reducer, initial);
  const [lang, setLang] = useState<Lang>('de');
  const [chosen, setClient] = useState<ClientId>('example');
  const main = useRef<HTMLElement>(null);
  const [src, setSrc] = useState<Source | null>(null);
  const [chat, setChat] = useState(false);
  const [run, setRun] = useState(0); // new chat for every tour
  const [toast, setToast] = useState<Text | null>(null);
  const [tour, setTour] = useState<{ id: TourId; step: number } | null>(null);
  const before = useRef<State[]>([]); // state at the start of each step, for "back"

  const finding = page === 'findings' && id ? FINDINGS.find((f) => f.id === id) : undefined;
  // An open finding decides the client, so a link from the queue never shows the wrong firm.
  const clientId = finding?.client ?? chosen;
  if (finding && finding.client !== chosen) setClient(finding.client);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { main.current?.scrollTo(0, 0); }, [hash]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const activeTour = tour && TOURS.find((t) => t.id === tour.id)!;
  const goTo = useCallback((id: TourId, step: number, state: State) => {
    const next = TOURS.find((t) => t.id === id)!.steps[step];
    before.current[step] = state;
    setTour({ id, step });
    setSrc(next?.src ?? null);
    setChat(!!next?.chat);
    if (next && window.location.hash !== `#/${next.route}`) window.location.hash = `#/${next.route}`;
  }, []);
  const startTour = (id: TourId) => {
    const { start } = TOURS.find((t) => t.id === id)!;
    dispatch({ type: 'restore', state: start });
    setClient('example');
    setRun((n) => n + 1);
    setToast(null);
    goTo(id, 0, start);
  };
  const latest = useRef(s);
  useEffect(() => { latest.current = s; }, [s]);
  const nextStep = useCallback(() => { if (tour) goTo(tour.id, tour.step + 1, latest.current); }, [tour, goTo]);
  const backStep = () => {
    if (!tour || tour.step === 0) return;
    const state = before.current[tour.step - 1];
    dispatch({ type: 'restore', state });
    goTo(tour.id, tour.step - 1, state);
  };
  const endTour = useCallback(() => { setTour(null); setSrc(null); setChat(false); }, []);
  // Browser back or a typed address leaves the tour instead of fighting it.
  useEffect(() => {
    if (!activeTour) return;
    const step = activeTour.steps[tour!.step];
    const allowed = step && [step.route, activeTour.steps[tour!.step + 1]?.route, ...(step.click === 'adv-finding' ? ['findings/F-104'] : [])];
    const check = () => {
      const route = window.location.hash.replace(/^#\/?/, '');
      if (allowed ? !allowed.includes(route) : route === '') endTour();
    };
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, [activeTour, tour, endTour]);
  // Escape closes the top panel. During a tour the tour handles the key.
  useEffect(() => {
    if (tour || (!src && !chat)) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (src) setSrc(null); else setChat(false); } };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [tour, src, chat]);

  const ctx = useMemo<Ctx>(() => ({
    s, dispatch, lang, setClient,
    x: (de, en) => (lang === 'de' ? de : en),
    l: (t) => t[lang],
    client: CLIENTS.find((c) => c.id === clientId)!,
    openSource: setSrc,
    say: setToast,
    tourKey: tour ? `${tour.id}${tour.step}` : '',
  }), [s, lang, clientId, tour]);
  const { x, l, client } = ctx;

  const nav = [
    { page: 'cockpit', label: 'Cockpit', icon: <SquaresFourIcon /> },
    { page: 'findings', label: x('Befunde', 'Findings'), icon: <WarningCircleIcon />, count: openFindings(s, client.id).length },
    { page: 'evidence', label: x('Belege', 'Evidence'), icon: <ArchiveIcon /> },
    { page: 'review', label: x('Jahresreview', 'Annual review'), icon: <FileTextIcon /> },
    { page: 'adv', label: 'Form ADV', icon: <IdentificationCardIcon /> },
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
    endTour();
    setRun((n) => n + 1);
    setToast(null);
    window.location.hash = '#/';
  };
  const start = page === '';

  return (
    <DemoContext.Provider value={ctx}>
      <div className="flex h-dvh min-w-[1080px] bg-page text-ink">
        {!start && <aside inert={!!tour} className="flex w-60 shrink-0 flex-col">
          <div className="flex h-12 shrink-0 items-center gap-2 px-(--sidebar-content-inset) text-sm font-semibold tracking-[-0.02em]">
            <ShieldCheckIcon weight="fill" className="size-5 text-accent" /> Project Compliance
          </div>
          <nav className="flex min-h-0 flex-1 flex-col gap-(--sidebar-section-gap) overflow-auto px-(--sidebar-gutter) py-2">
            <NavItem href="#/queue" active={page === 'queue'} icon={<TrayIcon />} count={queueSize(s)}>{x('Zu prüfen', 'Review queue')}</NavItem>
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
        </aside>}

        <div className={cn('flex min-w-0 flex-1 flex-col', !start && 'py-2 pr-2')}>
          <div className={cn('flex min-h-0 flex-1 flex-col overflow-clip', !start && 'rounded-xl border border-border-tertiary bg-panel')}>
            <header className={cn('flex h-12 shrink-0 items-center gap-2 pl-5 pr-3 text-sm', !start && 'border-b border-divider')}>
              {nav.some((n) => n.page === page) && <><span className="whitespace-nowrap text-ink-disabled">{client.name}</span><span className="text-ink-disabled">/</span></>}
              {finding
                ? <><a href="#/findings" className="text-ink-disabled hover:text-ink">{current?.label}</a><span className="text-ink-disabled">/</span><span className="truncate"><span className="text-ink-disabled">{finding.id}</span> {l(finding.title)}</span></>
                : !start && <span>{current?.label ?? x('Zu prüfen', 'Review queue')}</span>}
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <Badge tone="outline">{x('Demo, erfundene Daten', 'Demo, invented data')}</Badge>
                {!start && <>
                  <Button size="sm" variant="ghost" onClick={reset}><ArrowCounterClockwiseIcon /> {x('Zurücksetzen', 'Reset')}</Button>
                  <LinkButton size="sm" href="#/"><PathIcon /> {x('Touren', 'Tours')}</LinkButton>
                  <Button size="sm" data-tour="chat-button" aria-expanded={chat} onClick={() => setChat(!chat)}><ChatCircleTextIcon /> {x('Belege fragen', 'Ask the evidence')}</Button>
                </>}
                <Button data-tour-free size="sm" onClick={toggleTheme} title={x('Helles oder dunkles Design', 'Light or dark theme')} aria-label={x('Helles oder dunkles Design', 'Light or dark theme')}><SunIcon className="light-mode:hidden" /><MoonIcon className="dark-mode:hidden" /></Button>
                <div data-tour-free role="group" aria-label={x('Sprache', 'Language')} className="flex rounded-full bg-button-secondary-bg p-0.5">
                  {(['de', 'en'] as const).map((k) => (
                    <button
                      key={k} type="button" aria-pressed={lang === k} onClick={() => setLang(k)}
                      className={cn('h-6 rounded-full px-2.5 text-xs font-medium uppercase outline-none focus-visible:outline-2 focus-visible:outline-accent', lang === k ? 'bg-button-primary-bg text-button-primary-ink' : 'text-ink-subtle hover:text-ink')}
                    >{k}</button>
                  ))}
                </div>
              </div>
            </header>
            {/* Room to scroll during a tour, so the card always fits below the highlight. */}
            <main ref={main} className={cn('min-h-0 flex-1 overflow-y-auto', tour && 'pb-[60vh]')}>
              {start ? <Start onStart={startTour} />
                : finding ? <FindingDetail key={finding.id} f={finding} />
                : page === 'cockpit' ? <Cockpit />
                : page === 'findings' ? <Findings />
                : page === 'evidence' ? <EvidencePage />
                : page === 'review' ? <AnnualReview />
                : page === 'adv' ? <FormAdv />
                : page === 'workflow' ? <Workflow />
                : page === 'topics' ? <Topics />
                : page === 'updates' ? <Updates />
                : <Queue />}
            </main>
          </div>
        </div>
      </div>
      <Chat key={run} open={chat && !start} onClose={() => setChat(false)} />
      {src && !start && <SourcePanel src={src} onClose={() => setSrc(null)} showFindingLink={!tour && finding?.id !== src.finding} />}
      <div role="status" className="pointer-events-none fixed bottom-6 left-1/2 z-[120] -translate-x-1/2">
        {toast && !tour && <div className="step-in flex items-center gap-2.5 rounded-full border border-border-primary bg-surface-3 px-4 py-2.5 text-sm shadow-2xl"><CheckCircleIcon weight="fill" className="size-4 text-success" />{l(toast)}</div>}
      </div>
      {activeTour && (tour!.step < activeTour.steps.length
        ? <TourStep key={`${tour!.id}${tour!.step}`} tour={activeTour} index={tour!.step} onNext={nextStep} onBack={backStep} onClose={endTour} />
        : <TourEnd tour={activeTour} onStart={startTour} onExplore={endTour} />)}
    </DemoContext.Provider>
  );
}
