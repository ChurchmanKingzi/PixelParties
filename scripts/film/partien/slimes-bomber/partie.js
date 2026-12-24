'use strict';
// Die Partie des zweiten Werbefilms: Slimes (Spieler 0, im Film oben: Alice/Stellan/Barker) gegen die Suicide Bombers (Spieler 1, unten: Ida/Bartas/Semi). Beide Seiten spielen regelgerecht nach diesem Ablauf; Zahlen rechnet die Engine.
// Bogen: Performance trifft den eigenen Kater → drei Slimes, vom Rancher verdoppelt → Icebolt friert Alice ein → neun Slimes → Flame Avalanche fegt das Feld leer, Stellan legt nach → Bartas fällt, das Elixier holt ihn
// zurück → er nimmt Barker mit und stürzt sich brennend auf Alice → Stellan wirft sich davor (Martyry), sein letzter Slime zieht Rain of Arrows → Alice allein: 6 Slimes × 50 = genau Idas 300, dann der Pfeilregen.
const AL = 0, ST = 1, BA = 2, ID = 0, BB = 1, SE = 2;   // Heldenplätze
const ja = { confirmed: true };
const hol = (cardName, source) => ({ cardName, source }), platz = (heroIdx, slotIdx) => ({ heroIdx, slotIdx });
const wurf = (...namen) => (gs, d) => ({ selectedCards: namen, selectedIndices: namen.map(n => d.cards.findIndex(c => c.name === n && c.source === 'hand')), selectedSources: namen.map(() => 'hand') });   // Stellan: mehrere Slimes aus der Hand
const ausDeck = name => (gs, d) => ({ selectedCards: [name], selectedIndices: [d.cards.findIndex(c => c.name === name && c.source === 'deck')], selectedSources: ['deck'] });   // … oder einer aus dem Deck
module.exports = {
  spieler: 'Kingzi', beginnt: 0, blick: 1 /* im Film sitzen die Bombers unten, die Slimes oben */, gegnerDeck: 'sample-Suicide Bombers',
  deck: {
    helden: [{ hero: 'Alice, the Puppeteer Girl', ability1: 'Destruction Magic', ability2: 'Summoning Magic' }, { hero: 'Stellan, the Calm Cat', ability1: 'Leadership', ability2: 'Support Magic' }, { hero: 'Barker, the Monster Tamer', ability1: 'Summoning Magic', ability2: 'Training' }],
    main: { 'Alchemy': 4, 'Cloudy Slime': 4, 'Cute Camera': 2, 'Cute Cheese': 4, 'Cuteness Sensor': 2, 'Fiery Slime': 4, 'Icy Slime': 3, 'Magnetic Glove': 4, 'Martyry': 4, 'Performance': 4, 'Rain of Arrows': 4, 'Shadowy Slime': 4, 'Shiny Slime': 4, 'Slime Rancher': 2, 'Sparky Slime': 3, 'Splashy Slime': 4, 'Wheels': 4 },
    pot: { 'Elixir of Quickness': 2, 'Magic Lamp': 2, 'Magnetic Potion': 2, 'Resuscitation Potion': 1 },
  },
  // Reihenfolge, in der gezogen/aufgedeckt wird (Starthand zuerst)
  zieht: [
    { main: ['Cloudy Slime', 'Shiny Slime', 'Performance', 'Fiery Slime', 'Splashy Slime', /* Z1 */ 'Sparky Slime', /* Shiny, zweimal 2 */ 'Shiny Slime', 'Cloudy Slime', 'Alchemy', 'Splashy Slime', /* Z3 */ 'Cute Cheese', /* Shiny, zweimal 2 */ 'Shadowy Slime', 'Cloudy Slime', 'Shiny Slime', 'Wheels', /* Z5 */ 'Alchemy', /* Zug 6: Shiny */ 'Martyry', /* Z7 */ 'Slime Rancher', /* der letzte Slime, zweimal 4 */ 'Icy Slime', 'Performance', 'Cute Cheese', 'Rain of Arrows', 'Splashy Slime', 'Alchemy', 'Sparky Slime', 'Icy Slime', /* Z9 */ 'Performance'], pot: [] },
    { main: ['Destruction Magic', 'Alchemy', 'Phoenix Tackle', 'Icebolt', 'Flame Avalanche', /* Z2 */ 'Victory Phoenix Cannon', /* Z4 */ 'Destruction Magic', /* Z6 */ 'Phoenix Tackle', /* Z8 */ 'Destruction Magic'], pot: ['Elixir of Immortality'] },
  ],
  zuege: {
    async 1(z) { await z.PH(3); await z.S('Cloudy Slime', AL, 0, [ja, hol('Shiny Slime', 'hand'), platz(AL, 1), ja, ja]); await z.PH(4); await z.A('Alchemy', BA, 2); },
    async 2(z) { await z.A('Destruction Magic', BB, 0); await z.A('Alchemy', SE, 0); await z.FA(SE, 0, 'Alchemy', [ja]); await z.PO('Elixir of Immortality'); await z.PH(3); await z.SP('Phoenix Tackle', ID, [['hero-0-2']]); },
    async 3(z) { await z.H(AL, 'Alice', [['hero-1-2']]); await z.A('Performance', ST, 0, [wurf('Shiny Slime', 'Fiery Slime', 'Splashy Slime'), ja, ja, ['hero-1-1'], ['hero-1-2']]); await z.PH(3); await z.S('Sparky Slime', AL, 2, [['hero-1-1'], ['hero-1-2']]); },
    async 4(z) { await z.A('Destruction Magic', BB, 0); await z.PH(3); await z.SP('Icebolt', ID, [['hero-0-0']]); },
    async 5(z) { await z.PH(3); await z.S('Cloudy Slime', BA, 0, [ja, hol('Splashy Slime', 'hand'), platz(BA, 2)]); },
    async 6(z) { await z.PH(3); await z.SP('Flame Avalanche', BB, [wurf('Shiny Slime', 'Cloudy Slime'), ja, ja, hol('Shadowy Slime', 'hand'), platz(AL, 0), ja, hol('Fiery Slime', 'discard'), platz(AL, 1), ['hero-1-0']]); },
    async 7(z) { await z.H(AL, 'Alice', [['hero-1-1']]); await z.PH(3); await z.S('Slime Rancher', AL, 2); },
    async 8(z) { await z.PH(3); await z.SP('Victory Phoenix Cannon', BB, [['hero-0-2'], { confirmed: false }, ja, hol('Phoenix Tackle', 'hand'), ['hero-0-0'], ja, ausDeck('Shiny Slime'), ja, ja]); },
    async 9(z) { await z.H(AL, 'Alice', [['hero-1-0']]); await z.PH(3); await z.SP('Rain of Arrows', AL); },
  },
  // Fragen, die die Engine außerhalb der Schritte oder nebenbei stellt (Zugbeginn, Reaktionen). undefined = die Antwort steht im Schritt. `beat` eröffnet einen eigenen Filmschritt.
  frage: (gs, pi, d) => {
    if (d?.title === 'Barker, the Monster Tamer') return d.type === 'confirm' ? { beat: 't1.held.Barker', antwort: ja } : { antwort: d.type === 'cardGallery' ? hol('Slime Rancher', 'deck') : platz(BA, 1) };
    if (d?.type === 'confirm' && /'s level by 1/.test(d.message || '')) return { antwort: ja };
  },
  // Für die Einblendungen
  karten: ['Alice, the Puppeteer Girl', 'Stellan, the Calm Cat', 'Barker, the Monster Tamer', 'Ida, the Adept of Destruction', 'Bomb Berserker Bartas', 'Treasure Huntress Semi', 'Slime Rancher', 'Cloudy Slime', 'Shiny Slime', 'Fiery Slime', 'Splashy Slime', 'Sparky Slime', 'Shadowy Slime', 'Performance', 'Martyry', 'Rain of Arrows', 'Alchemy', 'Elixir of Immortality', 'Phoenix Tackle', 'Icebolt', 'Flame Avalanche', 'Victory Phoenix Cannon'],
  figuren: ['alice-the-puppeteer-girl', 'stellan-the-calm-cat', 'barker-the-monster-tamer', 'ida-the-adept-of-destruction', 'bomb-berserker-bartas', 'treasure-huntress-semi', 'slime-rancher', 'cloudy-slime', 'shiny-slime', 'fiery-slime', 'splashy-slime', 'sparky-slime', 'shadowy-slime', 'icy-slime', 'slimy-slime', 'hardy-slime', 'mr-jiggles'],
};
