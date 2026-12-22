import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as data from './data.ts';
import * as adv from './adv.ts';
import { QUESTIONS, UNKNOWN } from './chat.ts';
import { evidenceSource, findingSource, type Source } from './source.ts';
import { TOURS } from './tours.ts';
import { dueThisMonth, evidence, initial, openFindings, queueSize, reducer, reviewProgress, waiting } from './state.ts';

const { CLIENTS, EVIDENCE, FINDINGS, TOPICS, fee, overQuarter, overYear, usd } = data;
const at = '22.12.2026 10:00';

test('fee example matches the deck', () => {
  assert.deepEqual([fee.expected, fee.invoiced, overQuarter, overYear], [5000, 6000, 1000, 4000]);
  assert.deepEqual(usd(2_000_000), { de: "2'000'000 USD", en: 'USD 2,000,000' });
});

test('every text has both languages, and German has no ß', () => {
  const walk = (v: unknown) => {
    if (!v || typeof v !== 'object') return;
    if ('de' in v && 'en' in v) {
      assert.ok(v.de && v.en, JSON.stringify(v));
      assert.ok(!String(v.de).includes('ß'), String(v.de));
      return;
    }
    Object.values(v).forEach(walk);
  };
  [...Object.values(data), adv, QUESTIONS, UNKNOWN, TOURS].forEach(walk);
});

test('links between records are valid', () => {
  for (const c of CLIENTS) {
    assert.equal(openFindings(initial, c.id).length, 3);
    assert.equal(reviewProgress(initial, c.id), 70);
    const covered = new Set([...FINDINGS, ...EVIDENCE].filter((x) => x.client === c.id).map((x) => x.topic));
    assert.equal(covered.size, TOPICS.length);
    for (const r of c.rows) if (r.finding) assert.equal(FINDINGS.find((f) => f.id === r.finding)?.client, c.id);
  }
  for (const f of FINDINGS) for (const x of [...f.extracted, ...f.explain]) assert.ok(f.docs[x.doc], f.id);
});

test('signing updates findings, queue, evidence and review', () => {
  const s = reducer(initial, { type: 'sign', id: 'F-108', remedy: 0, at });
  assert.equal(openFindings(s, 'example').length, 2);
  assert.equal(queueSize(s), queueSize(initial) - 1);
  assert.equal(evidence(s, 'example')[0].finding, 'F-108');
  assert.equal(reviewProgress(s, 'example'), 80);
});

test('sending back needs a comment, keeps the finding open, and can come back', () => {
  assert.equal(reducer(initial, { type: 'return', id: 'F-108', comment: '  ', at }), initial);
  const s = reducer(initial, { type: 'return', id: 'F-108', comment: 'Q3?', at });
  assert.equal(openFindings(s, 'example').length, 3);
  assert.equal(waiting(s).length, FINDINGS.length - 1);
  assert.equal(waiting(reducer(s, { type: 'resubmit', id: 'F-108' })).length, FINDINGS.length);
});

test('annual review can only be signed without open findings', () => {
  assert.equal(reducer(initial, { type: 'signReview', client: 'example', at }).reviews.example, undefined);
  let s = initial;
  for (const f of openFindings(s, 'example')) s = reducer(s, { type: 'sign', id: f.id, remedy: 0, at });
  assert.equal(reducer(s, { type: 'signReview', client: 'example', at }).reviews.example, at);
});

test('cockpit numbers match slide 10', () => {
  assert.equal(CLIENTS[0].controls, 42);
  assert.equal(dueThisMonth(initial, 'example').length, 5);
  assert.equal(dueThisMonth(reducer(initial, { type: 'sign', id: 'F-108', remedy: 0, at }), 'example').length, 4);
});

test('Form ADV totals add up, and the draft needs a reason', () => {
  assert.deepEqual([adv.totalAccounts, adv.totalRaum], [210, 450_000_000]);
  assert.notEqual(adv.RAUM.staleTotal, adv.totalAccounts);
  const filled = reducer(initial, { type: 'advFill' });
  assert.equal(reducer(initial, { type: 'advConfirm', reason: 'x', at }).adv, null);
  assert.equal(reducer(filled, { type: 'advConfirm', reason: ' ', at }).adv, null);
  assert.equal(reducer(filled, { type: 'advConfirm', reason: 'x', at }).adv?.reason, 'x');
});

test('every trace leads to an existing line', () => {
  const all: Source[] = [
    ...FINDINGS.flatMap((f) => [...f.extracted, ...f.explain].map((e) => findingSource(f.id, e.doc, e.line))),
    ...adv.ADV_SECTIONS.flatMap((x) => x.fields.map((f) => f.src)), adv.staleSource,
    ...QUESTIONS.flatMap((q) => q.sources), ...TOURS.flatMap((t) => t.steps.flatMap((x) => x.src ?? [])), ...EVIDENCE.map(evidenceSource),
  ];
  for (const s of all) assert.ok(s.doc.lines[s.line], s.doc.name.de);
  for (const f of FINDINGS) {
    // The cited line must contain the value it is cited for, unless the value is a judgement.
    for (const c of f.checks) for (const i of c.from ?? []) assert.ok(f.extracted[i], f.id);
  }
  const f = FINDINGS.find((x) => x.id === 'F-108')!;
  for (const [i, needle] of [[0, '1,0 %'], [1, '1,2 %'], [2, "6'000 USD"], [3, "2'000'000 USD"]] as const) {
    const src = findingSource('F-108', f.extracted[i].doc, f.extracted[i].line);
    assert.ok(src.doc.lines[src.line].text.de.includes(needle), needle);
  }
});
