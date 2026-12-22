import { ALERT, EVIDENCE, type Text } from './data.ts';
import { ADV_SECTIONS, staleSource } from './adv.ts';
import { evidenceSource, findingSource, type Source } from './source.ts';
import { initial, reducer, type State } from './state.ts';

const t = (de: string, en: string): Text => ({ de, en });

export type Step = {
  route: string;
  /** data-tour value of the highlighted element. */
  target: string;
  /** data-tour value of the element to click. "Next" clicks it too, so a tour cannot get stuck. */
  click?: string;
  /** Stay on this step after the click, because something plays on screen. */
  stay?: boolean;
  /** Document panel that must be open during this step. */
  src?: Source;
  chat?: boolean;
  title: Text;
  what: Text;
  why: Text;
  how: Text;
};
export type TourId = 'fee' | 'adv' | 'review' | 'rule';
export type Tour = { id: TourId; name: Text; promise: Text; minutes: number; start: State; steps: Step[]; end: Text };

const close = t('Schliessen Sie das Dokument.', 'Close the document.');
const at = '22.12.2026 08:10';
const oneLeft = (['F-103', 'F-104'] as const).reduce((s, id) => reducer(s, { type: 'sign', id, remedy: 0, at }), initial);

export const TOURS: Tour[] = [
  {
    id: 'fee', minutes: 2, start: initial,
    name: t('Gebührenkontrolle', 'Fee check'),
    promise: t('Eine falsche Rechnung finden, belegen und korrigieren.', 'Find a wrong invoice, prove it and correct it.'),
    end: t('Von der Rechnung bis zum unterschriebenen Beleg: Der Agent bereitet vor, die Prüfung stoppt, eine Person entscheidet.', 'From invoice to signed record: the agent prepares, the check stops, a person decides.'),
    steps: [
      {
        route: 'cockpit', target: 'next-action', click: 'next-action-btn',
        title: t('Das Wichtigste zuerst', 'The most important thing first'),
        what: t('Das Cockpit zeigt zuerst, was jetzt Ihren Entscheid braucht.', 'The cockpit first shows what needs your decision now.'),
        why: t('Die Firma muss der SEC zeigen, dass ihre Kontrollen laufen und Fehler behoben werden.', 'The firm must show the SEC that its controls run and that errors get fixed.'),
        how: t('Öffnen Sie den Befund.', 'Open the finding.'),
      },
      {
        route: 'findings/F-108', target: 'steps', click: 'replay', stay: true,
        title: t('Sieben Schritte, drei Rollen', 'Seven steps, three roles'),
        what: t('Blau arbeitet die KI, gelb rechnet eine feste Prüfung ohne KI, am Ende entscheidet eine Person.', 'Blue is AI, yellow is a fixed check without AI, and a person decides at the end.'),
        why: t('KI kann sich irren. Darum folgt auf sie eine Prüfung, die immer gleich rechnet.', 'AI can be wrong. So it is followed by a check that always calculates the same way.'),
        how: t('Spielen Sie die Prüfung ab und schauen Sie zu.', 'Replay the check and watch.'),
      },
      {
        route: 'findings/F-108', target: 'values', click: 'value-0',
        title: t('Die Spur jeder Zahl', 'The trace behind every number'),
        what: t('Diese Werte hat die KI gelesen. Jeder ist mit seinem Dokument verbunden.', 'The AI read these values. Each one is linked to its document.'),
        why: t('Eine Zahl ohne Quelle überzeugt keinen Prüfer.', 'A number without a source does not convince an examiner.'),
        how: t('Klicken Sie auf den vereinbarten Satz.', 'Click the agreed rate.'),
      },
      {
        route: 'findings/F-108', target: 'source', click: 'source-close', src: findingSource('F-108', 0, 1),
        title: t('Genau diese Zeile', 'Exactly this line'),
        what: t('Der Vertrag öffnet sich bei Ziffer 7. Die gelesene Stelle ist markiert, unten steht der Weg des Werts.', 'The contract opens at clause 7. The passage is highlighted, and the trail of the value is below.'),
        why: t('Sie prüfen die KI in Sekunden, statt den Vertrag zu durchsuchen.', 'You verify the AI in seconds instead of searching the contract.'),
        how: close,
      },
      {
        route: 'findings/F-108', target: 'checks', click: 'calc',
        title: t('Hier rechnet keine KI', 'No AI in this calculation'),
        what: t("Eine feste Formel rechnet nach: 5'000 USD wären richtig, 6'000 USD wurden verrechnet.", 'A fixed formula recalculates: USD 5,000 would be right, USD 6,000 was charged.'),
        why: t('Der Kunde zahlt zu viel, und die Firma verletzt ihren eigenen Vertrag.', 'The client pays too much, and the firm breaks its own contract.'),
        how: t('Klicken Sie auf den Depotwert, der in die Rechnung einfliesst.', 'Click the portfolio value used in the calculation.'),
      },
      {
        route: 'findings/F-108', target: 'source', click: 'source-close', src: findingSource('F-108', 2),
        title: t('Auch die Rechnung hat Belege', 'The calculation has proof too'),
        what: t('Der Depotwert stammt direkt von der Depotbank.', 'The portfolio value comes directly from the custodian.'),
        why: t('Die Quelle ist unabhängig von der Firma, die geprüft wird.', 'The source is independent of the firm being checked.'),
        how: close,
      },
      {
        route: 'findings/F-108', target: 'decision', click: 'sign',
        title: t('Eine Person entscheidet', 'A person decides'),
        what: t('Der Agent schlägt Massnahmen vor. Sie wählen eine und unterschreiben, oder geben den Fall zurück.', 'The agent proposes remedies. You choose one and sign, or send the case back.'),
        why: t('Die Verantwortung bleibt bei einer Person mit Namen, nie bei der KI.', 'Responsibility stays with a named person, never with the AI.'),
        how: t('Geben Sie die Korrektur frei.', 'Approve the correction.'),
      },
      {
        route: 'findings/F-108', target: 'signed', click: 'chat-button',
        title: t('Der Beleg entsteht von selbst', 'The record creates itself'),
        what: t('Entscheid, Name und Zeit sind abgelegt. Der Jahresreview steigt auf 80 %.', 'Decision, name and time are stored. The annual review rises to 80%.'),
        why: t('Fehlende Belege und nie umgesetzte Korrekturen gehören zu den Mängeln, die die SEC nennt.', 'Missing records and fixes never made are weaknesses the SEC has reported.'),
        how: t('Öffnen Sie oben rechts die Fragen an die Belege.', 'Open “Ask the evidence” at the top right.'),
      },
      {
        route: 'findings/F-108', target: 'chat', click: 'chat-q0', stay: true, chat: true,
        title: t('Fragen Sie die Belege', 'Ask the evidence'),
        what: t('Der Chat antwortet nur aus den Unterlagen und nennt die Stelle.', 'The chat answers only from the files and names the passage.'),
        why: t('Ohne Quelle gibt er keine Antwort. So erfindet er nichts.', 'Without a source it gives no answer. So it makes nothing up.'),
        how: t('Stellen Sie die erste Frage.', 'Ask the first question.'),
      },
    ],
  },
  {
    id: 'adv', minutes: 2, start: initial,
    name: t('Form ADV ausfüllen', 'Fill in Form ADV'),
    promise: t('Das SEC-Formular aus vorhandenen Unterlagen entwerfen.', 'Draft the SEC form from existing documents.'),
    end: t('Aus Unterlagen wird ein geprüfter Entwurf. Ein US-Anwalt prüft ihn, und die Firma reicht ihn selbst ein.', 'Documents become a checked draft. US counsel reviews it, and the firm files it itself.'),
    steps: [
      {
        route: 'adv', target: 'adv-fill', click: 'adv-fill',
        title: t('Das Formular der SEC', 'The SEC form'),
        what: t('Form ADV ist das zentrale Formular für Anlageberater bei der SEC. Hier ist es noch leer.', 'Form ADV is the main form for investment advisers at the SEC. Here it is still empty.'),
        why: t('Es ist öffentlich und lang, und falsche Angaben können Folgen haben.', 'It is public and long, and false statements can have consequences.'),
        how: t('Lassen Sie den Agenten den Entwurf ausfüllen.', 'Let the agent fill in the draft.'),
      },
      {
        route: 'adv', target: 'adv-office', click: 'adv-office-value',
        title: t('Jedes Feld hat eine Quelle', 'Every field has a source'),
        what: t('Feld 2.A.(4) fragt, ob der Hauptsitz ausserhalb der USA liegt. Der Agent sagt Ja.', 'Item 2.A.(4) asks whether the principal office is outside the US. The agent says yes.'),
        why: t('Wer unterschreibt, muss jede Antwort belegen können.', 'Whoever signs must be able to support every answer.'),
        how: t('Klicken Sie auf die Antwort.', 'Click the answer.'),
      },
      {
        route: 'adv', target: 'source', click: 'source-close', src: ADV_SECTIONS[1].fields[0].src,
        title: t('Direkt zur Fundstelle', 'Straight to the passage'),
        what: t('Der Handelsregisterauszug nennt den Sitz in Zürich. Die Zeile ist markiert.', 'The commercial register extract gives the office in Zurich. The line is highlighted.'),
        why: t('Niemand muss nachfragen, woher eine Angabe kommt.', 'Nobody has to ask where an answer comes from.'),
        how: close,
      },
      {
        route: 'adv', target: 'adv-check', click: 'adv-stale',
        title: t('Die Prüfung stoppt', 'The check stops'),
        what: t('186 und 24 Depots ergeben 210. Eine zweite Liste nennt 201.', '186 and 24 accounts make 210. A second list says 201.'),
        why: t('Widersprüche im Formular fallen in einer Prüfung auf. Besser, sie fallen vorher auf.', 'Contradictions in the form surface in an exam. It is better to find them before.'),
        how: t('Klicken Sie auf 201, um die zweite Quelle zu sehen.', 'Click 201 to see the second source.'),
      },
      {
        route: 'adv', target: 'source', click: 'source-close', src: staleSource,
        title: t('Der Stempel verrät es', 'The stamp gives it away'),
        what: t('Diese Kundenliste ist vom Juni und als veraltet markiert.', 'This client list is from June and marked as outdated.'),
        why: t('Jedes Dokument trägt Quelle, Version und Datum. So arbeitet niemand mit alten Zahlen.', 'Every document carries source, version and date. So nobody works with old numbers.'),
        how: close,
      },
      {
        route: 'adv', target: 'adv-decision', click: 'adv-confirm',
        title: t('Entscheiden und begründen', 'Decide and give a reason'),
        what: t('Sie bestätigen 210 und halten den Grund fest.', 'You confirm 210 and record the reason.'),
        why: t('Der Grund bleibt im Protokoll, falls später jemand fragt.', 'The reason stays in the trail in case someone asks later.'),
        how: t('Bestätigen Sie den Wert.', 'Confirm the value.'),
      },
      {
        route: 'adv', target: 'adv-done', click: 'adv-finding',
        title: t('Entwurf, keine Einreichung', 'A draft, not a filing'),
        what: t('Der Entwurf geht an den US-Anwalt. Ein Widerspruch zu Retrozessionen ist noch offen.', 'The draft goes to US counsel. One contradiction about retrocessions is still open.'),
        why: t('Der Agent reicht nie selbst ein. Offene Punkte bleiben sichtbar.', 'The agent never files. Open points stay visible.'),
        how: t('Öffnen Sie den offenen Befund.', 'Open the open finding.'),
      },
    ],
  },
  {
    id: 'review', minutes: 2, start: oneLeft,
    name: t('Jahresreview', 'Annual review'),
    promise: t('Vom letzten offenen Befund zum unterschriebenen Bericht.', 'From the last open finding to the signed report.'),
    end: t('Der Bericht entsteht während des Jahres. Am Ende bleibt nur noch prüfen und unterschreiben.', 'The report builds up during the year. At the end you only review and sign.'),
    steps: [
      {
        route: 'review', target: 'review-8', click: 'review-8',
        title: t('Ein Befund ist noch offen', 'One finding is still open'),
        what: t('Der Bericht deckt zehn SEC-Themen ab. Neun sind belegt, eines ist offen.', 'The report covers ten SEC topics. Nine have proof, one is open.'),
        why: t('Rule 206(4)-7 verlangt jedes Jahr einen Review. Er soll nichts Offenes verstecken.', 'Rule 206(4)-7 requires a review every year. It should not hide anything open.'),
        how: t('Öffnen Sie Thema 8.', 'Open topic 8.'),
      },
      {
        route: 'findings/F-108', target: 'decision', click: 'sign',
        title: t('Den Befund schliessen', 'Close the finding'),
        what: t('Der Agent hat alles vorbereitet: Vergleich, Erklärung und Massnahmen.', 'The agent has prepared everything: comparison, explanation and remedies.'),
        why: t('Ein Befund zählt erst als erledigt, wenn die Korrektur festgehalten ist.', 'A finding only counts as closed once the fix is documented.'),
        how: t('Geben Sie die Korrektur frei.', 'Approve the correction.'),
      },
      {
        route: 'findings/F-108', target: 'signed', click: 'to-review',
        title: t('Der Bericht rechnet mit', 'The report keeps up'),
        what: t('Der Beleg ist abgelegt, und der Jahresreview steht bei 100 %.', 'The record is stored, and the annual review is at 100%.'),
        why: t('Niemand muss am Jahresende Belege zusammensuchen.', 'Nobody has to collect records at year-end.'),
        how: t('Gehen Sie zurück zum Jahresreview.', 'Go back to the annual review.'),
      },
      {
        route: 'review', target: 'review-1', click: 'review-1',
        title: t('Jede Aussage ist belegt', 'Every statement has proof'),
        what: t('Rechts steht zu jedem Thema die Belegnummer.', 'The record number for each topic is on the right.'),
        why: t('Ein Prüfer kann jede Aussage selbst nachvollziehen.', 'An examiner can follow every statement.'),
        how: t('Klicken Sie auf Thema 1.', 'Click topic 1.'),
      },
      {
        route: 'review', target: 'source', click: 'source-close', src: evidenceSource(EVIDENCE[1]),
        title: t('Ergebnis, Datum, Name', 'Result, date, name'),
        what: t('Der Beleg zeigt, was geprüft wurde, wann und von wem.', 'The record shows what was checked, when and by whom.'),
        why: t('Genau das wird in einer Prüfung verlangt, oft Jahre später.', 'This is what an exam asks for, often years later.'),
        how: close,
      },
      {
        route: 'review', target: 'review-sign', click: 'review-sign',
        title: t('Jetzt ist die Unterschrift frei', 'Now you can sign'),
        what: t('Der Knopf war gesperrt, solange ein Befund offen war.', 'The button was locked while a finding was open.'),
        why: t('So wird kein unvollständiger Bericht unterschrieben.', 'So nobody signs an incomplete report.'),
        how: t('Unterschreiben Sie den Bericht.', 'Sign the report.'),
      },
      {
        route: 'review', target: 'review-signed',
        title: t('Fertig für die nächste Prüfung', 'Ready for the next exam'),
        what: t('Name und Zeit stehen fest. Bericht und Belege liegen am selben Ort.', 'Name and time are recorded. Report and records are in one place.'),
        why: t('Übersprungene oder verspätete Reviews gehören zu den Mängeln, die die SEC nennt.', 'Skipped or late reviews are among the weaknesses the SEC names.'),
        how: t('Klicken Sie auf «Abschliessen».', 'Click “Finish”.'),
      },
    ],
  },
  {
    id: 'rule', minutes: 1, start: initial,
    name: t('Neue SEC-Meldung', 'New SEC alert'),
    promise: t('Von der Meldung zur Änderung im eigenen Ablauf.', 'From the alert to a change in your own process.'),
    end: t('Neue Vorgaben landen dort, wo gearbeitet wird, aber erst nach einer Freigabe.', 'New expectations reach the daily work, but only after approval.'),
    steps: [
      {
        route: 'updates', target: 'alert', click: 'alert-manual',
        title: t('Die SEC meldet sich', 'The SEC publishes an alert'),
        what: t('Der Agent fasst eine amtliche Meldung zusammen und zeigt, was sie für die Firma bedeutet.', 'The agent sums up an official alert and shows what it means for the firm.'),
        why: t('Wer Meldungen verpasst, arbeitet nach altem Stand.', 'Whoever misses alerts works with outdated expectations.'),
        how: t('Klicken Sie auf die betroffene Stelle im Handbuch.', 'Click the affected passage in the manual.'),
      },
      {
        route: 'updates', target: 'source', click: 'source-close', src: { doc: ALERT.manual, line: 1, kind: 'manual' },
        title: t('Hier ist die Lücke', 'Here is the gap'),
        what: t('Ziffer 13 prüft nur das laufende Jahr. Korrekturen aus dem Vorjahr fehlen.', 'Clause 13 tests the current year only. Fixes from last year are missing.'),
        why: t('Sie sehen die genaue Stelle, statt das ganze Handbuch zu lesen.', 'You see the exact passage instead of reading the whole manual.'),
        how: close,
      },
      {
        route: 'updates', target: 'alert-footer', click: 'alert-approve',
        title: t('Nichts ändert sich von allein', 'Nothing changes on its own'),
        what: t('Der Agent schlägt einen neuen Prüfpunkt vor.', 'The agent proposes a new check.'),
        why: t('Eine Person entscheidet, ob die Änderung zur Firma passt.', 'A person decides whether the change fits the firm.'),
        how: t('Geben Sie die Änderung frei.', 'Approve the change.'),
      },
      {
        route: 'updates', target: 'alert-done', click: 'alert-to-review',
        title: t('Freigegeben und festgehalten', 'Approved and recorded'),
        what: t('Name und Zeit der Freigabe sind gespeichert.', 'Name and time of the approval are stored.'),
        why: t('Später ist klar, wer die Änderung wann beschlossen hat.', 'Later it is clear who decided on the change and when.'),
        how: t('Sehen Sie sich die Wirkung im Jahresreview an.', 'See the effect in the annual review.'),
      },
      {
        route: 'review', target: 'review-new',
        title: t('Der neue Prüfpunkt ist da', 'The new check is in place'),
        what: t('Der Jahresreview enthält die Frage nach den Korrekturen des Vorjahres.', "The annual review now asks about last year's fixes."),
        why: t('Die Meldung verändert die Arbeit, statt in einem Postfach zu liegen.', 'The alert changes the work instead of sitting in a mailbox.'),
        how: t('Klicken Sie auf «Abschliessen».', 'Click “Finish”.'),
      },
    ],
  },
];
