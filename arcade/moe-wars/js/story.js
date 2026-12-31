// MOE WARS: Figuren und Dialoge, eine Szene = eine Liste von Zeilen. Szenen-Schlüssel: siehe ablauf.js; der Vorspann steht in vorspann.js. Sprache:
// Englisch (wie das Spiel). ♥ wird als kleines rosa Herz gezeichnet.
// `wut: true` an einer Zeile: Die Figur ist außer sich, Fenster und Bild beben. SPRUECHE fallen mitten im Kampf in einem kleinen Fenster (level.js, `sagt`).
// STAND: Stufe 1 und 2 sind nach den Vorgaben des Spielgestalters geschrieben (31.12.2026). Alles ab Stufe 3 ist noch PLATZHALTER.
// STIMMEN: Molinda: maßlos arrogant, dabei übertrieben gekünstelt süß; Kosenamen für alle (sweetie-pie, pumpkin, snookums …), spricht von sich als der
// Schönsten, verpackt jede Gemeinheit in Zuckerguss, oft ein ♥ am Satzende. Melissa: Emporkömmling, neu im Himmel, patzig und gehässig, kein bisschen süß.
// Monami: Molindas „Assistentin“, nicht die Hellste, grenzenlos naiv und begeistert, hat sich ihr ganz selbstverständlich untergeordnet („Miss Molinda“),
// nimmt alles wörtlich, merkt nie, wenn sie jemanden kränkt, und verplappert sich. Molinda behandelt sie gnädig von oben herab.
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
const z = (wer, text, wut) => ({ wer, text, ...(wut && { wut }) });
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
  // Stufe 2: Molinda kommt heim und wird von ihren eigenen Fans beschossen; sie hält es für einen Putsch ihrer Assistentin.
  heimkehr: [
    z('molinda', 'Home sweet home! ♥ Oh, how my precious little sky must have wept without me!'),
    z('molinda', 'And look, a welcoming committee! ♥ Come here, my darlings! You may adore me now!')],
  verrat: [
    z('molinda', 'EXCUSE me?! My own Fans? Shooting at MOI?!')],
  putsch: [
    z('molinda', 'I run ONE teensy-weensy little errand, and ... wait. Whom did I leave in charge?'),
    z('molinda', '... MONAMI!!', true),
    z('molinda', 'That feather-brained little traitor is staging a COUP! In MY heaven! Oh, buttercup, you are going to be SO sorry! ♥')],
  vor_monami: [
    z('monami', 'Miss Molinda! You are BACK! Yaaay! Birds, look! She is back, she is back, she is BACK!'),
    z('molinda', 'Oh, save the act, you treacherous little pigeon! ♥ How DARE you steal my Fans?!'),
    z('monami', 'Steal? No, no! I was holding the fort, just like you said! We do not have a fort, though. So I held a cloud.'),
    z('molinda', 'I told you not to do anything STUPID, and you stage a COUP?!'),
    z('monami', 'A soup? I did not make any soup! But, Miss Molinda, there is this new ...'),
    z('molinda', 'SILENCE! You shall be punished, sweetie-pie. Thoroughly. And adorably. ♥'),
    z('monami', 'Ooh, a game! Okay! Birds, we are playing with Miss Molinda!')],
  nach_monami: [
    z('monami', 'Hihi! You win! You always win! ... Can I tell you about the princess now?'),
    z('molinda', '... What princess?'),
    z('monami', 'The new one! Cute Princess Mary! She is SO pretty! Way, WAY cuter than that Melissa! She has a crown and everything!'),
    z('monami', 'And she got all of your old rivals together! "To topple the tyrant and free the heavens!" ... I think that is how it went.'),
    z('monami', 'I asked who the tyrant is, but everybody just laughed. Do you know her, Miss Molinda?'),
    z('monami', 'Then almost all of your Fans went with her. And mine, too! I only have my birds left. That is why everybody is shooting at you!'),
    z('molinda', 'A princess. In MY sky. With MY Fans.'),
    z('molinda', 'That FAKE, frilly, bargain-bin PRINCESS!! I will rip her out ROOT AND BRANCH! There will not be a single speck of GLITTER left of her!!', true),
    z('molinda', '... Ahem. ♥'),
    z('monami', 'And what should I do now, Miss Molinda?'),
    z('molinda', 'You? You are coming with me, obviously. And for once in your fluffy little life, make yourself USEFUL! ♥'),
    z('monami', 'Yaaay! Useful! I have never been that before!')],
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
/** Zwischenrufe während der Etappen, ohne das Spiel anzuhalten. */
export const SPRUECHE = {
  autogramme: z('molinda', 'Traitors! Every single one of you! I gave you AUTOGRAPHS!'),
  visitenkarte: z('molinda', 'Cute Birds? Ha! Her calling card! I KNEW it! ♥'),
  vogelflut: z('molinda', 'Really, Monami? ONLY birds? How very you, sweetie! ♥'),
};
