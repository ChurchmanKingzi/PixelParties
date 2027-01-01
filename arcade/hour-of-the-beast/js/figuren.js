// HOUR OF THE BEAST: die Figuren für das gemeinsame Dialogfenster (arcade/shared/dialog.js) und die Farben ihrer Namen mitten im Text. Die Texte selbst stehen in
// daten/texte.json. Porträts: die Gesichter der Spielfiguren in vierfacher Größe, je Figur fünf Ausdrücke nebeneinander (MIMIK; gezeichnet in tools/gesichter.py).
// Welchen eine Zeile zeigt, steht bei ihr in daten/texte.json (`mimik`, ohne Eintrag neutral).
// STIMMEN (Spielgestalter 1. und 2.1.2027):
// Klaus: öliger, sanfter, KLUGER Anführer („Mmmmmm ...“), den alle für großartig halten. Er weiß, dass jemand an seiner Tür lauscht, und zeigt Kris ABSICHTLICH den falschen
//   Ritualkreis, um zu sehen, wer darauf anspringt. Das ist der TWIST von Kris' Auflösung (t0750), vorher verrät es keine Zeile. Ausnahmen von der Verehrung: Asriel (hält ihn
//   für einen Ketzer), Rhia (hält ihn für GEFÄHRLICH) und Rachel (hasst ihn abgrundtief, hält ihn für ein böses Genie).
// Kris: am Anfang eher NAIV, gutmütig, will ernst genommen werden; im Lauf des Abends wird er klüger. Wie klug, entscheidet der Spieler (Gesprächsoptionen, tools/gespraech.py):
//   der naive Satz des Originals und eine schlauere Beobachtung stehen nebeneinander. Blinder Fleck: sein Bruder.
// Rachel: sehr flirty, versteckt sich hinter der Verzweiflung, ihren „Liebsten“ verloren zu haben; nach der Enthüllung voller Hass.
// Rhia: kalt und berechnend. Kurze, genaue Sätze, keine Ausrufezeichen; was sie sagt, stimmt oft wörtlich („I have always served my god faithfully“).
// Asriel: Fanatiker, brüllt (GROSS), schwärmt von Rinde, Dornen und heiligem Harz. Stephen: brutaler Schläger und Sadist, freut sich auf jede Gewalt, glaubt an nichts.
// Ingo: gieriger Feigling, rechnet alles in Geld um, schmeichelt („my leader“), schiebt andere vor. Erwin: sachlich, der eingeschleuste Detektiv.
// Der Kreis von The Root hat FÜNF Spitzen, Klaus zeigt Kris den von Baaliel mit SECHS, Rhia malt ihn am Ende. The Root ist immer „it“ und wird wie ein Name gefärbt.
const eigen = (n) => `/arcade/hour-of-the-beast/sprites/portraet_${n}.png`;
const MIMIK = ['neutral', 'wuetend', 'traurig', 'genervt', 'froh'];
export const FIGUREN = {
  kris: { name: 'Kris', bild: eigen('kris'), farbe: '#f4ae64', seite: 'l', stimme: 1.7 },
  kris_denkt: { name: 'Kris (thinking)', bild: eigen('kris'), farbe: '#808898', textfarbe: '#9aa3b6', seite: 'l', stimme: 1.4, tempo: 30 },      // Gedanken: nur der Spieler hört sie; Text in Klammern
  klaus: { name: 'Klaus', bild: eigen('klaus'), farbe: '#66b6ff', seite: 'r', stimme: 1.15, tempo: 30 },
  asriel: { name: 'Asriel', bild: eigen('asriel'), farbe: '#e73b41', seite: 'r', stimme: 1.45, tempo: 44 },
  stephen: { name: 'Stephen', bild: eigen('stephen'), farbe: '#5bbd7e', seite: 'r', stimme: .95 },
  ingo: { name: 'Ingo', bild: eigen('ingo'), farbe: '#d2d2db', seite: 'r', stimme: 1.3 },
  rhia: { name: 'Rhia', bild: eigen('rhia'), farbe: '#903ae6', seite: 'r', stimme: 1.9 },
  rachel: { name: 'Rachel', bild: eigen('rachel'), farbe: '#fb1ea9', seite: 'r', stimme: 2.15, tempo: 44 },
  erwin: { name: 'Erwin', bild: eigen('erwin'), farbe: '#fff196', seite: 'r', stimme: 1.2 },
  erzaehler: { name: '', farbe: '#8b0d0d', textfarbe: '#e2d8cb', stimme: 1.05, tempo: 34 },
};
for (const f of Object.values(FIGUREN)) if (f.bild) f.mimik = MIMIK;
export const WORTE = Object.fromEntries([...Object.values(FIGUREN).filter(f => /^\w+$/.test(f.name)).map(f => [f.name, f.farbe]), ['The Root', '#9aa3b6'], ['Baaliel', '#ff8b1a'], ['Uwe', '#fb1ea9']]);
export const BETONT = '#f9b3b3';
/** Zeile für das Dialogfenster aus einem Eintrag von daten/texte.json. Auslassungspunkte hängen am Wort davor, damit sie nie allein umbrechen. */
export const zeile = (t) => ({ wer: t.wer || 'erzaehler', text: t.text.replace(/ \.\.\./g, '\u00a0...'), ...(t.mimik && { mimik: t.mimik }), ...(t.wut && { wut: true }), ...(t.auto && { auto: 1.1 }), ...(/^[.!?]+$/.test(t.text) && { langsam: true }) });
/** Alle Zeilen einer Textbox: die aus dem Original und, was danach ergänzt wurde (`mehr`). */
export const zeilen = (t) => [t, ...(t.mehr || [])].map(zeile);
