import { CLIENTS, EVIDENCE, FINDINGS, REVIEWER, TOPICS, type ClientId, type Evidence, type Text } from './data.ts';

export type Decision = { kind: 'signed'; remedy: number; at: string } | { kind: 'returned'; comment: string; at: string };

export type State = {
  decisions: Record<string, Decision>;
  /** Finding ids in the order they were signed; gives stable evidence numbers. */
  signedOrder: string[];
  requestReleased: string | null;
  alert: { approved: boolean; at: string } | null;
  reviews: Partial<Record<ClientId, string>>;
  /** Form ADV draft: filled by the agent, then confirmed by a person. */
  advFilled: boolean;
  adv: { reason: string; at: string } | null;
};

export const initial: State = { decisions: {}, signedOrder: [], requestReleased: null, alert: null, reviews: {}, advFilled: false, adv: null };

export type Action =
  | { type: 'sign'; id: string; remedy: number; at: string }
  | { type: 'return'; id: string; comment: string; at: string }
  | { type: 'resubmit'; id: string }
  | { type: 'release'; at: string }
  | { type: 'alert'; approved: boolean; at: string }
  | { type: 'signReview'; client: ClientId; at: string }
  | { type: 'advFill' }
  | { type: 'advConfirm'; reason: string; at: string }
  | { type: 'restore'; state: State }
  | { type: 'reset' };

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'sign':
      if (s.signedOrder.includes(a.id)) return s;
      return { ...s, decisions: { ...s.decisions, [a.id]: { kind: 'signed', remedy: a.remedy, at: a.at } }, signedOrder: [...s.signedOrder, a.id] };
    case 'return':
      if (!a.comment.trim() || s.signedOrder.includes(a.id)) return s;
      return { ...s, decisions: { ...s.decisions, [a.id]: { kind: 'returned', comment: a.comment.trim(), at: a.at } } };
    case 'resubmit': {
      if (s.decisions[a.id]?.kind !== 'returned') return s;
      const decisions = { ...s.decisions };
      delete decisions[a.id];
      return { ...s, decisions };
    }
    case 'release':
      return { ...s, requestReleased: a.at };
    case 'alert':
      return { ...s, alert: { approved: a.approved, at: a.at } };
    case 'signReview':
      if (openFindings(s, a.client).length > 0) return s;
      return { ...s, reviews: { ...s.reviews, [a.client]: a.at } };
    case 'advFill':
      return { ...s, advFilled: true };
    case 'advConfirm':
      return s.advFilled && a.reason.trim() ? { ...s, adv: { reason: a.reason.trim(), at: a.at } } : s;
    case 'restore':
      return a.state;
    case 'reset':
      return initial;
  }
}

export const isSigned = (s: State, id: string) => s.decisions[id]?.kind === 'signed';
export const openFindings = (s: State, client?: ClientId) => FINDINGS.filter((f) => (!client || f.client === client) && !isSigned(s, f.id));
/** Findings that wait for a person: open and not sent back to the agent. */
export const waiting = (s: State) => FINDINGS.filter((f) => !s.decisions[f.id]);

export const evidenceId = (s: State, findingId: string) => `E-${2700 + s.signedOrder.indexOf(findingId) + 1}`;

export function evidence(s: State, client: ClientId): Evidence[] {
  const signed = s.signedOrder
    .map((id) => FINDINGS.find((f) => f.id === id)!)
    .filter((f) => f.client === client)
    .map((f): Evidence => {
      const d = s.decisions[f.id];
      const result: Text = d.kind === 'signed' ? f.remedies[d.remedy] : f.title;
      return { id: evidenceId(s, f.id), client, topic: f.topic, name: f.title, result, date: d.at.slice(0, 10), by: REVIEWER, finding: f.id };
    });
  return [...signed.reverse(), ...EVIDENCE.filter((e) => e.client === client)];
}

/** Share of the ten topics without an open finding. Three open findings give the 70% on slide 10. */
export const reviewProgress = (s: State, client: ClientId) => Math.round(((TOPICS.length - openFindings(s, client).length) / TOPICS.length) * 100);

export const reviewReady = (s: State, client: ClientId) => openFindings(s, client).length === 0 && !s.reviews[client];

export const queueSize = (s: State) =>
  waiting(s).length + (s.requestReleased ? 0 : 1) + (s.alert ? 0 : 1) + CLIENTS.filter((c) => reviewReady(s, c.id)).length;

export type Deadline = { date: string; name: Text; finding?: string };
const sortKey = (d: string) => d.split('.').reverse().join('');
/** Everything still due in December: open findings plus routine deadlines. */
export function dueThisMonth(s: State, client: ClientId): Deadline[] {
  const findings = openFindings(s, client).filter((f) => f.due.endsWith('.12.2026')).map((f) => ({ date: f.due, name: f.title, finding: f.id }));
  return [...findings, ...CLIENTS.find((c) => c.id === client)!.deadlines].sort((a, b) => sortKey(a.date).localeCompare(sortKey(b.date)));
}

/** What to decide next: high priority first, then files complete, then the earliest date. */
export function nextFinding(s: State, client: ClientId) {
  const ready = (id: string) => CLIENTS.find((c) => c.id === client)!.rows.some((r) => r.finding === id && r.status !== 'waiting');
  return waiting(s).filter((f) => f.client === client)
    .sort((a, b) => Number(b.high) - Number(a.high) || Number(ready(b.id)) - Number(ready(a.id)) || sortKey(a.due).localeCompare(sortKey(b.due)))[0];
}
