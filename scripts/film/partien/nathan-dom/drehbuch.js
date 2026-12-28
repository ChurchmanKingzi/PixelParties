'use strict';
// Folge 2 der Videoserie „Pixel Academy“ („This Year's First-Years“, 28.12.2026). Das Turnier ist angekündigt, die Regeln fehlen: Die Erstis streiten auf den Duel Terraces über das Format (Turnierbaum, Swiss, „etwas Großes“, Survival), und Dom, der Vize-Kapitän des Battle Teams, hört
// die ganze Zeit zu. Er sitzt die ganze Zeit hinten auf der Bank und liest. Hauptfigur ist Nathan: laut, von sich überzeugt, setzt immer auf sich selbst. Dom baut nichts auf, nimmt ihm seine War Counselors ab und besiegt ihn mit ihnen.
// Danach ist Nathan FAST wie immer (kein Trübsal!), nur wettet er zum ersten Mal nicht auf sich. Kein Hinweis auf die späteren echten Regeln (Spielgestalter 27.12.2026). Bausteine der Serie: buehne/serie.js. Die Bilder stehen still, Figuren sind ganz zu sehen.
SEITEN.ramp = ['gold', 'stone']; SEITEN.text = ['gold', 'stone']; SERIE_RAMP.dom = () => RAMP.water;
kulissenLaden(['broadcast_studio', 'quad', 'rare_hall_green', 'classroom', 'council_room', 'orchard', 'trial_domes_plaza', 'trial_domes_plaza_dusk', 'spectral_lobby_night']);
window.SCHAU = [];
const N2 = (t, o) => red('nathan', t, '', o), D2 = (t, o) => red('dom', t, '', o);
// Vorstellungskarten: [Figur, mittlerer Hero oder null, Farbe, Zeile über sie, Deck, Satz oder Sätze]
const KARTEN = {   // immer der mittlere Hero des Decks; true = schon im Spiel gesehen, darum farbig
  magnus: ['ghuanjun-the-undead-martial-artist', 'fire', 'TRY-HARD INCARNATE', 'WHATEVER WON THIS WEEK', ['*Single elimination.* Obviously.', 'One bracket, one loss, one winner. *Me.*']],
  gideon: ['mao-the-vengeful-guardian', 'chaos', 'KEEPS A FILE ON YOU', 'GUARDIANS OF THE CAVE', ['A bracket is so *civilized.*', 'One knows in advance whom one will meet. One can ... *prepare.*']],
  livvie: ['mary-crestmas', 'wind', 'COUNTS EVERYTHING', 'CRYSTAL GIFTS', ["Thirty-eight of us. Five of them. That's *forty-three.*", "A bracket wants *sixty-four.* That's twenty-one people winning by not turning up."]],
  freya: ['klaus-the-cult-leader', 'water', 'UNDEFEATED AT SNOWBALLS', 'GLACIER', ["Lilia plays the Pro League every weekend. That's *Swiss.*", 'People cook what they know.']],
  noor: ['silent-water-mizune', 'tech', 'FUTURE HEAD JUDGE', 'COUNTDOWN', ['To be precise, there *are* no rules yet.', "You're all arguing about *nothing.*"], true],
  nathan: ['layn-defender-of-deri', 'gold', 'NO INDOOR VOICE', 'WAR ROOM', ["If there's no rules, it could be *ANYTHING!*", "Something *BIG!* Something nobody's EVER done!"]],
  dexter: ['tarleinn-the-traveler', 'water', 'TOP TEN ON THE ONLINE LADDER', 'GATHER THAT STORM!', ['Like *what?*']],
  trixie: ['tri-fecta-the-puppet-master', 'gold', 'NEARLY BEAT LILIA MANN', 'BOMBLE THAT BEE', ['What if you could win by being *nice?*', 'Everybody says something lovely, and the *loveliest* one wins.'], true],
  marit: ['cute-annoyance-mini', 'fire', 'THEATER DUELIST\nEXTRAORDINAIRE', 'PHOENIX ENCORE', ['No, no, NO! A tournament in *three acts!*', 'With a chorus! With a *CURTAIN!*']],
  inya: ['bubbles-the-bouncy-bunny', 'acid', 'DO NOT LET HER WIN', 'HOP & POP', ["You're all thinking too small. *Survival game.*", 'Whole island. Everybody at once. Last one standing.', 'Like in that one *card anime.*']],
  tomi: [null, 'gold', 'RUNS THE BETTING POOL', 'NONE. HE JUST SELLS THEM.', ["Place your bets, friends! Friend price! Who's going *all the way?*"]],
  rana: ['alleria-the-queen-of-spiders', 'blood', 'FIRST-YEAR. AGAIN.', 'DEBUG MODE', ["Nathan. *Don't.*"]],
  dom: ['kasperov-the-king-of-kings-b', 'stone', 'VICE-CAPTAIN, BATTLE TEAM', 'ENDGAME STUDY', ['I am her *vice-captain.*']],
};
let LINKS = false; const karte = function* (id) { LINKS = !LINKS; yield* mitglied([id, ...KARTEN[id]], LINKS); };
// Der Platz vor der Great Arena: alle 37 (Georgie meidet Menschenmengen) an festen Plätzen, Dom liest hinten auf der Bank. Bildpunkte der Kulisse, Maßstab 2
const REIHEN = [[304, [['ashton', 24], ['baylee', 68], ['nathan', 126], ['dexter', 172], ['trixie', 214], ['marit', 258], ['noor', 306], ['mikoto', 344], ['teobalt', 384], ['magnus', 432], ['gideon', 514], ['livvie', 550], ['freya', 584], ['victoria', 618]]],
  [280, [['rafa', 50], ['inya', 98], ['sunny', 150], ['maisie', 194], ['tomi', 236], ['rana', 284], ['anni', 326], ['junho', 364], ['eloise', 408], ['hedda', 588], ['viktor', 632]]], [256, [['freddie', 20], ['cas', 68], ['tobias', 118], ['ed', 168], ['pippa', 212], ['sammy', 262], ['fiona', 306], ['branden', 346], ['leona', 382], ['eberhart', 418], ['jessica', 538], ['dmitri', 572]]]];
// Nathans Seifenkiste
const kiste = (c, v) => { const k = v.s, X = Math.round(v.x - 17 * k), Y = Math.round(v.y - k), b = (x, y, w, h, f) => box(c, X + x * k, Y + y * k, w * k, h * k, C(f)); disc(c, v.x, v.y + 15 * k, 20 * k, dz('#000000', .5), .2); b(0, 0, 34, 17, '#27180c'); b(1, 1, 32, 3, '#ca874e'); for (let i = 0; i < 3; i++) { b(1, 5 + i * 4, 32, 3, ['#aa5300', '#9d612f', '#8e503a'][i]); b(1, 5 + i * 4, 32, 1, '#be680e'); } b(3, 4, 3, 12, '#6e4421'); b(28, 4, 3, 12, '#6e4421'); b(4, 6, 1, 1, '#d2d2db'); b(29, 6, 1, 1, '#d2d2db'); b(11, 8, 12, 5, '#fbe181'); b(12, 9, 10, 1, '#9d342f'); b(12, 11, 7, 1, '#9d342f'); };
const platz_ = () => [...REIHEN.flatMap(([y, L]) => L.map(([id, x]) => ({ id, x, y: id === 'nathan' ? 288 : y, s: 2, r: 0, h: 0, fest: id === 'nathan' }))), { mal: kiste, x: 126, y: 287.9, s: 1 }, { id: 'dom', x: 476, y: 250, s: 2, r: 0, h: 0, sitz: [23, 4] }];
const TOTALE = [320, 180, 1], N_KISTE = 126;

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
// ═══ 2 · Die große Debatte: eine Bühne, alle anwesend, die Kamera geht herum ═══
const R_ = function* (id, t, g, o) { yield* red(id, t, g || '', o); yield* gelesen(); };
const pause = function* (ms) { yield* gelesen(); still(); yield ms; };
function* debatte() {
  musik('bgm_score_strand_ruhig_tag', { fi: .8, g: .44 }); weltbuehne('trial_domes_plaza', platz_(), TOTALE); fig_('dom').fest = true; decke(0, 700); yield 1200;
  rufe([['junho', 'So what ARE the rules?', 1, 364, 96, 0], ['rafa', 'Is there lunch?', 1, 60, 130, 500], ['ed', 'Do we need helmets?', 1, 170, 110, 950], ['sammy', 'I heard nothing.', 1, 270, 130, 1400], ['jessica', 'Somebody ask somebody!', 1, 530, 120, 1800], ['maisie', "It'll be fine, love.", 1, 196, 84, 2250], ['hedda', 'We have a RIGHT to know!', 1, 540, 92, 2700]], 2000); yield 4600; ruhe(); yield 300;
  // a) Turnierbaum
  schnitt(500, 262, 2); fokus('magnus', 'gideon', 'livvie', 'freya', 'victoria', 'eberhart'); schau_(['gideon', 'livvie', 'freya'], 'magnus'); yield 900; yield* R_('magnus', 'Can we stop pretending this is a *mystery?*'); still(); yield* karte('magnus'); yield 250;
  yield* R_('eberhart', 'One loss, and it is over. That is *honest.*'); dreh('magnus', 5); yield* R_('magnus', '*Thank* you.'); dreh('magnus', 0); yield* pause(250);
  yield* karte('gideon'); schau_(['livvie', 'magnus', 'freya'], 'gideon'); yield 250; yield* R_('livvie', 'Prepare *what?*'); schau_(['gideon'], 'livvie'); yield* R_('gideon', 'Oh, nothing, Miss Thana. How is your *little brother?*'); yield* pause(900); yield* R_('livvie', '... How do you know I have a brother?'); yield* R_('gideon', 'One takes an interest.'); dreh('gideon', 0); yield* pause(600);
  // b) Swiss
  yield* karte('livvie'); schau_(['magnus', 'freya', 'gideon'], 'livvie'); yield 250; dreh('magnus', 1); yield* R_('magnus', '... They could be *seeded.*'); schau_(['livvie'], 'magnus'); yield* R_('livvie', 'What are your odds again?'); yield* R_('magnus', '61.4 percent!'); yield* R_('livvie', 'And what is that *six* times in a row?'); still(); dreh('magnus', 0);
  for (let i = 0; i < 12; i++) snd('ui_click', .5, 1.1 + (i * 7 % 5) * .08, 250 + i * 130 + (i > 4 ? 480 : 0) + (i > 9 ? 420 : 0)); yield 3300; fig_('magnus').g = 'muerrisch'; yield* red('magnus', '... *5.4.*', 'muerrisch', { rest: 300 }); yield* pause(500);
  schau_(['victoria', 'gideon', 'livvie', 'freya'], 'magnus'); yield* R_('victoria', 'And the other *94.6?* A lady merely asks.'); yield* red('magnus', '... *Bad matchups.*', 'muerrisch', { rest: 300 }); yield* pause(700);
  yield* karte('freya'); schau_(['livvie', 'magnus', 'gideon'], 'freya'); yield 250; yield* R_('livvie', 'Six rounds. *Everybody* plays. Nobody goes home before lunch.'); dreh('magnus', 0); yield* pause(500); yield* R_('magnus', '... Swiss has *merits.*', 'muerrisch'); yield* R_('freya', "That's the nicest thing you've said all week."); fig_('magnus').g = ''; SPIELER.magnus.gesicht = ''; yield* R_('gideon', 'Swiss. How ... *democratic.*'); yield* pause(400);
  // c) Die Schiedsrichterin
  fokus('noor', 'mikoto', 'teobalt', 'anni', 'junho'); fahre(330, 262, 1300); schau_(['noor', 'teobalt'], 'mikoto'); dreh('mikoto', 0); yield 1400; yield* R_('teobalt', 'Page *one* of my draft: a definition of the word "tournament."'); schau_(['noor', 'mikoto'], 'teobalt'); yield* R_('anni', 'If there are no rules, then nobody is *breaking* any. I do not like it.'); yield* R_('mikoto', "So we're *not* in trouble?"); schau_(['mikoto', 'teobalt'], 'noor'); still(); dreh('noor', 0);
  yield* karte('noor'); yield 200; schau_(['noor'], 'mikoto'); yield* R_('mikoto', "... So that's a *no?*"); yield* R_('noor', "That's a *not yet.*"); still(); yield 350;
  rufe([['nathan', "THAT'S THE BEST PART!", 3, 150, 60, 0]], 2100); cam.shake(8, 260); yield 350; schau_(['noor', 'mikoto', 'teobalt', 'anni', 'junho', 'marit', 'rana'], 'nathan'); yield 700;
  // d) Die Träumer: Nathan auf der Seifenkiste
  musik('bgm_score_lustig', { fi: .3, fo: .8, g: .46 }); fokus('nathan', 'dexter', 'baylee', 'trixie', 'marit', 'ashton'); fahre(170, 262, 1300); yield 1500; ruhe(); hoch('nathan', 2); yield* R_('nathan', "No rules! D'you know what that *MEANS?*"); still(); yield* karte('nathan'); schau_(['dexter', 'trixie', 'marit', 'baylee', 'ashton'], 'nathan'); yield 250;
  yield* R_('baylee', 'Box is older than you, Nathan.'); hoch('nathan', 3); yield* R_('nathan', "It's a *STAGE*, Baylee!"); yield* pause(250); yield* karte('dexter'); dreh('nathan', 1); hoch('nathan', 3); yield* R_('nathan', "I don't *KNOW*, Dexter! Nobody's ever DONE it!"); yield* pause(300);
  yield* karte('trixie'); schau_(['nathan', 'marit', 'dexter'], 'trixie'); yield 250; yield* R_('nathan', "Trixie, that's the *WORST* one so far."); yield* R_('nathan', 'I *LOVE* it! Write it down!'); dreh('trixie', 7); yield* R_('trixie', "That was lovely! You're *winning!*"); yield* pause(300);
  yield* karte('marit'); schau_(['nathan', 'trixie', 'dexter'], 'marit'); yield 250; yield* R_('marit', '(I would need a fog machine.)'); yield* R_('ashton', 'And a *rose* for every fallen rival.'); schau_(['marit'], 'ashton'); yield* R_('marit', 'Ashton. You may be the *orchestra.*'); yield* pause(250);
  hoch('nathan', 2); dreh('nathan', 0); schau_(['dexter', 'trixie', 'marit'], 'nathan'); yield* R_('nathan', 'And a *BOSS* at the end!'); yield* R_('dexter', "There *is* a boss at the end. It's Lilia."); yield* pause(900); hoch('nathan', 4); yield* R_('nathan', "*SEE?* I'm already RIGHT!"); yield* pause(500);
  // e) Survival: Inya kommt nach vorn
  fokus('inya', 'nathan', 'dexter', 'sunny', 'fiona', 'hedda', 'branden'); go(() => geh('inya', 194, 322, 1100)); yield 1200; schau_(['nathan', 'dexter', 'trixie'], 'inya'); dreh('inya', 0); yield* karte('inya'); yield 250; yield* R_('dexter', '*Which* one?'); still(); dreh('inya', 7); rufe([['inya', 'ALL OF THEM!', 3, 390, 64, 0], ['nathan', 'ALL OF THEM!', 3, 170, 96, 60]], 2100); hoch('nathan', 2); hoch('inya', 2); cam.shake(12, 300); yield 2300; ruhe();
  yield* R_('sunny', 'Can we do it on *surfboards?*'); fahre(300, 262, 900); yield 700; yield* R_('fiona', 'At *last.* Something with casualties.'); yield* R_('branden', "I'd win! National champion! *Ten and under!*"); yield* R_('rana', 'You ARE ten and under.'); yield* pause(300);
  // f) Alle durcheinander, Totale
  fig_('inya').y = 306; schnitt(...TOTALE); fokus(); snd('booster_card_whoosh', .5, 1.1);
  rufe([['magnus', 'BRACKET!', 2, 440, 118, 0], ['livvie', 'Swiss.', 1, 526, 150, 300], ['nathan', 'VOLCANO!', 3, 112, 60, 520], ['marit', 'CURTAINS!', 2, 330, 90, 820], ['nathan', 'WITH SHARKS!', 3, 150, 104, 1150], ['livvie', 'Who pays for the sharks?', 1, 520, 128, 1700], ['teobalt', 'Page four covers sharks.', 1, 390, 150, 2150], ['trixie', 'BEES!', 2, 220, 140, 2500], ['leona', 'Has anyone asked her?', 1, 392, 84, 2800], ['inya', 'SURVIVAL!', 2, 170, 144, 3000], ['sunny', 'Surfboards!', 1, 116, 128, 3060], ['magnus', 'BRACKET!', 2, 420, 70, 3180], ['marit', 'ACT ONE!', 2, 290, 66, 3500], ['tobias', 'Tenner on the sharks.', 1, 90, 92, 3750], ['nathan', 'BIGGER!', 3, 150, 56, 4000], ['maisie', 'Whose turn is it to talk?', 1, 236, 120, 4250], ['fiona', 'All shall fall.', 1, 320, 150, 4450], ['hedda', 'WHO DECIDES?!', 2, 548, 96, 4600], ['baylee', 'Yup.', 2, 70, 150, 4900], ['ed', 'Helmets!', 1, 176, 84, 5050]], 2300);
  yield 7400; ruhe(); still(); yield 300;
  // g) Die Wetten (Spiegelbild am Ende der Folge)
  schnitt(200, 262, 2); fokus('tomi', 'nathan', 'dexter', 'baylee', 'livvie'); go(() => geh('tomi', 214, 324, 900)); fig_('inya').x = 98; fig_('inya').y = 280; yield 1100; yield* karte('tomi'); schau_(['nathan', 'dexter', 'baylee'], 'tomi'); yield 250;
  yield* R_('tomi', 'Georgie Santa, one to three! Eberhart, four to one! Dexter, *six* to one!'); dreh('dexter', 1); yield* R_('dexter', "Six to one? ... That's not bad."); dreh('tomi', 5); hoch('nathan', 3); yield* R_('nathan', 'Put me down for *ME!*'); yield* R_('tomi', 'You owe me from last week. You bet on you *then*, too.'); yield* R_('nathan', "What're my odds?"); yield* pause(500); yield* R_('tomi', '... *Forty* to one.'); yield* pause(800);
  hoch('nathan', 5); yield* R_('nathan', "*FORTY?* That's HUGE! I'm gonna be *RICH!*"); schau_(['dexter'], 'nathan'); yield* R_('dexter', "Nathan, that's not what that --"); yield* R_('nathan', '*RICH*, Dexter!'); yield* pause(700);
}
// ═══ 3 · Der Mann mit dem Tablet ═══
function* fremder() {
  // Der Stift klickt, die Musik setzt aus: Dom sitzt seit der ersten Minute auf der Bank
  fokus(); go(() => geh('tomi', 236, 280, 900)); schnitt(...TOTALE); rufe([['nathan', 'BIGGER THAN SHARKS!', 2, 140, 84, 0], ['magnus', 'Seeded!', 1, 432, 120, 400], ['marit', 'WITH A CHOIR!', 2, 280, 110, 700]], 1700); yield 1900;
  musik(null, { fo: .15 }); ruhe(); const d = fig_('dom'); snd('ui_click', 1, .8); snd('ui_click', 1, .7, 260); yield 1100; for (const f of AR.fig) if (f.id && f.id !== 'dom') { f.fest = true; f.r = f.y > 262 ? Math.abs(f.x - 476) < 50 ? 4 : f.x < 476 ? 3 : 5 : f.x < 476 ? 1 : 7; } yield 1300;
  schnitt(476, 232, 3); fokus('dom'); yield 1500; yield* R_('dom', "Please, don't stop."); yield* pause(500); yield* R_('dom', 'You are giving me some *wonderful* ideas.'); yield* pause(800);
  // Er steht auf und geht durch die Menge zu Nathans Kiste
  musik('bgm_score_bibliothek', { fi: 1.2, g: .4 }); schnitt(400, 262, 2); fokus(); d.sitz = null; d.y = 252; snd('footstep', .6, .8); yield 500; fahre(230, 262, 3000); go(() => geh('dexter', 96, 306, 900, 1)); yield* geh('dom', 476, 324, 900); yield* geh('dom', 190, 324, 2400, 7); yield* geh('dom', 176, 304, 300, 7); for (const f of AR.fig) if (f.id && f.id !== 'dom') f.r = f.x < 190 ? 1 : 7; dreh('nathan', 1); fokus('nathan', 'dom', 'dexter', 'inya', 'baylee', 'trixie', 'rana'); fahre(180, 262, 900); yield 1000;
  yield* R_('dom', 'I am certain Miss Mann would like to *hear* them.'); hoch('nathan', 2); yield* R_('nathan', 'You know *LILIA?*'); yield* R_('dom', 'We are acquainted.'); yield* pause(500);
  hoch('nathan', 5); yield* R_('nathan', 'Can I tell her *MYSELF?* LADY LILIA! I got SO many ideas!'); yield* R_('nathan', 'I got one with a *VOLCANO!*'); yield* R_('dom', 'I heard. And the sharks.'); yield* pause(400); yield* R_('dom', 'Miss Mann is a busy woman. But I am not entirely without influence.'); yield* pause(400);
  schnitt(142, 264, 3); yield* R_('dom', '*Beat* me, and I will listen to every idea you have. Every one.'); yield* R_('dom', 'I will take notes. And I will give them to the captain, with my *warmest* recommendation.'); yield* pause(400); schau_(['dom'], 'dexter'); yield* R_('dexter', '... Why would she listen to *you?*'); still(); musik(null, { fo: .4 }); yield 1100;
  musik('bgm_theme_chess', { fi: .05, g: .46 }); dreh('dom', 0); yield* karte('dom'); schnitt(...TOTALE); fokus(); for (const f of AR.fig) if (f.id && f.id !== 'dom') hoch(f.id, 1); rufe([['nathan', 'THE WHAT?!', 3, 150, 60, 0], ['livvie', "He's been here an HOUR.", 1, 500, 120, 420], ['inya', 'The BATTLE TEAM?!', 2, 190, 108, 560], ['mikoto', 'What did I SAY?!', 1, 346, 140, 900], ['jessica', 'Were we LOUD?', 1, 540, 90, 1150], ['branden', 'I am NOT scared!', 1, 372, 84, 1400], ['sunny', 'Mate. He heard EVERYTHING.', 1, 250, 84, 1700]], 2500); cam.shake(10, 300); yield 4300; ruhe();
  // Zwei wussten es
  schnitt(470, 262, 2); fokus('gideon', 'magnus', 'freya', 'livvie'); dreh('gideon', 0); yield 600; yield* R_('gideon', "Third year, Spectral. You really didn't *know?*"); schau_(['magnus'], 'gideon'); yield* R_('magnus', '*Everybody* knows that.'); dreh('magnus', 0); yield* pause(700); fig_('magnus').g = 'muerrisch'; yield* R_('magnus', "... I waved. He didn't wave back.", 'muerrisch'); schau_(['freya'], 'magnus'); yield* pause(600); fig_('magnus').g = ''; SPIELER.magnus.gesicht = '';
  // Rana warnt, Nathan hört nicht
  fahre(190, 262, 1500); fokus('nathan', 'dom', 'rana', 'dexter'); go(() => geh('rana', 226, 322, 900, 7)); yield 1500; yield* karte('rana'); yield 200; dreh('nathan', 1); hoch('nathan', 2); yield* R_('nathan', 'I beat YOU, and Lilia gets my *IDEAS?*'); dreh('dom', 7); yield* R_('dom', 'That is a fair summary.'); yield* pause(500); yield* R_('nathan', '*ALL* of them?'); yield* R_('dom', 'Even the sharks.'); yield* pause(900);
  nah('nathan', '', { s: 13, dy: 10, ramp: RAMP.gold }); snd('heavy_impact', .8, .9); yield 600; yield* red('nathan', '*SIT DOWN!*', '', { rest: 400 }); yield* pause(200); nah(null); musik(null, { fo: .3 });
  yield* gegeneinander({ id: 'nathan', ramp: 'gold', deck: 'WAR ROOM', x: 150, y: 356, s: 10, ruf: 'DUEL!' }, { id: 'dom', ramp: 'stone', deck: 'ENDGAME STUDY', x: 500, y: 358, s: 10, ruf: 'Duel.' }, { musik: 'bgm_theme_warcounselors' });
}
