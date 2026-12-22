import { FINDINGS, usd, type Doc, type Text } from './data.ts';
import type { Source } from './source.ts';

// Item numbers and labels follow the current Form ADV Part 1A (sec.gov/about/forms/formadv-part1a.pdf).
// The firm and all answers are invented.
const t = (de: string, en: string): Text => ({ de, en });

export const RAUM = { discretionary: 412_000_000, other: 38_000_000, discretionaryAccounts: 186, otherAccounts: 24, staleTotal: 201 };
export const totalAccounts = RAUM.discretionaryAccounts + RAUM.otherAccounts;
export const totalRaum = RAUM.discretionary + RAUM.other;

const register: Doc = {
  name: t('Handelsregisterauszug', 'Commercial register extract'), meta: t('Kanton Zürich · 02.12.2026', 'Canton of Zurich · 02.12.2026'),
  lines: [{ text: t('Firma: Example Wealth AG', 'Name: Example Wealth AG'), hit: true }, { text: t('Sitz: Musterstrasse 12, 8001 Zürich, Schweiz', 'Registered office: Musterstrasse 12, 8001 Zurich, Switzerland'), hit: true }],
};
const licence: Doc = {
  name: t('FINMA-Bewilligung', 'FINMA licence'), meta: t('Verfügung vom 11.05.2022', 'Decision of 11.05.2022'),
  lines: [{ text: t('Bewilligung als Vermögensverwalterin nach FINIG', 'Licensed as portfolio manager under FinIA'), hit: true }],
};
const organisation: Doc = {
  name: t('Organisationsreglement', 'Organisational rules'), meta: t('Version 6 · 15.01.2026', 'Version 6 · 15.01.2026'),
  lines: [
    { text: t('4. Compliance Officer (CCO) ist Anna Keller.', '4. The compliance officer (CCO) is Anna Keller.'), hit: true },
    { text: t('5. Zugriff auf Kundendepots besteht nur für die Belastung der vereinbarten Gebühr.', '5. Access to client accounts exists only to deduct the agreed fee.'), hit: true },
  ],
};
const accounts: Doc = {
  name: t('Depotliste der Depotbank', 'Account list from custodian'), meta: t('Stand 30.11.2026', 'As of 30.11.2026'),
  lines: [
    { text: { de: `Mit Verwaltungsvollmacht: ${RAUM.discretionaryAccounts} Depots, ${usd(RAUM.discretionary).de}`, en: `Discretionary: ${RAUM.discretionaryAccounts} accounts, ${usd(RAUM.discretionary).en}` }, hit: true },
    { text: { de: `Ohne Verwaltungsvollmacht: ${RAUM.otherAccounts} Depots, ${usd(RAUM.other).de}`, en: `Non-discretionary: ${RAUM.otherAccounts} accounts, ${usd(RAUM.other).en}` }, hit: true },
  ],
};
const clientList: Doc = {
  name: t('Kundenliste der Firma', 'Client list of the firm'), meta: t('Stand 30.06.2026', 'As of 30.06.2026'), stale: true,
  lines: [{ text: t(`Total: ${RAUM.staleTotal} Depots`, `Total: ${RAUM.staleTotal} accounts`), hit: true }],
};
const contract = FINDINGS.find((f) => f.id === 'F-108')!.docs[0];

const src = (doc: Doc, line = 0): Source => ({ doc, line, kind: 'adv' });
export const staleSource = src(clientList);
export const accountsSource = src(accounts);

export type AdvField = { item: string; label: Text; value: Text; src: Source; note?: Text; id?: string };
export const ADV_SECTIONS: { n: number; title: Text; fields: AdvField[] }[] = [
  {
    n: 1, title: t('Angaben zur Firma', 'Identifying Information'),
    fields: [
      { item: '1.A', label: t('Rechtlicher Name', 'Full legal name'), value: t('Example Wealth AG', 'Example Wealth AG'), src: src(register) },
      { item: '1.F', label: t('Hauptsitz', 'Principal office and place of business'), value: t('Musterstrasse 12, 8001 Zürich', 'Musterstrasse 12, 8001 Zurich'), src: src(register, 1) },
      { item: '1.J', label: t('Chief Compliance Officer', 'Chief Compliance Officer'), value: t('Anna Keller', 'Anna Keller'), src: src(organisation) },
      { item: '1.M', label: t('Bei ausländischer Finanzaufsicht registriert', 'Registered with a foreign financial regulatory authority'), value: t('Ja, FINMA', 'Yes, FINMA'), src: src(licence) },
    ],
  },
  {
    n: 2, title: t('Registrierung bei der SEC', 'SEC Registration'),
    fields: [{ item: '2.A.(4)', label: t('Hauptsitz ausserhalb der USA', 'Principal office outside the United States'), value: t('Ja', 'Yes'), src: src(register, 1), id: 'adv-office' }],
  },
  {
    n: 5, title: t('Angaben zum Beratungsgeschäft', 'Information About Your Advisory Business'),
    fields: [
      { item: '5.E.(1)', label: t('Gebühr in Prozent des verwalteten Vermögens', 'Paid by a percentage of assets under management'), value: t('Ja', 'Yes'), src: src(contract, 1) },
      { item: '5.F.(2)(a)', label: t('Vermögen mit Vollmacht', 'Discretionary assets'), value: usd(RAUM.discretionary), src: src(accounts) },
      { item: '5.F.(2)(b)', label: t('Vermögen ohne Vollmacht', 'Non-discretionary assets'), value: usd(RAUM.other), src: src(accounts, 1) },
      { item: '5.F.(2)(d)', label: t('Depots mit Vollmacht', 'Discretionary accounts'), value: t(String(RAUM.discretionaryAccounts), String(RAUM.discretionaryAccounts)), src: src(accounts) },
      { item: '5.F.(2)(e)', label: t('Depots ohne Vollmacht', 'Non-discretionary accounts'), value: t(String(RAUM.otherAccounts), String(RAUM.otherAccounts)), src: src(accounts, 1) },
    ],
  },
  {
    n: 9, title: t('Zugriff auf Kundengelder', 'Custody'),
    fields: [{
      item: '9.A.(1)', label: t('Zugriff auf Gelder oder Wertschriften von Kunden', 'Custody of client cash or securities'), value: t('Nein', 'No'), src: src(organisation, 1),
      note: t('Laut Formular «Nein», wenn der Zugriff nur aus dem Abzug der Gebühr entsteht.', 'The form says “No” if custody exists solely because fees are deducted.'),
    }],
  },
];
export const ADV_COUNT = ADV_SECTIONS.reduce((n, x) => n + x.fields.length, 0);
