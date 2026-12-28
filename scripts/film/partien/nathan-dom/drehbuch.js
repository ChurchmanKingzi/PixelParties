'use strict';
// Folge 2 der Videoserie „Pixel Academy“ („This Year's First-Years“, 28.12.2026). Das Turnier ist angekündigt, die Regeln fehlen: Die Erstis streiten auf den Duel Terraces über das Format (Turnierbaum, Swiss, „etwas Großes“, Survival), und Dom, der Vize-Kapitän des Battle Teams, hört
// die ganze Zeit zu. Er sitzt in jedem Bild der Terrassen mit dem Rücken zu uns hinten am Tisch. Hauptfigur ist Nathan: laut, von sich überzeugt, setzt immer auf sich selbst. Dom baut nichts auf, nimmt ihm seine War Counselors ab und besiegt ihn mit ihnen.
// Danach ist Nathan FAST wie immer (kein Trübsal!), nur wettet er zum ersten Mal nicht auf sich. Kein Hinweis auf die späteren echten Regeln (Spielgestalter 27.12.2026). Bausteine der Serie: buehne/serie.js. Die Bilder stehen still, Figuren sind ganz zu sehen.
SEITEN.ramp = ['gold', 'stone']; SEITEN.text = ['gold', 'stone']; SERIE_RAMP.dom = () => RAMP.water;
kulissenLaden(['broadcast_studio', 'quad', 'rare_hall_green', 'classroom', 'council_room', 'orchard', 'duel_terraces', 'duel_terraces_dusk', 'spectral_lobby_night']);
window.SCHAU = [];
const N2 = (t, o) => red('nathan', t, '', o), D2 = (t, o) => red('dom', t, '', o);
// Vorstellungskarten: [Figur, mittlerer Hero oder null, Farbe, Zeile über sie, Deck, Satz oder Sätze]
const KARTEN = {
  magnus: ['ghuanjun-the-undead-martial-artist', 'fire', 'SHOWS HIS WORK', 'WHATEVER WON THIS WEEK', ['*Single elimination.* Obviously.', 'One bracket, one loss, one winner. *Me.*']],
  gideon: ['mao-the-vengeful-guardian', 'chaos', 'KEEPS A FILE ON YOU', 'GUARDIANS OF THE CAVE', ['A bracket is so *civilized.*', 'One knows in advance whom one will meet. One can ... *prepare.*']],
  livvie: ['mary-crestmas', 'wind', 'COUNTS EVERYTHING', 'CRYSTAL GIFTS', ["Thirty-eight of us. Five of them. That's *forty-three.*", "A bracket wants *sixty-four.* That's twenty-one people winning by not turning up."]],
  freya: ['klaus-the-cult-leader', 'water', 'UNDEFEATED AT SNOWBALLS', 'GLACIER', ["She plays the Pro League every weekend. That's *Swiss.*", 'People cook what they know.']],
  noor: ['baaliel-the-demon-general', 'tech', 'FUTURE HEAD JUDGE', 'COUNTDOWN', ['To be precise, there *are* no rules yet.', "You're all arguing about *nothing.*"]],
  nathan: ['tharx-the-never-losing-general', 'gold', 'NO INDOOR VOICE', 'WAR ROOM', ["If there's no rules, it could be *ANYTHING!*", "Something *BIG!* Something nobody's EVER done!"]],
  dexter: ['nicolas-the-hidden-alchemist', 'water', "NATHAN'S ROOMMATE. BRAVE.", 'GATHER THAT STORM!', ['Like *what?*']],
  trixie: ['silent-water-mizune', 'gold', 'NEARLY BEAT LILIA MANN', 'BOMBLE THAT BEE', ['What if you could win by being *nice?*']],
  marit: ['cute-annoyance-mini', 'fire', 'THE SHOW HAS STARTED', 'PHOENIX ENCORE', ['A tournament in *three acts!*', 'With a *CURTAIN!*']],
  inya: ['bubbles-the-bouncy-bunny', 'acid', 'DO NOT LET HER WIN', 'HOP & POP', ['*Survival game.* Whole island, everybody at once. Last one standing.', 'Like in that one *card anime.*']],
  tomi: [null, 'gold', 'RUNS THE BETTING POOL', 'NONE. HE JUST SELLS THEM.', ["Place your bets, friends! Friend price! Who's going *all the way?*"]],
  rana: ['alleria-the-queen-of-spiders', 'blood', 'FIRST-YEAR. AGAIN.', 'DEBUG MODE', ["Nathan. *Don't.*"]],
  dom: ['von-pixmarck-the-iron-chancellor', 'stone', 'VICE-CAPTAIN, BATTLE TEAM', 'ENDGAME STUDY', ['I am her *vice-captain.*']],
};
let LINKS = false; const karte = function* (id) { LINKS = !LINKS; yield* mitglied([id, ...KARTEN[id]], LINKS); };
// Die Terrassen: Dom sitzt hinten am Tisch (Rücken zu uns), vorn die Runde; `tisch` = Nathan steht auf dem vordersten Tisch
const DOMHINTEN = () => ({ id: 'dom', x: 232, y: 246, s: 2, r: 4, h: 0 });
const vorn = (L, y = 306, s = 4) => L.map(([id, x, r = 0, dy = 0]) => ({ id, x, y: y + dy, s, r, h: 0 }));
const terrasse = (fig, o) => runde('duel_terraces', [DOMHINTEN(), ...fig], o);

window.SCRIPT = function* () {
  hooks(); arena(); spielerLeiste(); T.bars = 1; T.black = 1; T.bg = T.bgT = .3; T.cards = T.cardsT = 0; deckeBild(); streamBild(); SPIELER_AN = false; AR.an = true; AR.licht = 1;
  yield* kaltstart(); yield* debatte(); yield* fremder(); FAHRT++; film.over = true; yield 50;
};
// ═══ 1 · Bex wartet auf Regeln und fragt herum ═══
// Bauchbinde: BREAKING, durchgestrichen
function bauchbinde(c) { const y = 262, r = RAMP.pink; box(c, 0, y, W, 40, '#000000'); box(c, 0, y + 2, W, 36, '#c80000'); box(c, 0, y + 2, 176, 36, r[4]); txt(c, 'BREAKING', 14, y - 1, 3, '#ffffff', { sh: '#5b0102' }); box(c, 8, y + 19, 160, 2, '#000000'); txt(c, 'STILL WAITING FOR RULES. DAY 3.', 192, y + 5, 2, '#ffffff', { sh: '#5b0102' }); }
// Straßenumfrage: Bex mit Mikrofon links, der Befragte groß daneben
function* umfrage(bg, id, satz, o = {}) { const fig = [{ id: 'bex', x: 150, y: 306, s: 6, r: 1, hell: true }, { id, x: o.x || 370, y: 308, s: o.s || 7, r: 0, h: 0 }]; runde(bg, fig); const d = AR.davor; AR.davor = c => { mikro(c, fig[0]); d(c); }; STREAM.an = true; yield 260 + (o.vor || 0); yield* red(id, satz, '', { rest: o.nach || 0 }); yield* gelesen(); still(); yield 180; }
function* kaltstart() {
  musik('bgm_score_plaza', { fi: .5, g: .42 }); kulisse('broadcast_studio', [{ id: 'bex', x: 320, y: 258, s: 6, r: 0 }]); AR.davor = bauchbinde; STREAM.an = true; T.black = 0; decke(0, 500); yield 800;
  yield* B_('Day *three*, Chat. We have a tournament. We have a prize. We have Lilia Mann.'); yield* B_("You know what we *don't* have? *Rules.*"); yield* B_("So I went and asked this year's first-years. *Big* mistake."); yield* gelesen(200); still();
  yield* umfrage('quad', 'ashton', 'Rules? For *me?*'); yield* umfrage('rare_hall_green', 'fiona', '*Everyone* loses. Eventually.', { nach: 300 }); yield* umfrage('classroom', 'mikoto', 'Is it allowed to not know? Are we in *trouble?*');
  yield* umfrage('council_room', 'teobalt', 'I have drafted *nine* pages. Nobody asked. That is the first problem.'); yield* umfrage('orchard', 'baylee', '... Nope.', { vor: 1500, nach: 300 });
  kulisse('broadcast_studio', [{ id: 'bex', x: 320, y: 258, s: 6, r: 0 }]); AR.davor = bauchbinde; yield 250; yield* B_('Thirty-eight people. *Thirty-nine* opinions.', { rest: 200 }); yield* gelesen(); still(); musik(null, { fo: .5 }); yield* ausschalten(); AR.davor = null; AR.an = false; AR.fig = [];
  yield* titel_(['PIXEL ACADEMY', 'EPISODE 2', "THIS YEAR'S FIRST-YEARS"], 3400, RAMP.wind); AR.an = true;
}
// ═══ 2 · Die große Debatte ═══
function* debatte() {
  musik('bgm_score_strand_ruhig_tag', { fi: .8, g: .44 }); terrasse(vorn([['magnus', 330, 1], ['gideon', 420], ['livvie', 500, 7], ['freya', 580, 7]])); decke(0, 500); yield 1500;
  yield* karte('magnus'); yield* karte('gideon'); dreh('magnus', 0); yield 300; yield* karte('livvie');
  yield* red('magnus', '... They could be *seeded.*'); yield* gelesen(); dreh('livvie', 0); yield* red('livvie', "What's 61.4 percent, *six* times in a row?"); yield* gelesen(); still(); for (let i = 0; i < 9; i++) snd('ui_click', .5, 1.1 + (i * 7 % 5) * .08, 200 + i * 130 + (i > 4 ? 420 : 0)); yield 2300; fig_('magnus').g = 'muerrisch'; yield* red('magnus', '... *5.4.*', 'muerrisch', { rest: 300 }); yield* gelesen(200); still(); yield 300;
  yield* karte('freya'); yield* red('livvie', 'Six rounds. *Everybody* plays. Nobody goes home before lunch.'); yield* gelesen(); yield* red('magnus', '... Swiss has *merits.*', 'muerrisch'); yield* gelesen(200); still(); SPIELER.magnus.gesicht = '';
  // Noor, und aus dem Off Nathan
  terrasse(vorn([['junho', 330], ['noor', 430], ['mikoto', 520], ['teobalt', 596]])); yield 400; yield* karte('noor'); rufe([['nathan', "THAT'S THE BEST PART!", 3, 470, 60, 0]], 1700); alleNach(1); cam.shake(8, 260); yield 1700; ruhe();
  // Nathan steht auf dem Tisch, Baylee hält ihn am Hosenbein
  terrasse(vorn([['baylee', 66, 1], ['nathan', 164, 1, -20], ['dexter', 340, 7], ['trixie', 436, 7], ['marit', 520, 7], ['ashton', 596, 7]])); musik('bgm_score_lustig', { fi: .3, fo: .6, g: .46 }); yield 700;
  yield* karte('nathan'); yield* karte('dexter'); hoch('nathan', 3); yield* N2("I don't *KNOW*, Dexter! Nobody's ever DONE it!"); yield* gelesen(200); still(); yield* karte('trixie'); yield* karte('marit');
  hoch('nathan', 2); yield* N2('With a *BOSS* at the end!'); yield* gelesen(); yield* red('dexter', "There *is* a boss at the end. It's Lilia."); yield* gelesen(); still(); yield 500; hoch('nathan', 4); yield* N2("*SEE?* I'm already RIGHT!"); yield* gelesen(300); still();
  // Die Anime-Fraktion, dann alle durcheinander
  const alle = () => terrasse([...vorn([['maisie', 60], ['sunny', 145], ['junho', 330], ['fiona', 415], ['leona', 505], ['teobalt', 590]], 250), ...vorn([['nathan', 92, 1], ['inya', 176], ['livvie', 330, 7], ['magnus', 420, 7], ['trixie', 505, 7], ['marit', 590, 7]])]);
  alle(); yield 500; yield* karte('inya'); yield* red('livvie', '*Which* one?'); yield* gelesen(); still(); dreh('nathan', 0); rufe([['inya', 'ALL OF THEM!', 3, 176, 64, 0], ['nathan', 'ALL OF THEM!', 3, 150, 104, 60]], 1900); cam.shake(12, 300); yield 2000; ruhe(); yield 250;
  rufe([['magnus', 'BRACKET!', 2, 430, 70, 0], ['livvie', 'Swiss.', 1, 338, 112, 260], ['nathan', 'VOLCANO!', 3, 112, 48, 480], ['marit', 'CURTAINS!', 2, 560, 46, 720], ['nathan', 'WITH SHARKS!', 3, 150, 92, 1000], ['livvie', 'Who pays for the sharks?', 1, 350, 92, 1500], ['teobalt', 'Page four covers sharks.', 1, 556, 108, 1900], ['trixie', 'BEES!', 2, 500, 78, 2250], ['leona', 'Has anyone asked her?', 1, 480, 118, 2520], ['inya', 'SURVIVAL!', 2, 190, 118, 2700], ['sunny', 'Or we just race for it!', 1, 180, 72, 2760], ['magnus', 'BRACKET!', 2, 452, 106, 2860], ['marit', 'ACT ONE!', 2, 566, 74, 3150], ['nathan', 'BIGGER!', 3, 120, 56, 3450], ['maisie', 'Whose turn is it to talk?', 1, 300, 50, 3700], ['fiona', 'All shall fall.', 1, 420, 46, 3950]], 2100);
  yield 5600; ruhe(); still();
  // Die Wetten (Spiegelbild am Ende der Folge)
  terrasse(vorn([['tomi', 330, 0], ['nathan', 420, 7], ['dexter', 505, 7], ['baylee', 592, 7]])); yield 400; yield* karte('tomi'); hoch('nathan', 2); yield* N2('Put me down for *ME!*'); yield* gelesen(); dreh('tomi', 1); yield* red('tomi', 'You owe me from last week. You bet on you *then*, too.'); yield* gelesen(); hoch('nathan', 3); snd('heavy_impact', .6, 1.3); cam.shake(8, 200); yield* N2("And I'll do it *AGAIN!*"); yield* gelesen(300); still(); yield 400;
}
const alleNach = r => { for (const f of AR.fig) if (f.id !== 'dom') f.r = 6; if (r === 0) for (const f of AR.fig) f.r = 0; };
const hoch = (id, n) => { const f = fig_(id); if (f) go(function* () { for (let k = 0; k < n; k++) { const t0 = T.film; while (T.film - t0 < 280) { f.h = Math.round(Math.sin((T.film - t0) / 280 * 3.14) * 4) * f.s; yield 0; } f.h = 0; yield 60; } }); };
// ═══ 3 · Der Mann mit dem Tablet ═══
function* fremder() {
  // Alle vorn, in der Mitte frei: ein Stift klickt, die Musik setzt aus, alle drehen sich zu ihm um
  const links = [['nathan', 44], ['inya', 118], ['rana', 184]], rechts = [['livvie', 320], ['magnus', 392], ['gideon', 470], ['trixie', 540], ['marit', 606]]; terrasse(vorn([...links, ...rechts])); yield 500; rufe([['nathan', 'BIGGER THAN SHARKS!', 2, 130, 70, 0], ['magnus', 'Seeded!', 1, 400, 96, 300], ['marit', 'WITH A CHOIR!', 2, 556, 60, 500]], 1500); yield 1200;
  musik(null, { fo: .15 }); ruhe(); snd('ui_click', 1, .8); snd('ui_click', 1, .7, 260); yield 900; for (const f of AR.fig) if (f.id !== 'dom') f.r = f.x < 232 ? 3 : 5; yield 1100; const d = fig_('dom'); d.r = 0; snd('footstep', .6, .8); yield 900;
  yield* D2("Please, don't stop. You are giving me some *wonderful ideas.*"); yield* gelesen(300); still(); musik('bgm_score_bibliothek', { fi: 1.2, g: .4 });
  // Er tritt vor
  const kreis = () => runde('duel_terraces', vorn([['livvie', 40, 1], ['magnus', 112, 1], ['nathan', 206, 1], ['inya', 468, 7], ['dexter', 540, 7], ['rana', 602, 7]]).concat([{ id: 'dom', x: 338, y: 308, s: 5, r: 0, h: 0 }])); kreis(); yield 600;
  yield* D2('I am certain *Lilia* would like to hear them.'); yield* gelesen(); hoch('nathan', 2); yield* N2('You know *LILIA?*'); yield* gelesen(); dreh('dom', 7); yield* D2('We are acquainted.'); yield* gelesen(); still(); yield 300;
  hoch('nathan', 5); yield* N2('Can I tell her *MYSELF?* Lady Lilia! I got SO many ideas!'); yield* N2("I got one with a *VOLCANO!*"); yield* gelesen(200); yield* D2('Lady Lilia is a busy woman. But I am not entirely without influence.'); yield* gelesen(200);
  yield* D2('Beat me, and I will listen to every idea you have. *Every* one.'); yield* D2('And I will pass them on to the captain, with my *warmest* recommendation.'); yield* gelesen(200); dreh('dom', 1); yield* red('dexter', '... Why would she listen to *you?*'); yield* gelesen(); still(); musik(null, { fo: .4 }); yield 700;
  musik('bgm_theme_chess', { fi: .05, g: .46 }); yield* karte('dom'); dreh('dom', 0); rufe([['nathan', 'THE WHAT?!', 3, 190, 70, 0], ['livvie', "He's been here an HOUR.", 1, 96, 108, 420], ['inya', 'The BATTLE TEAM?!', 2, 500, 78, 560], ['rana', 'Told you.', 1, 598, 116, 1000]], 2300); cam.shake(10, 300); yield 2700; ruhe();
  runde('duel_terraces', vorn([['gideon', 200, 0], ['magnus', 300, 0], ['mikoto', 400, 7], ['marit', 490, 7], ['trixie', 580, 7]])); yield 300; yield* red('gideon', "Third year, Spectral. You really didn't *know?*"); yield* gelesen(); yield* red('magnus', 'Everybody knows that.'); yield* gelesen(); still(); yield 500; fig_('magnus').g = 'muerrisch'; yield* red('magnus', "... I waved. He didn't wave back.", 'muerrisch'); yield* gelesen(200); still(); SPIELER.magnus.gesicht = '';
  yield* karte('rana'); kreis(); yield 400; hoch('nathan', 2); yield* N2('I beat YOU, I get to talk to *LILIA?*'); yield* gelesen(); dreh('dom', 7); yield* D2('That is a fair summary.'); yield* gelesen(); still(); yield 600; nah('nathan', '', { s: 13, dy: 10, ramp: RAMP.gold }); snd('heavy_impact', .8, .9); yield 500; yield* N2('*SIT DOWN!*', { rest: 300 }); yield* gelesen(); still(); nah(null); musik(null, { fo: .3 });
  yield* gegeneinander({ id: 'nathan', ramp: 'gold', deck: 'WAR ROOM', x: 150, y: 356, s: 10, ruf: 'DUEL!' }, { id: 'dom', ramp: 'stone', deck: 'ENDGAME STUDY', x: 500, y: 358, s: 10, ruf: 'Duel.' }, { musik: 'bgm_theme_warcounselors' });
}
