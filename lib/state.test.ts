import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as data from './data.ts';
import { evidence, initial, openFindings, queueSize, reducer, reviewProgress, waiting } from './state.ts';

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
  Object.values(data).forEach(walk);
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
