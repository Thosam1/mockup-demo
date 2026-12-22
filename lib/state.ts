import { CLIENTS, EVIDENCE, FINDINGS, REVIEWER, TOPICS, type ClientId, type Evidence, type Text } from './data.ts';

export type Decision = { kind: 'signed'; remedy: number; at: string } | { kind: 'returned'; comment: string; at: string };

export type State = {
  decisions: Record<string, Decision>;
  /** Finding ids in the order they were signed; gives stable evidence numbers. */
  signedOrder: string[];
  requestReleased: string | null;
  alert: { approved: boolean; at: string } | null;
  reviews: Partial<Record<ClientId, string>>;
};

export const initial: State = { decisions: {}, signedOrder: [], requestReleased: null, alert: null, reviews: {} };

export type Action =
  | { type: 'sign'; id: string; remedy: number; at: string }
  | { type: 'return'; id: string; comment: string; at: string }
  | { type: 'resubmit'; id: string }
  | { type: 'release'; at: string }
  | { type: 'alert'; approved: boolean; at: string }
  | { type: 'signReview'; client: ClientId; at: string }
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
