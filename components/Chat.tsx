'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpIcon, ChatCircleTextIcon, FileMagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import type { Text } from '@/lib/data';
import { QUESTIONS, UNKNOWN } from '@/lib/chat';
import { place, type Source } from '@/lib/source';
import { useDemo } from './ctx';
import { reducedMotion } from './visuals';
import { Button } from './ui';

type Entry = { q: Text; a: Text; sources: Source[] };

/** Shows the answer word by word. Screen readers get the full text at once. */
function Answer({ entry, onGrow }: { entry: Entry; onGrow: () => void }) {
  const { l, x, openSource } = useDemo();
  const words = l(entry.a).split(' ');
  const [n, setN] = useState(-1); // -1: searching
  useEffect(() => {
    if (n >= words.length) return;
    const timer = setTimeout(() => setN(reducedMotion() ? words.length : n + 1), n < 0 ? 650 : 35);
    return () => clearTimeout(timer);
  }, [n, words.length]);
  useEffect(onGrow, [n, onGrow]);
  if (n < 0) return <p className="blink text-sm text-ink-subtle">{x('Sucht in den Belegen …', 'Searching the evidence …')}</p>;
  return (
    <div>
      <p className="sr-only">{l(entry.a)}</p>
      <p aria-hidden className="text-sm leading-6">{words.slice(0, n).join(' ')}</p>
      {n >= words.length && entry.sources.length > 0 && (
        <div className="step-in mt-2.5 flex flex-wrap gap-1.5">
          {entry.sources.map((src, i) => (
            <button key={i} type="button" data-trace onClick={() => openSource(src)} className="inline-flex min-h-7 items-center gap-1.5 rounded-lg bg-accent-hover px-2 py-1 text-left text-xs text-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
              <FileMagnifyingGlassIcon className="size-4 shrink-0" />{l(src.doc.name)}, {l(place(src))}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Chat({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { x, l } = useDemo();
  const [log, setLog] = useState<Entry[]>([]);
  const [draft, setDraft] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const [grow] = useState(() => () => { const el = box.current; if (el) el.scrollTop = el.scrollHeight; });
  if (!open) return null;

  const ask = (text: string) => {
    const clean = (y: string) => y.trim().toLowerCase().replace(/[?.!]+$/, '');
    if (!clean(text)) return;
    const hit = QUESTIONS.find((q) => clean(q.q.de) === clean(text) || clean(q.q.en) === clean(text));
    setLog((y) => [...y, hit ?? { q: { de: text, en: text }, a: UNKNOWN, sources: [] }]);
    setDraft('');
  };

  return (
    <aside data-tour="chat" aria-label={x('Fragen Sie die Belege', 'Ask the evidence')} className="slide-in fixed bottom-2 right-2 top-2 z-[100] flex w-[27rem] flex-col overflow-hidden rounded-xl border border-border-secondary bg-surface-2 shadow-2xl">
      <header className="flex items-start gap-3 border-b border-divider p-4">
        <ChatCircleTextIcon weight="fill" className="mt-0.5 size-5 text-accent" />
        <div className="flex-1">
          <h2 className="font-semibold">{x('Fragen Sie die Belege', 'Ask the evidence')}</h2>
          <p className="mt-0.5 text-xs text-ink-subtle">Example Wealth AG · {x('Demo, vorbereitete Antworten', 'Demo, prepared answers')}</p>
        </div>
        <Button data-tour="chat-close" size="sm" onClick={onClose}><XIcon /> {x('Schliessen', 'Close')}</Button>
      </header>
      <div ref={box} aria-live="polite" className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        {log.length === 0 && <p className="text-sm leading-6 text-ink-subtle">{x('Stellen Sie eine Frage. Jede Antwort zeigt die Stelle im Dokument. Ohne Quelle gibt es keine Antwort.', 'Ask a question. Every answer shows the passage in the document. Without a source there is no answer.')}</p>}
        {log.map((e, i) => (
          <div key={i} className="step-in space-y-3">
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-active px-3.5 py-2 text-sm">{l(e.q)}</p>
            <Answer entry={e} onGrow={grow} />
          </div>
        ))}
      </div>
      <footer className="border-t border-divider p-3">
        <div className="mb-3 flex flex-col">
          {QUESTIONS.map((q, i) => (
            <button key={i} type="button" data-tour={`chat-q${i}`} onClick={() => ask(l(q.q))} className="rounded-lg px-2.5 py-1.5 text-left text-sm text-ink-muted hover:bg-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">{l(q.q)}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(draft); }} className="flex items-center gap-2 rounded-xl border border-border-secondary pl-3 pr-1.5 focus-within:border-edge-focus">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={x('Ihre Frage', 'Your question')} placeholder={x('Ihre Frage', 'Your question')} className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none" />
          <Button type="submit" size="sm" variant="primary" disabled={!draft.trim()} aria-label={x('Fragen', 'Ask')}><ArrowUpIcon weight="bold" /></Button>
        </form>
      </footer>
    </aside>
  );
}
