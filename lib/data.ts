// All demo content. Every client, person, document and number is invented.

export type Lang = 'de' | 'en';
export type Text = Record<Lang, string>;
const t = (de: string, en: string): Text => ({ de, en });
const same = (s: string): Text => ({ de: s, en: s });

export const REVIEWER = 'Anna Keller';

export type ClientId = 'example' | 'muster' | 'beispiel';
export type ControlStatus = 'ready' | 'waiting' | 'review' | 'approved';

export type Control = {
  name: Text;
  owner: Text;
  evidence: Text;
  status: ControlStatus;
  finding?: string;
};

export type Client = {
  id: ClientId;
  name: string;
  short: string;
  city: string;
  controls: number;
  /** Deadlines this month that are not findings. */
  deadlines: { date: string; name: Text }[];
  rows: Control[];
};

const files = (a: number, b: number) => t(`${a} von ${b} Dateien`, `${a} of ${b} files`);
const draft = t('Entwurf bereit', 'Draft ready');
const partner = t('Partner', 'Partner');
const cco = same('CCO');
const compliance = same('Compliance');

export const CLIENTS: Client[] = [
  {
    id: 'example', name: 'Example Wealth AG', short: 'EW', city: 'Zürich', controls: 42,
    deadlines: [
      { date: '23.12.2026', name: t('Archivabgleich Dezember', 'Archive check December') },
      { date: '28.12.2026', name: t('Protokoll Anlageausschuss', 'Investment committee minutes') },
      { date: '30.12.2026', name: t('Prüfung der Dienstleister', 'Vendor review') },
    ],
    rows: [
      { name: t('Gebührenkontrolle Q4', 'Fee check Q4'), owner: cco, evidence: files(12, 12), status: 'ready', finding: 'F-108' },
      { name: t('Prüfung privater Geschäfte', 'Personal trading review'), owner: compliance, evidence: files(8, 9), status: 'waiting', finding: 'F-103' },
      { name: t('Aktualisierung Form ADV', 'Form ADV update'), owner: cco, evidence: draft, status: 'review', finding: 'F-104' },
      { name: t('Marketing-Prüfung', 'Marketing review'), owner: partner, evidence: files(4, 4), status: 'approved' },
    ],
  },
  {
    id: 'muster', name: 'Muster Vermögensverwaltung AG', short: 'MV', city: 'Zug', controls: 38,
    deadlines: [
      { date: '28.12.2026', name: t('Protokoll Anlageausschuss', 'Investment committee minutes') },
      { date: '31.12.2026', name: t('Archivabgleich Dezember', 'Archive check December') },
    ],
    rows: [
      { name: t('Prüfung der Anlageziele', 'Suitability review'), owner: partner, evidence: files(6, 6), status: 'ready', finding: 'F-101' },
      { name: t('Zahlungen an Dritte', 'Third-party payments'), owner: compliance, evidence: files(2, 3), status: 'waiting', finding: 'F-105' },
      { name: t('Marketing-Prüfung', 'Marketing review'), owner: partner, evidence: files(3, 3), status: 'review', finding: 'F-107' },
      { name: t('Gebührenkontrolle Q4', 'Fee check Q4'), owner: cco, evidence: files(9, 9), status: 'approved' },
    ],
  },
  {
    id: 'beispiel', name: 'Beispiel Capital GmbH', short: 'BC', city: 'Genf', controls: 35,
    deadlines: [
      { date: '29.12.2026', name: t('Prüfung der Dienstleister', 'Vendor review') },
      { date: '31.12.2026', name: t('Archivabgleich Dezember', 'Archive check December') },
    ],
    rows: [
      { name: t('Zuteilung von Trades', 'Trade allocation'), owner: compliance, evidence: files(5, 5), status: 'ready', finding: 'F-102' },
      { name: t('Meldung Datenvorfall', 'Data incident notice'), owner: cco, evidence: draft, status: 'review', finding: 'F-109' },
      { name: t('Test Notfallplan', 'Continuity plan test'), owner: partner, evidence: files(0, 1), status: 'waiting', finding: 'F-110' },
      { name: t('Gebührenkontrolle Q4', 'Fee check Q4'), owner: cco, evidence: files(7, 7), status: 'approved' },
    ],
  },
];

export type Topic = {
  n: number;
  name: Text;
  rule: Text;
  why: Text;
  does: Text;
  example: Text;
  order: 'first' | 'second' | 'later';
};

export const TOPICS: Topic[] = [
  {
    n: 1, name: t('Portfolioverwaltung', 'Portfolio management'), order: 'later',
    rule: t('Treuepflicht (Section 206)', 'Fiduciary duty (Section 206)'),
    why: t('Das Depot muss zum Kunden passen.', 'The portfolio must fit the client.'),
    does: t('Vergleicht Depots mit Kundenzielen und Limiten', 'Compares portfolios with client goals and limits'),
    example: t('Eine Kundin will wenig Risiko, hat aber 80 % Aktien. Das Tool meldet die Abweichung.', 'A client wants low risk but holds 80% equities. The tool reports the mismatch.'),
  },
  {
    n: 2, name: t('Handel', 'Trading practices'), order: 'later',
    rule: t('Section 206, bestmögliche Ausführung', 'Section 206, best execution'),
    why: t('Kein Kunde soll schlechtere Preise oder Zuteilungen bekommen.', 'No client should get worse prices or allocations.'),
    does: t('Sammelt Nachweise für Ausführung und faire Zuteilung', 'Collects proof of best execution and fair allocation'),
    example: t('Gute Trades landen immer beim grössten Kunden. Das Tool zeigt das Muster.', 'Good trades always go to the largest client. The tool shows the pattern.'),
  },
  {
    n: 3, name: t('Private Geschäfte', 'Personal trading'), order: 'second',
    rule: t('Section 204A und Rule 204A-1', 'Section 204A and Rule 204A-1'),
    why: t('Mitarbeitende dürfen ihr Wissen nicht ausnutzen.', 'Staff must not exploit what they know.'),
    does: t('Gleicht private Trades mit Kundentrades und Sperrlisten ab', 'Matches staff trades with client trades and restricted lists'),
    example: t('Ein Berater kauft Nestlé, einen Tag bevor er für Kunden kauft. Das Tool gleicht beide Käufe ab.', 'An adviser buys Nestlé one day before buying it for clients. The tool matches both purchases.'),
  },
  {
    n: 4, name: t('Richtige Angaben', 'Accurate disclosures'), order: 'second',
    rule: t('Section 207, Rules 204-1 und 204-3', 'Section 207, Rules 204-1 and 204-3'),
    why: t('Kunden entscheiden aufgrund dieser Angaben.', 'Clients decide based on these statements.'),
    does: t('Vergleicht Form ADV, Verträge, Website und Praxis', 'Compares Form ADV, contracts, website and practice'),
    example: t('Form ADV sagt «keine Retrozessionen», die Buchhaltung zeigt welche.', 'Form ADV says “no retrocessions”, but the accounts show some.'),
  },
  {
    n: 5, name: t('Schutz der Kundengelder', 'Safeguarding client assets'), order: 'later',
    rule: same('Rule 206(4)-2'),
    why: t('Schutz vor Diebstahl und Missbrauch.', 'Protection against theft and misuse.'),
    does: t('Meldet Zugriffsrechte und ungewöhnliche Zahlungen', 'Flags access rights and unusual payments'),
    example: t("50'000 USD gehen auf ein unbekanntes Konto. Das Tool verlangt den Kundenauftrag.", 'USD 50,000 goes to an unknown account. The tool asks for the client instruction.'),
  },
  {
    n: 6, name: t('Aufbewahrung', 'Records'), order: 'first',
    rule: t('Rule 204-2, meist fünf Jahre', 'Rule 204-2, usually five years'),
    why: t('Ohne Beleg lässt sich eine Kontrolle nicht nachweisen.', 'Without a record, a control cannot be proven.'),
    does: t('Bewahrt Nachweise sicher auf und meldet Lücken', 'Stores evidence safely and reports gaps'),
    example: t('Die SEC verlangt die Gebührenkontrolle von 2024. Das Tool liefert Ergebnis, Datum und Prüfer.', 'The SEC asks for the 2024 fee check. The tool delivers result, date and reviewer.'),
  },
  {
    n: 7, name: same('Marketing'), order: 'second',
    rule: same('Rule 206(4)-1'),
    why: t('Werbung darf nicht irreführen.', 'Advertising must not mislead.'),
    does: t('Findet unbelegte Aussagen und speichert Freigaben', 'Finds unproven claims and saves approvals'),
    example: t('Die Website wirbt mit «12 % Rendite» ohne Rendite nach Gebühren. Das Tool stoppt die Freigabe.', 'The website advertises a “12% return” without the return after fees. The tool stops the release.'),
  },
  {
    n: 8, name: t('Bewertung und Gebühren', 'Valuation and fees'), order: 'first',
    rule: same('Section 206'),
    why: t('Ein falscher Depotwert führt zu einer falschen Gebühr.', 'A wrong portfolio value leads to a wrong fee.'),
    does: t('Prüft Werte und rechnet Gebühren nach', 'Checks values and recalculates fees'),
    example: t("Vereinbart sind 1,0 %, verrechnet 1,2 %. Bei 2 Mio. USD sind das 4'000 USD zu viel pro Jahr.", 'Agreed 1.0%, charged 1.2%. On USD 2 million that is USD 4,000 too much per year.'),
  },
  {
    n: 9, name: t('Datenschutz', 'Client data privacy'), order: 'later',
    rule: same('Regulation S-P'),
    why: t('Gestohlene Daten können Kunden schaden.', 'Stolen data can harm clients.'),
    does: t('Verfolgt Vorfälle, Fristen und Dienstleister', 'Tracks incidents, deadlines and vendors'),
    example: t('Ein Postfach wird gehackt. Das Tool startet die 30-Tage-Frist für die Kundenmeldung.', 'A mailbox is hacked. The tool starts the 30-day deadline for notifying clients.'),
  },
  {
    n: 10, name: t('Notfallplan', 'Business continuity'), order: 'later',
    rule: t('Keine eigene Rule, folgt aus Treuepflicht und Rule 206(4)-7', 'No separate rule, follows from fiduciary duty and Rule 206(4)-7'),
    why: t('Kunden brauchen auch bei einem Ausfall Zugang.', 'Clients need access even during an outage.'),
    does: t('Erinnert an Tests und legt Ergebnisse ab', 'Reminds of tests and files the results'),
    example: t('Das Handelssystem fällt aus, der letzte Test ist zwei Jahre alt. Das Tool hätte vorher gewarnt.', 'The trading system fails and the last test is two years old. The tool would have warned earlier.'),
  },
];

export type Doc = { name: Text; meta: Text; stale?: boolean; lines: { text: Text; hit?: boolean }[] };
export type Finding = {
  id: string;
  client: ClientId;
  topic: number;
  high: boolean;
  due: string;
  title: Text;
  summary: Text;
  docs: Doc[];
  /** What the AI read, each value with the document it came from. */
  extracted: { label: Text; value: Text; doc: number; line?: number }[];
  /** Fixed checks: no AI involved. `from` lists the extracted values they use. */
  checks: { label: Text; result: Text; pass: boolean; from?: number[] }[];
  /** AI explanation, each sentence with its source document. */
  explain: { text: Text; doc: number; line?: number }[];
  remedies: Text[];
};

// The fee example. Slide deck and cousin's notes: 1.0% agreed, 1.2% charged, USD 2m.
export const FEE = { value: 2_000_000, agreedBp: 100, chargedBp: 120 };
export const fee = {
  expected: (FEE.value * FEE.agreedBp) / 10_000 / 4,
  invoiced: (FEE.value * FEE.chargedBp) / 10_000 / 4,
};
export const overQuarter = fee.invoiced - fee.expected;
export const overYear = overQuarter * 4;

const group = (n: number, sep: string) => String(n).replace(/\B(?=(\d{3})+$)/g, sep);
export const usd = (n: number): Text => ({ de: `${group(n, "'")} USD`, en: `USD ${group(n, ',')}` });
const tpl = (de: (n: (x: number) => string) => string, en: (n: (x: number) => string) => string): Text => ({
  de: de((x) => usd(x).de),
  en: en((x) => usd(x).en),
});

export const FINDINGS: Finding[] = [
  {
    id: 'F-108', client: 'example', topic: 8, high: true, due: '31.12.2026',
    title: t('Gebühr höher als vereinbart', 'Fee higher than agreed'),
    summary: tpl(
      (n) => `Kunde K-0147: Vereinbart sind 1,0 %, verrechnet wurden 1,2 %. Das sind ${n(overQuarter)} zu viel im Quartal und ${n(overYear)} pro Jahr.`,
      (n) => `Client K-0147: 1.0% was agreed, 1.2% was charged. That is ${n(overQuarter)} too much for the quarter and ${n(overYear)} per year.`,
    ),
    docs: [
      {
        name: t('Verwaltungsvertrag', 'Management agreement'), meta: t('Version 2 · 14.03.2023', 'Version 2 · 14.03.2023'),
        lines: [
          { text: t('6. Der Verwalter handelt im Rahmen der vereinbarten Anlagestrategie.', '6. The manager acts within the agreed investment strategy.') },
          { text: t('7. Die Verwaltungsgebühr beträgt 1,0 % pro Jahr des Depotwerts und wird vierteljährlich im Voraus belastet.', '7. The management fee is 1.0% per year of the portfolio value, charged quarterly in advance.'), hit: true },
          { text: t('8. Änderungen der Gebühr brauchen die schriftliche Zustimmung des Kunden.', '8. Changes to the fee require the written consent of the client.') },
        ],
      },
      {
        name: t('Rechnung Q4 2026', 'Invoice Q4 2026'), meta: t('Nr. 2026-Q4-0147 · 01.10.2026', 'No. 2026-Q4-0147 · 01.10.2026'),
        lines: [
          { text: t('Verwaltungsgebühr 01.10. bis 31.12.2026', 'Management fee 01.10. to 31.12.2026') },
          { text: t('Satz: 1,2 % pro Jahr', 'Rate: 1.2% per year'), hit: true },
          { text: tpl((n) => `Betrag: ${n(fee.invoiced)}`, (n) => `Amount: ${n(fee.invoiced)}`), hit: true },
        ],
      },
      {
        name: t('Depotauszug', 'Custody statement'), meta: t('Depotbank · Stand 30.09.2026', 'Custodian · as of 30.09.2026'),
        lines: [
          { text: t('Depot K-0147 (anonymisiert)', 'Portfolio K-0147 (anonymised)') },
          { text: tpl((n) => `Gesamtwert: ${n(FEE.value)}`, (n) => `Total value: ${n(FEE.value)}`), hit: true },
        ],
      },
    ],
    extracted: [
      { label: t('Vereinbarter Satz', 'Agreed rate'), value: t('1,0 % pro Jahr', '1.0% per year'), doc: 0 },
      { label: t('Verrechneter Satz', 'Charged rate'), value: t('1,2 % pro Jahr', '1.2% per year'), doc: 1 },
      { label: t('Rechnungsbetrag', 'Invoice amount'), value: usd(fee.invoiced), doc: 1, line: 2 },
      { label: t('Depotwert', 'Portfolio value'), value: usd(FEE.value), doc: 2 },
    ],
    checks: [
      { label: t('Depotwert stimmt mit Depotbank überein', 'Portfolio value matches custodian'), result: usd(FEE.value), pass: true, from: [3] },
      { label: tpl((n) => `Nachrechnung: ${n(FEE.value)} × 1,0 % ÷ 4`, (n) => `Recalculation: ${n(FEE.value)} × 1.0% ÷ 4`), result: usd(fee.expected), pass: true, from: [3, 0] },
      { label: tpl((n) => `Vergleich: verrechnet ${n(fee.invoiced)}, Toleranz ${n(1)}`, (n) => `Comparison: charged ${n(fee.invoiced)}, tolerance ${n(1)}`), result: { de: `+${usd(overQuarter).de}`, en: `+${usd(overQuarter).en}` }, pass: false, from: [2] },
    ],
    explain: [
      { text: t('Der Vertrag nennt in Ziffer 7 einen Satz von 1,0 % pro Jahr.', 'Clause 7 of the agreement sets a rate of 1.0% per year.'), doc: 0 },
      { text: t('Die Rechnung für Q4 verwendet 1,2 %.', 'The Q4 invoice uses 1.2%.'), doc: 1 },
      { text: t('In den vorliegenden Unterlagen fehlt eine Zustimmung des Kunden, wie sie Ziffer 8 verlangt.', 'The files provided contain no client consent, which clause 8 requires.'), doc: 0, line: 2 },
    ],
    remedies: [
      tpl((n) => `${n(overQuarter)} zurückerstatten und Satz auf 1,0 % korrigieren`, (n) => `Refund ${n(overQuarter)} and correct the rate to 1.0%`),
      t('Zusätzlich frühere Quartale nachrechnen', 'Also recalculate earlier quarters'),
      t('Keine Korrektur: Zustimmung des Kunden liegt vor', 'No correction: client consent is on file'),
    ],
  },
  {
    id: 'F-103', client: 'example', topic: 3, high: true, due: '29.12.2026',
    title: t('Privater Kauf vor Kundenkauf', 'Personal purchase before client purchase'),
    summary: t('Ein Berater kaufte Nestlé am 7. Dezember, einen Tag vor den Käufen für Kunden. Die Vorabgenehmigung fehlt.', 'An adviser bought Nestlé on 7 December, one day before buying for clients. The pre-approval is missing.'),
    docs: [
      { name: t('Depotauszug Mitarbeiter', 'Staff account statement'), meta: t('M-012 · Dezember 2026', 'M-012 · December 2026'), lines: [{ text: t('07.12.2026 Kauf 150 Nestlé N', '07.12.2026 Buy 150 Nestlé N'), hit: true }] },
      { name: t('Handelsjournal Kunden', 'Client trade log'), meta: t('Export 21.12.2026', 'Export 21.12.2026'), lines: [{ text: t("08.12.2026 Kauf 4'200 Nestlé N, 11 Depots", '08.12.2026 Buy 4,200 Nestlé N, 11 portfolios'), hit: true }] },
    ],
    extracted: [
      { label: t('Privater Kauf', 'Personal purchase'), value: same('07.12.2026'), doc: 0 },
      { label: t('Kundenkauf', 'Client purchase'), value: same('08.12.2026'), doc: 1 },
    ],
    checks: [
      { label: t('Gleicher Titel in beiden Listen', 'Same security in both lists'), result: same('Nestlé N'), pass: false, from: [0, 1] },
      { label: t('Abstand zum Kundenkauf, Sperrfrist laut Ethikkodex 5 Tage', 'Gap to client purchase, blackout in code of ethics is 5 days'), result: t('1 Tag', '1 day'), pass: false, from: [0, 1] },
      { label: t('Vorabgenehmigung vorhanden', 'Pre-approval on file'), result: t('fehlt', 'missing'), pass: false },
    ],
    explain: [
      { text: t('Der private Kauf liegt in der Sperrfrist des internen Ethikkodex.', 'The personal purchase falls within the blackout period of the internal code of ethics.'), doc: 0 },
      { text: t('Am Folgetag wurde derselbe Titel für elf Kundendepots gekauft.', 'The next day the same security was bought for eleven client portfolios.'), doc: 1 },
    ],
    remedies: [t('Stellungnahme einholen und Verstoss dokumentieren', 'Obtain a statement and document the breach'), t('Gewinn abführen lassen und Schulung anordnen', 'Require surrender of profit and order training')],
  },
  {
    id: 'F-104', client: 'example', topic: 4, high: false, due: '15.01.2027',
    title: t('Form ADV widerspricht der Buchhaltung', 'Form ADV contradicts the accounts'),
    summary: t('Form ADV sagt «keine Retrozessionen». Die Buchhaltung zeigt zwei Eingänge.', 'Form ADV says “no retrocessions”. The accounts show two receipts.'),
    docs: [
      { name: same('Form ADV Part 2A'), meta: t('März 2026', 'March 2026'), lines: [{ text: t('Die Firma erhält keine Retrozessionen von Dritten. (Übersetzung)', 'The firm does not receive retrocessions from third parties.'), hit: true }] },
      { name: t('Buchhaltung, Konto 3410', 'General ledger, account 3410'), meta: t('Export 18.12.2026', 'Export 18.12.2026'), lines: [{ text: t("12.05.2026 Retrozession Fonds A: 3'100 USD", '12.05.2026 Retrocession fund A: USD 3,100'), hit: true }, { text: t("11.11.2026 Retrozession Fonds A: 3'250 USD", '11.11.2026 Retrocession fund A: USD 3,250'), hit: true }] },
    ],
    extracted: [
      { label: t('Angabe in Form ADV', 'Statement in Form ADV'), value: t('keine', 'none'), doc: 0 },
      { label: t('Summe in der Buchhaltung', 'Total in the accounts'), value: usd(6350), doc: 1 },
    ],
    checks: [{ label: t('Angabe und Buchhaltung stimmen überein', 'Statement and accounts agree'), result: t('Widerspruch', 'Contradiction'), pass: false, from: [0, 1] }],
    explain: [
      { text: t('Form ADV verneint Zahlungen von Dritten.', 'Form ADV denies payments from third parties.'), doc: 0 },
      { text: t('Zwei Buchungen im Jahr 2026 sind als Retrozession bezeichnet.', 'Two 2026 entries are labelled as retrocessions.'), doc: 1 },
    ],
    remedies: [t('Änderung von Form ADV durch US-Anwalt prüfen lassen', 'Have US counsel review an amendment to Form ADV'), t('Buchungen klären, bevor etwas geändert wird', 'Clarify the entries before changing anything')],
  },
  {
    id: 'F-101', client: 'muster', topic: 1, high: false, due: '08.01.2027',
    title: t('Depot passt nicht zum Risikoprofil', 'Portfolio does not match risk profile'),
    summary: t('Kundin K-0322 will wenig Risiko. Ihr Depot enthält 80 % Aktien.', 'Client K-0322 wants low risk. The portfolio holds 80% equities.'),
    docs: [
      { name: t('Anlegerprofil', 'Investor profile'), meta: t('02.02.2025', '02.02.2025'), lines: [{ text: t('Risikoprofil: tief. Aktien höchstens 30 %.', 'Risk profile: low. Equities 30% at most.'), hit: true }] },
      { name: t('Depotauszug', 'Custody statement'), meta: t('Stand 30.11.2026', 'As of 30.11.2026'), lines: [{ text: t('Aktien: 80 % des Depotwerts', 'Equities: 80% of portfolio value'), hit: true }] },
    ],
    extracted: [
      { label: t('Limite Aktien', 'Equity limit'), value: t('30 %', '30%'), doc: 0 },
      { label: t('Anteil Aktien', 'Equity share'), value: t('80 %', '80%'), doc: 1 },
    ],
    checks: [{ label: t('Aktienanteil innerhalb der Limite', 'Equity share within limit'), result: t('+50 Prozentpunkte', '+50 percentage points'), pass: false, from: [0, 1] }],
    explain: [
      { text: t('Das Profil erlaubt höchstens 30 % Aktien.', 'The profile allows 30% equities at most.'), doc: 0 },
      { text: t('Ob ein Kundenwunsch vorliegt, geht aus den Unterlagen nicht hervor.', 'The files do not show whether the client asked for this.'), doc: 1 },
    ],
    remedies: [t('Gespräch mit der Kundin führen und Profil bestätigen', 'Speak with the client and confirm the profile'), t('Depot an das Profil anpassen', 'Rebalance the portfolio to the profile')],
  },
  {
    id: 'F-105', client: 'muster', topic: 5, high: true, due: '23.12.2026',
    title: t('Zahlung auf unbekanntes Konto', 'Payment to an unknown account'),
    summary: t("50'000 USD gingen auf ein Konto, das nicht hinterlegt ist. Der Kundenauftrag fehlt.", 'USD 50,000 went to an account that is not on file. The client instruction is missing.'),
    docs: [
      { name: t('Zahlungsjournal', 'Payment log'), meta: t('Depotbank · 17.12.2026', 'Custodian · 17.12.2026'), lines: [{ text: t("17.12.2026 Ausgang 50'000 USD, Konto endet auf 8841", '17.12.2026 Outgoing USD 50,000, account ending 8841'), hit: true }] },
      { name: t('Hinterlegte Konten K-0290', 'Accounts on file K-0290'), meta: t('Stand 01.12.2026', 'As of 01.12.2026'), lines: [{ text: t('Einziges Konto: endet auf 2075', 'Only account: ending 2075'), hit: true }] },
    ],
    extracted: [
      { label: t('Zielkonto', 'Target account'), value: t('endet auf 8841', 'ending 8841'), doc: 0 },
      { label: t('Hinterlegtes Konto', 'Account on file'), value: t('endet auf 2075', 'ending 2075'), doc: 1 },
    ],
    checks: [
      { label: t('Zielkonto ist hinterlegt', 'Target account is on file'), result: t('nein', 'no'), pass: false, from: [0, 1] },
      { label: t('Kundenauftrag vorhanden', 'Client instruction on file'), result: t('fehlt', 'missing'), pass: false },
    ],
    explain: [
      { text: t('Das Zielkonto kommt in den Kundendaten nicht vor.', 'The target account does not appear in the client data.'), doc: 1 },
      { text: t('Ohne Auftrag kann der Agent die Zahlung nicht erklären und stoppt.', 'Without an instruction the agent cannot explain the payment and stops.'), doc: 0 },
    ],
    remedies: [t('Kundenauftrag verlangen und Kunden über bekannte Nummer anrufen', 'Request the instruction and call the client on a known number'), t('Depotbank sofort informieren', 'Inform the custodian immediately')],
  },
  {
    id: 'F-107', client: 'muster', topic: 7, high: false, due: '30.12.2026',
    title: t('Werbung ohne Nettorendite', 'Advertisement without net return'),
    summary: t('Die Website wirbt mit «12 % Rendite». Die Rendite nach Gebühren fehlt. Die Freigabe ist gestoppt.', 'The website advertises a “12% return”. The return after fees is missing. The release is stopped.'),
    docs: [{ name: t('Entwurf Website', 'Website draft'), meta: t('Version 3 · 16.12.2026', 'Version 3 · 16.12.2026'), lines: [{ text: t('«12 % Rendite im Jahr 2025»', '“12% return in 2025”'), hit: true }, { text: t('Jetzt Termin vereinbaren.', 'Book a meeting now.') }] }],
    extracted: [
      { label: t('Bruttorendite', 'Gross return'), value: t('12 %', '12%'), doc: 0 },
      { label: t('Nettorendite', 'Net return'), value: t('nicht genannt', 'not stated'), doc: 0 },
    ],
    checks: [{ label: t('Nettorendite gleich deutlich gezeigt', 'Net return shown with equal prominence'), result: t('fehlt', 'missing'), pass: false, from: [0] }],
    explain: [{ text: t('Der Text zeigt eine Rendite, aber nicht die Rendite nach Gebühren.', 'The text shows a return but not the return after fees.'), doc: 0 }],
    remedies: [t('Nettorendite ergänzen und erneut vorlegen', 'Add the net return and resubmit'), t('Aussage zur Rendite streichen', 'Remove the return claim')],
  },
  {
    id: 'F-102', client: 'beispiel', topic: 2, high: false, due: '12.01.2027',
    title: t('Ungleiche Zuteilung von Trades', 'Uneven trade allocation'),
    summary: t('18 von 20 Trades mit Tagesgewinn gingen an den grössten Kunden.', '18 of 20 trades with a same-day gain went to the largest client.'),
    docs: [{ name: t('Handelsjournal Q4', 'Trade log Q4'), meta: t('Export 18.12.2026', 'Export 18.12.2026'), lines: [{ text: t('20 Trades mit Tagesgewinn, davon 18 an K-0001', '20 trades with a same-day gain, 18 of them to K-0001'), hit: true }, { text: t('Anteil von K-0001 am verwalteten Vermögen: 35 %', 'Share of K-0001 in managed assets: 35%'), hit: true }] }],
    extracted: [
      { label: t('Anteil an guten Trades', 'Share of good trades'), value: t('90 %', '90%'), doc: 0 },
      { label: t('Anteil am Vermögen', 'Share of assets'), value: t('35 %', '35%'), doc: 0, line: 1 },
    ],
    checks: [{ label: t('Zuteilung im Verhältnis zum Vermögen, Toleranz 10 Punkte', 'Allocation in proportion to assets, tolerance 10 points'), result: t('+55 Punkte', '+55 points'), pass: false, from: [0, 1] }],
    explain: [{ text: t('Das Muster ist auffällig, beweist aber noch keine Bevorzugung.', 'The pattern stands out, but does not prove favouritism.'), doc: 0 }],
    remedies: [t('Handelsabteilung um Begründung je Trade bitten', 'Ask the trading desk to justify each trade'), t('Zuteilung vor Ausführung verpflichtend festhalten', 'Require allocation to be recorded before execution')],
  },
  {
    id: 'F-109', client: 'beispiel', topic: 9, high: true, due: '14.01.2027',
    title: t('Postfach gehackt, 30-Tage-Frist läuft', 'Mailbox hacked, 30-day deadline running'),
    summary: t('Ein Postfach mit Kundendaten wurde am 15. Dezember kompromittiert. Betroffene Kunden sind spätestens am 14. Januar zu informieren.', 'A mailbox with client data was compromised on 15 December. Affected clients must be notified by 14 January at the latest.'),
    docs: [{ name: t('Vorfallmeldung IT', 'IT incident report'), meta: t('15.12.2026 · 09:40', '15.12.2026 · 09:40'), lines: [{ text: t('Vorfall bekannt seit 15.12.2026. Zugriff auf 1 Postfach.', 'Incident known since 15.12.2026. Access to 1 mailbox.'), hit: true }, { text: t('Enthält Passkopien von 14 Kunden.', 'Contains passport copies of 14 clients.'), hit: true }] }],
    extracted: [
      { label: t('Bekannt seit', 'Known since'), value: same('15.12.2026'), doc: 0 },
      { label: t('Betroffene Kunden', 'Affected clients'), value: same('14'), doc: 0, line: 1 },
    ],
    checks: [
      { label: t('Frist berechnet: 15.12.2026 + 30 Tage', 'Deadline calculated: 15.12.2026 + 30 days'), result: same('14.01.2027'), pass: true, from: [0] },
      { label: t('Kundenmeldung versendet', 'Client notice sent'), result: t('offen', 'open'), pass: false },
    ],
    explain: [{ text: t('Das Postfach enthält sensible Kundendaten. Ein Entwurf der Kundenmeldung liegt bereit.', 'The mailbox contains sensitive client data. A draft client notice is ready.'), doc: 0, line: 1 }],
    remedies: [t('Entwurf der Kundenmeldung freigeben, Firma versendet', 'Approve the draft notice, the firm sends it'), t('Zuerst Umfang mit IT klären, Frist bleibt', 'Clarify the scope with IT first, deadline stays')],
  },
  {
    id: 'F-110', client: 'beispiel', topic: 10, high: false, due: '31.01.2027',
    title: t('Notfallplan seit zwei Jahren nicht getestet', 'Continuity plan not tested for two years'),
    summary: t('Der letzte Test war im November 2024. Der interne Plan verlangt einen Test pro Jahr.', 'The last test was in November 2024. The internal plan requires one test per year.'),
    docs: [{ name: t('Notfallplan', 'Continuity plan'), meta: t('Version 4 · Januar 2024', 'Version 4 · January 2024'), lines: [{ text: t('Der Plan wird jedes Jahr getestet.', 'The plan is tested every year.'), hit: true }] }, { name: t('Testprotokoll', 'Test log'), meta: same('19.11.2024'), lines: [{ text: t('Test Handelssystem: bestanden', 'Trading system test: passed'), hit: true }] }],
    extracted: [
      { label: t('Verlangter Abstand', 'Required interval'), value: t('12 Monate', '12 months'), doc: 0 },
      { label: t('Letzter Test', 'Last test'), value: same('19.11.2024'), doc: 1 },
    ],
    checks: [{ label: t('Test innerhalb von 12 Monaten', 'Test within 12 months'), result: t('25 Monate', '25 months'), pass: false, from: [0, 1] }],
    explain: [{ text: t('Für 2025 und 2026 liegt kein Testprotokoll vor.', 'There is no test log for 2025 or 2026.'), doc: 1 }],
    remedies: [t('Test im Januar ansetzen und Protokoll ablegen', 'Schedule a test in January and file the log'), t('Plan zuerst aktualisieren, dann testen', 'Update the plan first, then test')],
  },
];

export type Evidence = { id: string; client: ClientId; topic: number; name: Text; result: Text; date: string; by: string; finding?: string };

const ok = t('Bestanden', 'Passed');
const ev = (n: number, client: ClientId, topic: number, name: Text, date: string): Evidence => ({ id: `E-${n}`, client, topic, name, result: ok, date, by: REVIEWER });

// One record per topic that has no open finding, plus older fee checks.
export const EVIDENCE: Evidence[] = [
  ev(2411, 'example', 8, t('Gebührenkontrolle 2024', 'Fee check 2024'), '16.12.2024'),
  ev(2601, 'example', 1, t('Prüfung der Anlageziele 2026', 'Suitability review 2026'), '12.11.2026'),
  ev(2602, 'example', 2, t('Ausführung und Zuteilung 2026', 'Execution and allocation 2026'), '18.11.2026'),
  ev(2603, 'example', 5, t('Zahlungen an Dritte 2026', 'Third-party payments 2026'), '20.11.2026'),
  ev(2604, 'example', 6, t('Vollständigkeit des Archivs 2026', 'Archive completeness 2026'), '24.11.2026'),
  ev(2605, 'example', 7, t('Marketing-Prüfung Q4', 'Marketing review Q4'), '02.12.2026'),
  ev(2606, 'example', 9, t('Dienstleister und Zugriffe 2026', 'Vendors and access 2026'), '04.12.2026'),
  ev(2607, 'example', 10, t('Test Notfallplan 2026', 'Continuity plan test 2026'), '09.12.2026'),
  ev(2611, 'muster', 2, t('Ausführung und Zuteilung 2026', 'Execution and allocation 2026'), '10.11.2026'),
  ev(2612, 'muster', 3, t('Private Geschäfte Q4', 'Personal trading Q4'), '03.12.2026'),
  ev(2613, 'muster', 4, t('Abgleich Form ADV 2026', 'Form ADV comparison 2026'), '20.11.2026'),
  ev(2614, 'muster', 6, t('Vollständigkeit des Archivs 2026', 'Archive completeness 2026'), '25.11.2026'),
  ev(2615, 'muster', 8, t('Gebührenkontrolle Q4', 'Fee check Q4'), '07.12.2026'),
  ev(2616, 'muster', 9, t('Dienstleister und Zugriffe 2026', 'Vendors and access 2026'), '08.12.2026'),
  ev(2617, 'muster', 10, t('Test Notfallplan 2026', 'Continuity plan test 2026'), '14.10.2026'),
  ev(2621, 'beispiel', 1, t('Prüfung der Anlageziele 2026', 'Suitability review 2026'), '05.11.2026'),
  ev(2622, 'beispiel', 3, t('Private Geschäfte Q4', 'Personal trading Q4'), '01.12.2026'),
  ev(2623, 'beispiel', 4, t('Abgleich Form ADV 2026', 'Form ADV comparison 2026'), '17.11.2026'),
  ev(2624, 'beispiel', 5, t('Zahlungen an Dritte 2026', 'Third-party payments 2026'), '19.11.2026'),
  ev(2625, 'beispiel', 6, t('Vollständigkeit des Archivs 2026', 'Archive completeness 2026'), '26.11.2026'),
  ev(2626, 'beispiel', 7, t('Marketing-Prüfung Q4', 'Marketing review Q4'), '03.12.2026'),
  ev(2627, 'beispiel', 8, t('Gebührenkontrolle Q4', 'Fee check Q4'), '10.12.2026'),
];

export type Phase = {
  name: Text;
  agent: Text;
  check: Text;
  person: Text;
  later?: boolean;
  outputTitle: Text;
  output: { left: Text; right: Text; state: 'ok' | 'open' }[];
  link?: { href: string; label: Text };
};

export const PHASES: Phase[] = [
  {
    name: t('Aufnahme', 'Intake'),
    agent: t('Liest Verträge und Richtlinien, listet Lücken', 'Reads contracts and policies, lists gaps'),
    check: t('Checkliste der verlangten Dokumente', 'Checklist of required documents'),
    person: t('Bestätigt die Angaben', 'Confirms the information'),
    outputTitle: t('Dokumenten-Checkliste', 'Document checklist'),
    output: [
      { left: t('Verwaltungsverträge', 'Management agreements'), right: t('gelesen, Version geprüft', 'read, version checked'), state: 'ok' },
      { left: t('Gebührenordnung', 'Fee schedule'), right: t('gelesen, Version geprüft', 'read, version checked'), state: 'ok' },
      { left: t('Ethikkodex', 'Code of ethics'), right: t('gelesen, Version geprüft', 'read, version checked'), state: 'ok' },
      { left: t('Liste der Dienstleister', 'List of vendors'), right: t('fehlt, bei der Firma angefragt', 'missing, requested from the firm'), state: 'open' },
    ],
  },
  {
    name: t('Anmeldung', 'Registration'), later: true,
    agent: t('Entwirft Form ADV und Form CRS', 'Drafts Form ADV and Form CRS'),
    check: t('Pflichtfelder, gleiche Zahlen in allen Teilen', 'Required fields, same numbers in all parts'),
    person: t('US-Anwalt prüft, Firma reicht ein', 'US counsel reviews, the firm files'),
    outputTitle: t('Entwurf Form ADV', 'Form ADV draft'),
    output: [
      { left: t('Pflichtfelder ausgefüllt', 'Required fields completed'), right: t('Part 1A und 2A', 'Parts 1A and 2A'), state: 'ok' },
      { left: t('Gebührensatz gleich wie in den Verträgen', 'Fee rate matches the contracts'), right: t('1,0 %', '1.0%'), state: 'ok' },
      { left: t('Prüfung durch US-Anwalt', 'Review by US counsel'), right: t('offen', 'open'), state: 'open' },
      { left: t('Einreichung durch die Firma', 'Filing by the firm'), right: t('offen, nie durch den Agenten', 'open, never by the agent'), state: 'open' },
    ],
  },
  {
    name: t('Aufbau', 'Setup'),
    agent: t('Entwirft Handbuch, Ethikkodex und Kalender', 'Drafts manual, code of ethics and calendar'),
    check: t('Jede Pflicht hat Kontrolle, Person und Nachweis', 'Every duty has a control, a person and evidence'),
    person: t('Compliance Officer gibt frei', 'Compliance officer approves'),
    outputTitle: t('Von der Pflicht zur Kontrolle', 'From duty to control'),
    output: [
      { left: t('Gebühren wie vereinbart', 'Fees as agreed'), right: t('Nachrechnung pro Quartal · CCO', 'Quarterly recalculation · CCO'), state: 'ok' },
      { left: t('Private Geschäfte melden', 'Report personal trades'), right: t('Abgleich pro Quartal · Compliance', 'Quarterly matching · Compliance'), state: 'ok' },
      { left: t('Werbung freigeben', 'Approve advertising'), right: t('Vor Veröffentlichung · Partner', 'Before publication · Partner'), state: 'ok' },
      { left: t('Notfallplan testen', 'Test the continuity plan'), right: t('Jährlich · Partner', 'Yearly · Partner'), state: 'ok' },
    ],
  },
  {
    name: t('Betrieb', 'Operations'),
    agent: t('Liest Belege, meldet Auffälligkeiten', 'Reads records, reports anomalies'),
    check: t('Rechnung, Fristen, Vollständigkeit', 'Calculation, deadlines, completeness'),
    person: t('Beurteilt und behebt', 'Assesses and fixes'),
    outputTitle: t('Beispiel: Gebührenkontrolle Q4', 'Example: fee check Q4'),
    output: [
      { left: t('Unterlagen gesammelt', 'Files collected'), right: files(12, 12), state: 'ok' },
      { left: t('Gebühr nachgerechnet', 'Fee recalculated'), right: usd(fee.expected), state: 'ok' },
      { left: t('Vergleich mit Rechnung', 'Comparison with invoice'), right: { de: `gestoppt: +${usd(overQuarter).de}`, en: `stopped: +${usd(overQuarter).en}` }, state: 'open' },
    ],
    link: { href: '#/findings/F-108', label: t('Befund öffnen', 'Open finding') },
  },
  {
    name: t('Jahresreview', 'Annual review'),
    agent: t('Entwirft den Bericht', 'Drafts the report'),
    check: t('Belegnummern und Zahlenabgleich', 'Evidence numbers and figures match'),
    person: t('Prüft und unterschreibt', 'Reviews and signs'),
    outputTitle: t('Entwurf nach Rule 206(4)-7', 'Draft under Rule 206(4)-7'),
    output: [
      { left: t('Zehn Themen, je mit Belegnummer', 'Ten topics, each with an evidence number'), right: t('automatisch verknüpft', 'linked automatically'), state: 'ok' },
      { left: t('Offene Befunde', 'Open findings'), right: t('sperren die Unterschrift', 'block the signature'), state: 'open' },
    ],
    link: { href: '#/review', label: t('Jahresreview öffnen', 'Open annual review') },
  },
  {
    name: t('Wartung', 'Maintenance'),
    agent: t('Vergleicht neue Regeltexte mit dem Handbuch', 'Compares new rule texts with the manual'),
    check: t('Nur amtliche Quellen, mit Datum und Link', 'Official sources only, with date and link'),
    person: t('Entscheidet über Änderungen', 'Decides on changes'),
    outputTitle: t('Letzte Meldung', 'Latest alert'),
    output: [
      { left: t('SEC Risk Alert zu Jahresreviews', 'SEC risk alert on annual reviews'), right: same('14.09.2026'), state: 'ok' },
      { left: t('Vorgeschlagene Änderung', 'Proposed change'), right: t('wartet auf Entscheid', 'waiting for decision'), state: 'open' },
    ],
    link: { href: '#/updates', label: t('Regeländerung öffnen', 'Open rule update') },
  },
];

export const ALERT = {
  title: t('SEC Risk Alert zu jährlichen Compliance-Reviews', 'SEC risk alert on annual compliance reviews'),
  date: '14.09.2026',
  source: 'https://www.sec.gov/files/examinations-observations-regarding-investment-adviser-annual-compliance-review-091426.pdf',
  changed: t('Die SEC beschreibt Mängel in Jahresreviews: zum Beispiel fehlende Belege und empfohlene Korrekturen, die nie umgesetzt wurden.', 'The SEC describes weaknesses in annual reviews, such as missing records and recommended fixes that were never made.'),
  urgency: t('Hoch: Der nächste Jahresreview steht bald an', 'High: the next annual review is due soon'),
  affected: t('Review-Verfahren, Befundliste, Belegarchiv', 'Review procedure, findings log, evidence archive'),
  manual: {
    name: t('Compliance-Handbuch', 'Compliance manual'), meta: t('Version 5 · Januar 2026', 'Version 5 · January 2026'),
    lines: [
      { text: t('12. Der CCO führt jedes Jahr einen Review durch.', '12. The CCO carries out a review every year.') },
      { text: t('13. Der Review prüft die Kontrollen des laufenden Jahres.', '13. The review tests the controls of the current year.'), hit: true },
      { text: t('14. Der CCO unterschreibt den Bericht.', '14. The CCO signs the report.') },
    ],
  } satisfies Doc,
  action: t('Prüfpunkt ergänzen: Wurden die Korrekturen des Vorjahres umgesetzt?', "Add a check: were last year's fixes completed?"),
};
