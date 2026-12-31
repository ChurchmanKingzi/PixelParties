// MOE WARS: Figuren und Dialoge. PLATZHALTER: Die endgültigen Dialoge und Zwischenszenen schreibt der Spielgestalter in einem späteren Schritt; hier
// stehen nur kurze Zeilen, damit jede Szene ihren Platz im Ablauf hat. Szenen-Schlüssel: siehe ablauf.js. Sprache: Englisch (wie das Spiel).
const karte = (n) => `/data/card-art/native/${n}.png`;
export const FIGUREN = {
  molinda: { name: 'Molinda', bild: karte('Cute_Angel_Molinda'), farbe: '#fe6794', seite: 'l', stimme: 2.1 },
  melissa: { name: 'Melissa', bild: karte('Cute_Meanie_Melissa'), farbe: '#f03232', seite: 'r', stimme: 1.5 },
  monami: { name: 'Monami', bild: karte('Cute_Ditz_Monami'), farbe: '#ffdd00', seite: 'r', stimme: 1.9 },
  mini: { name: 'Mini', bild: karte('Cute_Annoyance_Mini'), farbe: '#e5edfa', seite: 'r', stimme: 2.4 },
  magenta: { name: 'Magenta', bild: karte('Cute_Nerd_Magenta'), farbe: '#b278ed', seite: 'r', stimme: 1.4 },
  monia: { name: 'Monia', bild: karte('Cool_Rescuer_Monia'), mitte: [48, 46], farbe: '#4580f6', seite: 'r', stimme: 1.2 },
  megu: { name: 'Megu', bild: karte('Cute_Starlet_Megu'), farbe: '#20ac37', seite: 'r', stimme: 2.2 },
  mary: { name: 'Mary', bild: karte('Cute_Princess_Mary'), farbe: '#ff8b1a', seite: 'r', stimme: 1.7 },
};
const z = (wer, text) => ({ wer, text });
export const SZENEN = {
  vor_melissa: [z('melissa', 'This part of the sky is taken. Turn around.'), z('molinda', 'It is a very big sky, Melissa.')],
  nach_melissa: [z('melissa', 'Fine. You win. I still do not like you.')],
  vor_monami: [z('monami', 'Oh! A visitor! Birds, look, a visitor! ... Wait. Were we fighting?')],
  nach_monami: [z('monami', 'That was fun! Where are we going next?'), z('molinda', '... We?')],
  vor_mini: [z('mini', 'You brought ONE friend. I brought ALL the cats.')],
  nach_mini: [z('mini', 'No fair! The gold ones were expensive!')],
  vor_magenta: [z('magenta', 'I have calculated your odds of dodging this. Would you like to hear them?'), z('molinda', 'No, thank you.')],
  nach_magenta: [z('magenta', 'Statistically... this should not... have happened... I must inform the princess!')],
  monia_kommt: [z('monia', 'Hold it right there! The rescue has arrived!'), z('mini', 'I did not call for a rescue.'), z('monia', 'That is what makes it COOL. Now, you: how about a little trip?')],
  monia_fort: [z('monia', 'That should be far enough. Stay cool!')],
  weit_weg: [z('molinda', 'Where... am I? This is not our part of the sky.'), z('monami', 'Found you! Look, somebody lost a book. It says "Property of Magenta".')],
  vor_monia: [z('monia', 'You just keep following that trail, huh? End of the line!')],
  nach_monia: [z('monia', 'Heh. A cool rescuer always knows when to make her exit. Watch this.'), z('molinda', 'Monia, wait, you cannot actually fly!')],
  vor_megu: [z('megu', 'Welcome to my show! The nerd needs time to reach Mary, so tonight there will be an INTERMEZZO!'), z('megu', 'One rule: stay in the spotlight, darling.')],
  finale_megu: [z('megu', 'You are still here? Then it is time for my encore!')],
  nach_megu: [z('megu', 'What a performance... but the nerd is with the princess by now.')],
  himmel_pink: [z('monami', 'Um, Molinda? Was the sky always pink?')],
  vor_mary: [z('mary', 'You came all this way to my sky. How sweet. Now kneel.')],
  hilfe_mary: [z('mini', 'Hands off our princess!'), z('magenta', 'Recalculating. Three against two.')],
  hilfe_megu: [z('megu', 'Did somebody say ENCORE?')],
  nach_mary: [z('mary', 'So this is what it feels like... to be out-cuted.'), z('molinda', 'There is room for everyone up here.')],
};
