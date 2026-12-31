// MOE WARS: Figuren und Dialoge, eine Szene = eine Liste von Zeilen. Szenen-Schlüssel: siehe ablauf.js; der Vorspann steht in vorspann.js. Sprache:
// Englisch (wie das Spiel). ♥ wird als kleines rosa Herz gezeichnet.
// STAND: Stufe 1 ist nach den Vorgaben des Spielgestalters geschrieben (31.12.2026). Alles ab Stufe 2 ist noch PLATZHALTER, bis er die Vorgaben liefert.
// STIMMEN: Molinda: maßlos arrogant, dabei übertrieben gekünstelt süß; Kosenamen für alle (sweetie-pie, pumpkin, snookums …), spricht von sich als der
// Schönsten, verpackt jede Gemeinheit in Zuckerguss, oft ein ♥ am Satzende. Melissa: Emporkömmling, neu im Himmel, patzig und gehässig, kein bisschen süß.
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
  vor_melissa: [
    z('melissa', 'Ugh. Who let the pigeon in? This is MY sky now. Buzz off!'),
    z('molinda', 'Oh, sweetie-pie! ♥ You must be new! That is the cutest little misunderstanding I have heard in centuries! ♥'),
    z('melissa', 'New? I have been here for a week, and I already have Fans. LOADS of Fans! By tonight, nobody will even remember your name.'),
    z('molinda', 'Awww! It can count! ♥ Then let little old me teach you the one and only rule of the Cute Heaven, honeybun:'),
    z('molinda', 'There is exactly ONE Cutest Being in the Sky. And she is about to make you cry, snookums! ♥'),
    z('melissa', 'Sweet is boring. MEAN is the new cute! Get her!')],
  nach_melissa: [
    z('melissa', 'No! No, no, NO! My Fans! Where are you all going?! And why ... why are my wings SMOKING?!'),
    z('molinda', 'Because the Cute Heaven only holds up the cute, pumpkin! ♥ Ta-ta! Do send a postcard from the ground! ♥')],
  sturz_melissa: [
    z('molinda', 'Oopsie-daisy! ♥ And she was almost a solid six out of ten!'),
    z('molinda', 'Now then, my precious Fans: who is the cutest of them ALL? ♥ ... Correct! ♥♥')],
  vor_monami: [z('monami', 'Oh! A visitor! Birds, look, a visitor! ... Wait. Were we fighting?')],
  nach_monami: [z('monami', 'That was fun! Where are we going next?'), z('molinda', 'We? Oh, how precious! ♥ Fine, you may carry my train, buttercup.')],
  vor_mini: [z('mini', 'You brought ONE friend. I brought ALL the cats.')],
  nach_mini: [z('mini', 'No fair! The gold ones were expensive!')],
  vor_magenta: [z('magenta', 'I have calculated your odds of dodging this. Would you like to hear them?'), z('molinda', 'Numbers? Ew, sweetie! Numbers give me wrinkles! ♥')],
  nach_magenta: [z('magenta', 'Statistically... this should not... have happened... I must inform the princess!')],
  monia_kommt: [z('monia', 'Hold it right there! The rescue has arrived!'), z('mini', 'I did not call for a rescue.'), z('monia', 'That is what makes it COOL. Now, you: how about a little trip?')],
  monia_fort: [z('monia', 'That should be far enough. Stay cool!')],
  weit_weg: [z('molinda', 'My HAIR! That brute touched my HAIR! ... And where in all my heaven am I?'), z('monami', 'Found you! Look, somebody lost a book. It says "Property of Magenta".')],
  vor_monia: [z('monia', 'You just keep following that trail, huh? End of the line!')],
  nach_monia: [z('monia', 'Heh. A cool rescuer always knows when to make her exit. Watch this.'), z('molinda', 'Oh, honey, no. You cannot even actually fly! ♥')],
  vor_megu: [z('megu', 'Welcome to my show! The nerd needs time to reach Mary, so tonight there will be an INTERMEZZO!'), z('megu', 'One rule: stay in the spotlight, darling.')],
  finale_megu: [z('megu', 'You are still here? Then it is time for my encore!')],
  nach_megu: [z('megu', 'What a performance... but the nerd is with the princess by now.')],
  himmel_pink: [z('monami', 'Um, Molinda? Was the sky always pink?')],
  vor_mary: [z('mary', 'You came all this way to my sky. How sweet. Now kneel.')],
  hilfe_mary: [z('mini', 'Hands off our princess!'), z('magenta', 'Recalculating. Three against two.')],
  hilfe_megu: [z('megu', 'Did somebody say ENCORE?')],
  nach_mary: [z('mary', 'So this is what it feels like... to be out-cuted.'), z('molinda', 'Welcome to second place, princess! ♥ It is ever so cozy down there! ♥')],
};
