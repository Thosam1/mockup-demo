'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, CursorClickIcon, XIcon } from '@phosphor-icons/react';
import { TOURS, type Step, type Tour as TourData } from '@/lib/tours';
import { useDemo } from './ctx';
import { reducedMotion } from './visuals';
import { Button, cn } from './ui';

type Box = { x: number; y: number; w: number; h: number };
const find = (name?: string) => (name ? document.querySelector<HTMLElement>(`[data-tour="${name}"]`) : null);
const measure = (el: Element | null, pad: number): Box | null => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad);
  const right = Math.min(innerWidth - 4, r.right + pad), bottom = Math.min(innerHeight - 4, r.bottom + pad);
  return right > x && bottom > y ? { x, y, w: right - x, h: bottom - y } : null;
};
const same = (a: Box | null, b: Box | null) => a === b || (!!a && !!b && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) < 0.5);

/** Right, left, below or above the highlight: the first place where the card fits. */
function placeCard(t: Box | null, w: number, h: number) {
  const gap = 14, W = innerWidth, H = innerHeight;
  const cx = (v: number) => Math.min(Math.max(12, v), W - w - 12), cy = (v: number) => Math.min(Math.max(12, v), H - h - 12);
  if (!t) return { left: (W - w) / 2, top: (H - h) / 2 };
  if (t.x + t.w + gap + w < W - 8) return { left: t.x + t.w + gap, top: cy(t.y) };
  if (t.x - gap - w > 8) return { left: t.x - gap - w, top: cy(t.y) };
  if (t.y + t.h + gap + h < H - 8) return { left: cx(t.x), top: t.y + t.h + gap };
  if (t.y - gap - h > 8) return { left: cx(t.x), top: t.y - gap - h };
  return { left: W - w - 12, top: H - h - 12 };
}

// Where the last step ended, so the next one glides from there.
const trail: { target: Box | null; pos: { left: number; top: number } } = { target: null, pos: { left: -9999, top: 0 } };

/** One step: highlights the real element and reacts when it is clicked. */
export function TourStep({ tour, index, onNext, onBack, onClose }: { tour: TourData; index: number; onNext: () => void; onBack: () => void; onClose: () => void }) {
  const { x, l } = useDemo();
  const step: Step = tour.steps[index];
  const [target, setTarget] = useState(trail.target);
  const [spot, setSpot] = useState<Box | null>(null);
  const [clicked, setClicked] = useState(false);
  const [nudge, setNudge] = useState(0);
  const [pos, setPos] = useState(trail.pos);
  useEffect(() => { trail.target = target; trail.pos = pos; }, [target, pos]);
  const card = useRef<HTMLDivElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const last = index === tour.steps.length - 1;

  // Follow the element: it can appear late, scroll or slide in.
  useEffect(() => {
    let id = 0, scrolled = false;
    const tick = () => {
      const el = find(step.target);
      if (el && !scrolled) {
        scrolled = true;
        const main = el.closest('main');
        const button = find(step.click); // must stay visible too, if it sits above the highlight
        const top = Math.min(el.getBoundingClientRect().top, button && main?.contains(button) ? button.getBoundingClientRect().top : Infinity);
        if (main) main.scrollTo({ top: main.scrollTop + top - main.getBoundingClientRect().top - 56, behavior: reducedMotion() ? 'auto' : 'smooth' });
      }
      const a = measure(el, 6), b = measure(find(step.click), 3);
      setTarget((o) => (same(o, a) ? o : a));
      setSpot((o) => (same(o, b) ? o : b));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [step]);

  useLayoutEffect(() => {
    const place = () => { const r = card.current!; setPos((o) => { const n = placeCard(target, r.offsetWidth, r.offsetHeight); return o.left === n.left && o.top === n.top ? o : n; }); };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  });
  useEffect(() => { nextButton.current?.focus({ preventScroll: true }); }, []);

  // Only the highlighted click, sources and form choices work during a step, so nobody gets lost.
  useEffect(() => {
    const guard = (e: Event) => {
      const t = e.target as Element;
      if (t.closest('[data-tour-free]')) return;
      const hit = step.click && t.closest(`[data-tour="${step.click}"]`);
      if (hit) {
        if (e.type !== 'click') return;
        if (step.stay) setClicked(true);
        else setTimeout(onNext); // after the element's own handler
        return;
      }
      if (t.closest('[data-tour="source-close"]')) return; // closing an extra document never moves the tour
      if (find(step.target)?.contains(t) && t.closest('[data-trace], label, input[type=radio]')) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.type === 'click') setNudge((n) => n + 1);
    };
    document.addEventListener('click', guard, true);
    document.addEventListener('mousedown', guard, true);
    return () => { document.removeEventListener('click', guard, true); document.removeEventListener('mousedown', guard, true); };
  }, [step, onNext]);

  const next = () => {
    const el = !clicked && step.click ? (find(step.click) as HTMLButtonElement | null) : null;
    if (el && !el.disabled) el.click(); // the guard above moves on
    else onNext();
  };
  const latest = useRef({ next, onBack, onClose });
  useEffect(() => { latest.current = { next, onBack, onClose }; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as Element).closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') latest.current.next();
      else if (e.key === 'ArrowLeft') latest.current.onBack();
      else if (e.key === 'Escape') latest.current.onClose();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const parts = [
    { label: x('Was', 'What'), text: l(step.what) },
    { label: x('Warum es zählt', 'Why it matters'), text: l(step.why) },
  ];
  return (
    <div className="pointer-events-none fixed inset-0 z-[200]">
      {target
        ? <div className="tour-move absolute rounded-xl border border-accent shadow-[0_0_0_9999px_var(--tour-dim)]" style={{ left: target.x, top: target.y, width: target.w, height: target.h }} />
        : <div className="absolute inset-0 bg-(--tour-dim)" />}
      {spot && !clicked && (
        <div className="tour-move absolute" style={{ left: spot.x, top: spot.y, width: spot.w, height: spot.h }}>
          <div key={nudge} className="ring-pulse size-full rounded-2xl border-2 border-accent" />
        </div>
      )}
      <div
        ref={card} data-tour-free role="dialog" aria-label={l(step.title)}
        className="tour-move pointer-events-auto absolute w-[23rem] rounded-xl border border-border-primary bg-surface-3 p-4 shadow-2xl" style={pos}
      >
        <div className="mb-3 flex items-center gap-3">
          <div aria-hidden className="flex flex-1 gap-1">{tour.steps.map((_, i) => <span key={i} className={cn('h-1 flex-1 rounded-full transition-colors duration-300', i <= index ? 'bg-accent' : 'bg-active')} />)}</div>
          <span className="text-xs tabular-nums text-ink-subtle">{index + 1} / {tour.steps.length}</span>
          <button type="button" onClick={onClose} aria-label={x('Tour beenden', 'End tour')} className="flex size-6 items-center justify-center rounded-full text-ink-subtle hover:bg-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"><XIcon /></button>
        </div>
        <div className="step-in" aria-live="polite">
          <h2 className="mb-2.5 text-base font-semibold tracking-[-0.01em]">{l(step.title)}</h2>
          <dl className="space-y-2.5 text-sm leading-5">
            {parts.map((p) => <div key={p.label}><dt className="text-xs text-ink-subtle">{p.label}</dt><dd>{p.text}</dd></div>)}
          </dl>
          <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-accent-hover px-3 py-2.5 text-sm leading-5">
            {clicked ? <CheckIcon weight="bold" className="mt-0.5 size-4 shrink-0 text-success" /> : <CursorClickIcon className="mt-0.5 size-4 shrink-0 text-accent" />}
            <div><span className="sr-only">{x('Probieren Sie es', 'Try it')}: </span>{l(step.how)}</div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" disabled={index === 0} onClick={onBack}><ArrowLeftIcon /> {x('Zurück', 'Back')}</Button>
          <Button ref={nextButton} variant="primary" onClick={next}>{last && (clicked || !step.click || !step.stay) ? x('Abschliessen', 'Finish') : x('Weiter', 'Next')} <ArrowRightIcon /></Button>
        </div>
      </div>
    </div>
  );
}

export function TourEnd({ tour, onStart, onExplore }: { tour: TourData; onStart: (id: TourData['id']) => void; onExplore: () => void }) {
  const { x, l } = useDemo();
  const following = TOURS[(TOURS.findIndex((t) => t.id === tour.id) + 1) % TOURS.length];
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => { first.current?.focus(); }, []);
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-(--tour-dim)" onKeyDown={(e) => { if (e.key === 'Escape') onExplore(); }}>
      <div role="dialog" aria-modal="true" aria-label={l(tour.name)} className="step-in w-[30rem] rounded-2xl border border-border-primary bg-surface-3 p-7 shadow-2xl">
        <span className="pop flex size-10 items-center justify-center rounded-full bg-success-bg text-success"><CheckIcon weight="bold" className="size-5" /></span>
        <h2 className="mt-4 text-xl font-semibold tracking-[-0.02em]">{l(tour.name)}</h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">{l(tour.end)}</p>
        <div className="mt-6 flex items-center justify-between gap-2">
          <Button variant="ghost" onClick={() => onStart(tour.id)}>{x('Nochmals', 'Again')}</Button>
          <div className="flex gap-2">
            <Button onClick={onExplore}>{x('Frei erkunden', 'Explore freely')}</Button>
            <Button ref={first} variant="primary" onClick={() => onStart(following.id)}>{l(following.name)} <ArrowRightIcon /></Button>
          </div>
        </div>
      </div>
    </div>
  );
}
