import { FINDINGS, type Doc, type Evidence, type Text } from './data.ts';

/** One line in one document: where a value on screen comes from. */
export type Source = { doc: Doc; line: number; kind: 'finding' | 'adv' | 'evidence' | 'manual'; finding?: string; date?: string };

const firstHit = (doc: Doc) => Math.max(0, doc.lines.findIndex((l) => l.hit));

export function findingSource(id: string, doc: number, line?: number): Source {
  const d = FINDINGS.find((f) => f.id === id)!.docs[doc];
  return { doc: d, line: line ?? firstHit(d), kind: 'finding', finding: id };
}

export function evidenceSource(e: Evidence): Source {
  const doc: Doc = {
    name: e.name,
    meta: { de: `Beleg ${e.id} · ${e.date}`, en: `Record ${e.id} · ${e.date}` },
    lines: [
      { text: { de: `Ergebnis: ${e.result.de}`, en: `Result: ${e.result.en}` }, hit: true },
      { text: { de: `Geprüft am ${e.date}`, en: `Reviewed on ${e.date}` } },
      { text: { de: `Unterschrieben von ${e.by}`, en: `Signed by ${e.by}` } },
    ],
  };
  return { doc, line: 0, kind: 'evidence', date: e.date };
}

/** "Ziffer 7" for numbered clauses, otherwise "Zeile 2". */
export function place(src: Source): Text {
  const clause = src.doc.lines[src.line].text.de.match(/^(\d+)\. /)?.[1];
  return clause ? { de: `Ziffer ${clause}`, en: `Clause ${clause}` } : { de: `Zeile ${src.line + 1}`, en: `Line ${src.line + 1}` };
}
