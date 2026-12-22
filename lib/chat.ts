import { EVIDENCE, type Text } from './data.ts';
import { evidenceSource, findingSource, type Source } from './source.ts';

// Scripted on purpose: works offline and cannot invent an answer. No model is called.
const t = (de: string, en: string): Text => ({ de, en });

export const QUESTIONS: { q: Text; a: Text; sources: Source[] }[] = [
  {
    q: t('Welche Gebühr ist mit Kunde K-0147 vereinbart?', 'Which fee was agreed with client K-0147?'),
    a: t('1,0 % pro Jahr des Depotwerts, vierteljährlich im Voraus belastet.', '1.0% per year of the portfolio value, charged quarterly in advance.'),
    sources: [findingSource('F-108', 0, 1)],
  },
  {
    q: t('Warum hat die Gebührenkontrolle gestoppt?', 'Why did the fee check stop?'),
    a: t("Die Rechnung verwendet 1,2 % statt 1,0 %. Nachgerechnet sind es 5'000 USD, verrechnet wurden 6'000 USD.", 'The invoice uses 1.2% instead of 1.0%. The recalculated fee is USD 5,000, but USD 6,000 was charged.'),
    sources: [findingSource('F-108', 1, 1), findingSource('F-108', 1, 2), findingSource('F-108', 2)],
  },
  {
    q: t('Wer hat die Gebührenkontrolle 2024 geprüft?', 'Who reviewed the 2024 fee check?'),
    a: t('Anna Keller, am 16.12.2024. Ergebnis: bestanden.', 'Anna Keller, on 16.12.2024. Result: passed.'),
    sources: [evidenceSource(EVIDENCE[0])],
  },
  {
    q: t('Passt unser Form ADV zur Buchhaltung?', 'Does our Form ADV match the accounts?'),
    a: t('Nein. Form ADV verneint Retrozessionen, die Buchhaltung zeigt zwei Eingänge im Jahr 2026.', 'No. Form ADV denies retrocessions, but the accounts show two receipts in 2026.'),
    sources: [findingSource('F-104', 0), findingSource('F-104', 1, 0), findingSource('F-104', 1, 1)],
  },
  {
    q: t('Welche Rendite macht K-0147 nächstes Jahr?', 'What return will K-0147 make next year?'),
    a: t('Dazu gibt es keinen Beleg. Ohne Quelle gebe ich keine Antwort.', 'There is no record for this. Without a source I do not answer.'),
    sources: [],
  },
];

export const UNKNOWN = t('In dieser Demo sind nur die vorgeschlagenen Fragen vorbereitet. Im echten Tool gilt: Ohne Quelle keine Antwort.', 'This demo only knows the suggested questions. In the real tool: no source, no answer.');
