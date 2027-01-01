// HOUR OF THE BEAST: die Figuren für das gemeinsame Dialogfenster (arcade/shared/dialog.js) und die Farben ihrer Namen mitten im Text. Die Texte selbst stehen in
// daten/texte.json. Klaus, Ingo und Asriel gibt es als Karten, ihr Porträt ist das Kartenbild; die übrigen Porträts backt tools/bilder.py im selben Stil.
// STIMMEN (Spielgestalter 1.1.2027):
// Klaus: in Wirklichkeit ein absoluter Volltrottel, der KEINE AHNUNG hat, was er tut. Er glaubt, sie beten einen klassischen Dämon mit Hörnern, Hufen und Dreizack
//   an, keinen BAUM. Redet ölig-sanft („Mmmmmm~“) und mit größter Überzeugung Unsinn. Alle halten ihn für unfassbar großartig und deuten jeden Quatsch als Tiefsinn.
//   Ausnahmen: Asriel (hält ihn für einen Ketzer), Rhia (hält ihn für GEFÄHRLICH) und Rachel (hasst ihn abgrundtief und hält ihn für ein böses Genie).
//   Dass er die falsche Gestalt anbetet, ist ein TWIST: Er fällt erst in Kris' Auflösung (t0704). Davor nur Andeutungen, die man erst hinterher versteht (sechs statt
//   fünf Spitzen, „his footsteps“), nie Hörner, Hufe oder Dreizack.
// Kris: schlussfolgert und argumentiert sehr klug, bemerkt alles zuerst, und trotzdem halten ihn alle für dumm und hören nicht zu. Blinder Fleck: sein Bruder Klaus.
// Rachel: sehr flirty, versteckt sich hinter der Verzweiflung, ihren „Liebsten“ verloren zu haben; nach der Enthüllung voller Hass.
// Rhia: kalt und berechnend. Kurze, genaue Sätze, keine Ausrufezeichen; was sie sagt, stimmt oft wörtlich („I have always served my god faithfully“).
// Asriel: Fanatiker, brüllt (GROSS), schwärmt von Rinde, Dornen und heiligem Harz. Stephen: brutaler Schläger und Sadist, freut sich auf jede Gewalt, glaubt an nichts.
// Ingo: gieriger Feigling, rechnet alles in Geld um, schmeichelt („my leader“), schiebt andere vor. Erwin: sachlich, der eingeschleuste Detektiv.
// Der Kreis von The Root hat FÜNF Spitzen, Klaus beschreibt (und Rhia malt am Ende) den gehörnten Baaliel mit SECHS. The Root ist immer „it“ und wird wie ein Name gefärbt.
const karte = (n) => `/data/card-art/native/${n}.png`, eigen = (n) => `/arcade/hour-of-the-beast/sprites/portraet_${n}.png`;
export const FIGUREN = {
  kris: { name: 'Kris', bild: eigen('kris'), farbe: '#f4ae64', seite: 'l', stimme: 1.7 },
  klaus: { name: 'Klaus', bild: karte('Klaus_the_Cult_Leader'), farbe: '#66b6ff', seite: 'r', stimme: 1.15, tempo: 30 },
  asriel: { name: 'Asriel', bild: karte('Asriel_the_Sapling_Sacrificer'), farbe: '#e73b41', seite: 'r', stimme: 1.45, tempo: 44 },
  stephen: { name: 'Stephen', bild: eigen('stephen'), farbe: '#5bbd7e', seite: 'r', stimme: .95 },
  ingo: { name: 'Ingo', bild: karte('Ingo_Investor_of_Evil'), farbe: '#d2d2db', seite: 'r', stimme: 1.3 },
  rhia: { name: 'Rhia', bild: eigen('rhia'), farbe: '#d6b3f9', seite: 'r', stimme: 1.9 },
  rachel: { name: 'Rachel', bild: eigen('rachel'), farbe: '#c98aff', seite: 'r', stimme: 2.15, tempo: 44 },
  erwin: { name: 'Erwin', bild: eigen('erwin'), farbe: '#fff196', seite: 'r', stimme: 1.2 },
  erzaehler: { name: '', farbe: '#8b0d0d', textfarbe: '#e2d8cb', stimme: 1.05, tempo: 34 },
};
export const WORTE = Object.fromEntries([...Object.values(FIGUREN).filter(f => f.name).map(f => [f.name, f.farbe]), ['The Root', '#9aa3b6'], ['Baaliel', '#ff8b1a'], ['Uwe', '#c98aff']]);
export const BETONT = '#f9b3b3';
/** Zeile für das Dialogfenster aus einem Eintrag von daten/texte.json. Auslassungspunkte hängen am Wort davor, damit sie nie allein umbrechen. */
export const zeile = (t) => ({ wer: t.wer || 'erzaehler', text: t.text.replace(/ \.\.\./g, '\u00a0...'), ...(t.wut && { wut: true }), ...(t.auto && { auto: 1.1 }), ...(/^[.!?]+$/.test(t.text) && { langsam: true }) });
/** Alle Zeilen einer Textbox: die aus dem Original und, was danach ergänzt wurde (`mehr`). */
export const zeilen = (t) => [t, ...(t.mehr || [])].map(zeile);
