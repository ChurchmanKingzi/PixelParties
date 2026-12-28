'use strict';
// Folge 2 der Videoserie „Pixel Academy“ („This Year's First-Years“, 28.12.2026). Das Turnier ist angekündigt, die Regeln fehlen: Die Erstis streiten auf den Duel Terraces über das Format (Turnierbaum, Swiss, „etwas Großes“, Survival), und Dom, der Vize-Kapitän des Battle Teams, hört
// die ganze Zeit zu. Er sitzt die ganze Zeit hinten auf der Bank und liest. Hauptfigur ist Nathan: laut, von sich überzeugt, setzt immer auf sich selbst. Dom baut nichts auf, nimmt ihm seine War Counselors ab und besiegt ihn mit ihnen.
// Danach ist Nathan FAST wie immer (kein Trübsal!), nur wettet er zum ersten Mal nicht auf sich. Kein Hinweis auf die späteren echten Regeln (Spielgestalter 27.12.2026). Bausteine der Serie: buehne/serie.js. Die Bilder stehen still, Figuren sind ganz zu sehen.
SEITEN.ramp = ['gold', 'stone']; SEITEN.text = ['gold', 'stone']; SERIE_RAMP.dom = () => RAMP.water;
kulissenLaden(['broadcast_studio', 'quad', 'rare_hall_green', 'classroom', 'council_room', 'orchard', 'trial_domes_plaza', 'trial_domes_plaza_dusk', 'spectral_lobby_night']);
const SM = 'Summoning Magic', CHOR = 'Harpyformer Choir', HARP = 'Harpthenean War Counselor', MINO = 'Minocrete War Counselor', CYK = 'Cykyran War Counselor', THEB = 'Thebinxan War Counselor', KRIEG = 'War Chest', PAWN = 'Pawn of Kings [W]', QUEEN = 'Queen of Kings [W]', ROOK = 'Rook of Kings [B]', TRUHE = 'Treasure Chest', BRETT = 'Board of Kings', CUTE = 'Cute Conversion', MA = 'Magic Arts';
window.SCHAU = [SM, CHOR, HARP, MINO, CYK, THEB, KRIEG, PAWN, QUEEN, ROOK, TRUHE, CUTE, BRETT, MA, 'Diplomacy'];
const TX = [0, 0], LA = [0, 1], MZ = [0, 2], JU = [1, 0], KA = [1, 1], PX = [1, 2], N_ = { tx: 'Tharx, the Never-Losing General', la: 'Layn, Defender of Deri', mz: 'Silent Water Mizune', ju: 'Junshi, the Tactical Genius', ka: 'Kasperov, the King of Kings [B]', px: 'Von Pixmarck, the Iron Chancellor' };
Object.assign(NAMES, { [N_.tx]: TX, [N_.la]: LA, [N_.mz]: MZ, [N_.ju]: JU, [N_.ka]: KA, [N_.px]: PX }); Object.assign(KURZ, { [N_.tx]: 'THARX', [N_.la]: 'LAYN', [N_.mz]: 'MIZUNE', [N_.ju]: 'JUNSHI', [N_.ka]: 'KASPEROV', [N_.px]: 'VON PIXMARCK' });
const N2 = (t, o) => red('nathan', t, '', o), D2 = (t, o) => red('dom', t, '', o);
// Vorstellungskarten: [Figur, mittlerer Hero oder null, Farbe, Zeile über sie, Deck, Satz oder Sätze]
const KARTEN = {   // immer der mittlere Hero des Decks; true = schon im Spiel gesehen, darum farbig
  magnus: ['ghuanjun-the-undead-martial-artist', 'fire', 'TRY-HARD INCARNATE', 'WHATEVER WON THIS WEEK', ['*Single elimination.* Obviously.', 'One bracket, one loss, one winner. *Me.*']],
  gideon: ['mao-the-vengeful-guardian', 'chaos', 'KEEPS A FILE ON YOU', 'GUARDIANS OF THE CAVE', ['A bracket is so *civilized.*', 'One knows in advance whom one will meet. One can ... *prepare.*']],
  livvie: ['mary-crestmas', 'wind', 'COUNTS EVERYTHING', 'CRYSTAL GIFTS', ["Thirty-eight of us. Five of them. That's *forty-three.*", "A bracket wants *sixty-four.* That's twenty-one people winning by not turning up."]],
  freya: ['klaus-the-cult-leader', 'water', 'UNDEFEATED AT SNOWBALLS', 'GLACIER', ["Lilia plays the Pro League every weekend. That's *Swiss.*", 'People cook what they know.']],
  noor: ['baaliel-the-demon-general', 'tech', 'FUTURE HEAD JUDGE', 'COUNTDOWN', ['To be precise, there *are* no rules yet.', "You're all arguing about *nothing.*"]],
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
const REIHEN = [[304, [['ashton', 24], ['baylee', 68], ['nathan', 126], ['dexter', 172], ['trixie', 214], ['marit', 258], ['noor', 306], ['mikoto', 344], ['teobalt', 384], ['magnus', 432], ['gideon', 514], ['livvie', 548], ['freya', 580], ['victoria', 610]]],
  [280, [['rafa', 50], ['inya', 98], ['sunny', 150], ['maisie', 194], ['tomi', 236], ['rana', 284], ['anni', 326], ['junho', 364], ['eloise', 408], ['hedda', 588], ['viktor', 632]]], [256, [['freddie', 20], ['cas', 68], ['tobias', 118], ['ed', 168], ['pippa', 212], ['sammy', 262], ['fiona', 306], ['branden', 346], ['leona', 382], ['eberhart', 418], ['jessica', 538], ['dmitri', 572]]]];
// Nathans Seifenkiste: 19 × 10 Bildpunkte im Raster der Figuren, Holz mit Bayer-Dithering (links Licht, rechts und unter dem Rand Schatten)
const KISTE = (() => { const w = 19, h = 10, k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d'), HOLZ = ['#f4ae64', '#ca874e', '#be680e', '#aa5300', '#6e4421', '#27180c'], B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; const pkt = (x, y, f) => { c.fillStyle = f; c.fillRect(x, y, 1, 1); }, holz = (x, y, v) => pkt(x, y, HOLZ[Math.max(0, Math.min(4, Math.floor(v + (B[(y % 4) * 4 + x % 4] + .5) / 16)))]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!x || !y || x === w - 1 || y === h - 1) { pkt(x, y, HOLZ[5]); continue; } if (y === 1) { holz(x, y, .2 + x / w * 1.4); continue; } const latte = (y - 2) % 3; holz(x, y, 1 + x / w * 1.5 + (y === 2 ? 1.1 : 0) + (latte === 2 ? 1 : latte === 0 ? -.2 : 0)); }
  for (const x of [2, 16]) for (let y = 2; y < 9; y++) holz(x, y, 2.4 + (x > 9 ? .7 : 0) + (y === 2 ? 1 : 0)); for (const x of [2, 16]) for (const y of [3, 7]) pkt(x, y, '#d2d2db'); for (let x = 6; x < 13; x++) for (let y = 4; y < 7; y++) pkt(x, y, y === 5 && x > 6 && x < 12 ? '#9d342f' : (x + y) % 4 === 3 || y === 6 ? '#d1a148' : '#fbe181'); return k; })();
const kiste = (c, v) => { const k = 2 * v.s; disc(c, v.x, v.y + 15 * v.s, 21 * v.s, dz('#000000', .5), .2); c.imageSmoothingEnabled = false; c.drawImage(KISTE, Math.round(v.x - 9.5 * k), Math.round(v.y - 2 * v.s), 19 * k, 10 * k); };
const platz_ = () => [...REIHEN.flatMap(([y, L]) => L.map(([id, x]) => ({ id, x, y: id === 'nathan' ? 288 : y, s: 2, r: 0, h: 0, fest: id === 'nathan' }))), { mal: kiste, x: 126, y: 287.9, s: 1 }, { id: 'dom', x: 476, y: 250, s: 2, r: 0, h: 0, sitz: [23, 4] }];
const TOTALE = [320, 180, 1], N_KISTE = 126;

const SZENE = new URLSearchParams(location.search).get('szene');   // FILM_SZENE=duell: nur das Duell
window.SCRIPT = function* () {
  SPIELER.dom.seite = 1; filmHaken(); T.bars = 1; T.black = 1; T.bg = T.bgT = .3; T.cards = T.cardsT = 0; deckeBild(); streamBild(); SPIELER_AN = false; AR.an = true; AR.licht = 1;
  if (SZENE !== 'duell') { yield* kaltstart(); yield* debatte(); yield* fremder(); } else { black(0, 1); AR.an = false; musik('bgm_theme_warcounselors', { fi: .05, g: .5 }); }
  if (SZENE !== 'anfang') { decke(0); yield* vorstellung(); yield* zug1(); yield* zug2(); yield* zug3(); yield* zug4(); yield* zug5(); yield* zug6(); yield* zug7(); yield* zug8(); yield* zug9(); yield* zug10(); }
  FAHRT++; film.over = true; yield 50;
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
  yield* karte('gideon'); schau_(['livvie', 'magnus', 'freya'], 'gideon'); yield 250; yield* R_('livvie', 'Prepare *what?*'); schau_(['gideon'], 'livvie'); yield* R_('gideon', 'Oh ... this and that, Miss Thana.'); dreh('gideon', 0); yield* pause(700); yield* R_('livvie', "Right. That's a *no* to brackets, then."); yield* pause(400);
  // b) Swiss
  yield* karte('livvie'); schau_(['magnus', 'freya', 'gideon'], 'livvie'); yield 250; dreh('magnus', 1); yield* R_('magnus', '... They could be *seeded.*'); schau_(['livvie'], 'magnus'); yield* R_('livvie', 'What are your odds again?'); yield* R_('magnus', '61.4 percent!'); yield* R_('livvie', 'And what is that *six* times in a row?'); still(); dreh('magnus', 0);
  for (let i = 0; i < 12; i++) snd('ui_click', .5, 1.1 + (i * 7 % 5) * .08, 250 + i * 130 + (i > 4 ? 480 : 0) + (i > 9 ? 420 : 0)); yield 3300; fig_('magnus').g = 'muerrisch'; yield* red('magnus', '... *5.4.*', 'muerrisch', { rest: 300 }); yield* pause(500);
  schau_(['victoria', 'gideon', 'livvie', 'freya'], 'magnus'); yield* R_('victoria', 'And the other *94.6?* A lady merely asks.'); yield* red('magnus', '... *Bad matchups.*', 'muerrisch', { rest: 300 }); yield* pause(700);
  yield* karte('freya'); schau_(['livvie', 'magnus', 'gideon'], 'freya'); yield 250; yield* R_('livvie', 'Six rounds. *Everybody* plays. Nobody goes home before lunch.'); dreh('magnus', 0); yield* pause(500); yield* R_('magnus', '... Swiss has *merits.*', 'muerrisch'); fig_('magnus').g = ''; SPIELER.magnus.gesicht = ''; yield* R_('gideon', 'Swiss. How ... *democratic.*'); yield* pause(400);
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
  yield* R_('sunny', 'Can we do it on *surfboards?*'); fahre(300, 262, 900); yield 700; yield* R_('fiona', 'At *last.* Something with casualties.'); yield* R_('branden', "I'd win! National champion! *Ten and under!*"); yield* R_('rana', "Well, you're playing with the *big kids* now."); hoch('branden', 3); yield* R_('branden', "I KNOW! That's who I'm gonna *BEAT!*"); yield* pause(300);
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
// ═══ 4 · Das Duell ═══ (Spielgestalter 28.12.2026: jeder Schritt wird kurz erklärt; ab Zug 4 hat Nathan nie eine Chance, obwohl er richtig spielt. Dom zieht nichts Rettendes nach: Cute Conversion und Board of Kings hält er seit der ersten Hand)
// Harpthenean und Thebinxan sind „she“, Minocrete, Cykyran und Layn „he“
const BLATT = { [HARP]: 'harpthenean-war-counselor', [MINO]: 'minocrete-war-counselor', [CYK]: 'cykyran-war-counselor' };
let LETZTE = null;   // zuletzt beschworene Creature: [Seite, Hero, Platz, Zeit]
function filmHaken() {
  hooks(); arena(); spielerLeiste(); hand.umzuege = true; D.body.classList.add('film-gegnerhand'); cam.v.oben = 0;
  on('summon_effect', a => { LETZTE = [a.owner, a.heroIdx, a.zoneSlot, T.film]; const s = slot(a.owner, a.heroIdx, a.zoneSlot), r = a.owner ? RAMP.stone : RAMP.gold; pillar(s.x, s.y + 8, { w: 24, dur: 560, ramp: r, h: 300 }); shock(s.x, s.y + 8, { r: 60, ramp: r, th: 8 }); burst(s.x, s.y, { n: 46, ramp: r, up: 90, g: 260, s: [2, 5], floor: s.y + 10 }); cam.shake(9, 260); snd('booster_umpf', .5, 1); });
  on('log:max_hp_increase', () => { if (!LETZTE || LETZTE[0] || T.film - LETZTE[3] > 9000) return; const [o, h, s] = LETZTE; LETZTE = null; schild_(o, h, s, '+100 HP', 2600); const l = hero(...LA); circle(l.x, l.foot, { r: 36, dur: 1200, ramp: RAMP.gold, n: 5, sp: 3 }); snd('buff', .7, 1); });   // Layn stärkt jede eigene Creature
  on('Z:pixmarck_hieb', () => { });
  for (const e of ['cpu_bark', 'hero_announcement', 'card_effect_flash', 'effect_source_glow', 'card_reveal', 'play_type_declaration']) film.sperre.add(e);
}
// Die Porträts über dem Balken sofort weg (vor Schnitten und Schlagbildern)
const leisteWeg = () => { for (const S of Object.values(SPIELER)) { S.zuletzt = null; S.ein = 0; } };
const NAMEN = ['NATHAN', 'DOM'];
const zug = function* (n) { const d = n % 2 === 0; yield* gelesen(); still(); leisteWeg(); yield* wechsel(null, n, d ? 1 : 0, { who: d ? 'dom' : 'nathan', s: 5, dy: 26, text: d ? "DOM'S TURN" : "NATHAN'S TURN", namen: NAMEN, blick: d ? 366 : 714 }); };
const N_red = function* (t, o) { yield* N2(t, o); yield* gelesen(); }, D_red = function* (t, o) { yield* D2(t, o); yield* gelesen(); };
// Hero vorstellen: Kamera hin, sein Name und sein Satz stehen genau so lange, wie er im Bild ist
function* heldSatz(h, n, r, rechts, wer, satz) { let aus = 0; look(h, 2.9, 0); look(h, 3.2, 5000, { e: 'l' }); const p = hero(...h); circle(p.x, p.foot, { r: 54, dur: 2600, ramp: r, n: 6, sp: 2 }); burst(p.x, p.y, { n: 60, ramp: r, v: [50, 240], up: 50 }); shock(p.x, p.foot, { r: 90, ramp: r, th: 9 }); snd('heavy_impact', .5, 1.1); snd('elem_wind', .4, 1.2);
  const f = FX.add('s', 1e6, (c, q, t) => { const e = E_.x(cl(t / 130)), w = txtW(n, 3) + 24, x = rechts ? lerp(-w, 110, e) : lerp(W, W - w - 110, e); box(c, x, 48, w, 30, dz('#000000', .85)); box(c, x, 48, 3, 30, r[2]); txt(c, n, x + 13, 43, 3, '#ffffff', { sh: r[4] }); }, { ui: true, z: 16 }); yield 250; yield* red(wer, satz, ''); yield* gelesen(); still(); f.dead = true; yield 200; }
const kanzler = () => { look(PX, 2.3, 600); const h = hero(...PX); circle(h.x, h.foot, { r: 52, dur: 2600, ramp: RAMP.stone, n: 6, sp: 2 }); snd('ability_activate', .8, .7); snd('heavy_impact', .6, .7, 200); };
// Zwei (oder drei) Creatures wechseln die Seite: jeder Flug hält die Partie an
const ueberlaufen = n => { for (let i = 0; i < n; i++) halte('film_umzug', function* (a) { yield* seitenwechsel(a, BLATT[a.cardName]); }); };
const ganzesFeld = (ms = 500) => lookAt(960, 505, 1.18, ms);   // etwas höher: Doms Creatures ganz im Bild
// Schnitt ins Publikum: dieselbe Menge auf demselben Platz, die Kiste steht leer da (die beiden sitzen am Tisch)
function* publikum(cam_, ids, szene) { yield* gelesen(); still(); leisteWeg(); const an = SPIELER_AN, vorn_ = cam_[2] > 1; SPIELER_AN = false; AR.an = true; AR.licht = 1; weltbuehne('trial_domes_plaza', platz_().filter(f => f.id !== 'nathan' && f.id !== 'dom').map(f => vorn_ && f.id === 'rana' ? { ...f, x: 232, y: 322 } : vorn_ && f.id === 'tomi' ? { ...f, x: 274, y: 324 } : f), cam_); fokus(...ids); snd('booster_card_whoosh', .4, 1.3); yield 260; yield* szene(); yield* gelesen(); still(); yield 220; ruhe(); FAHRT++; KAM++; AR.an = false; AR.fig = []; AR.davor = null; AR.welt = false; leisteWeg(); SPIELER_AN = an; }
const RECHTS = [500, 262, 2], VORN = [190, 262, 2], MITTE = [330, 262, 2];
const alleHuepfen = n => { for (const f of AR.fig) if (f.id && !f.sitz) hoch(f.id, n); };
function* nahNathan(ramp, reden, vor = 0) { yield* gelesen(); still(); AR.an = true; SPIELER_AN = false; leisteWeg(); nah('nathan', '', { s: 13, dy: 10, ramp }); if (vor) yield vor; for (const t of reden) yield* N2(t); yield* gelesen(); still(); nah(null); AR.an = false; SPIELER_AN = true; }
// Ein Counselor schlägt zu: Schlagbild mit der Rechnung, dann der Treffer
function* schlag(sheet, name, sub, id, { ramp, dir, s = 3, dy = 6, ziel, wer = null, hold = 900, letzter = false, tail = 800 }) { yield* gelesen(); still(); leisteWeg(); cutin({ who: sheet, sub, name, ramp, dir, dur: 1900, s, dy }); yield 1800; look(ziel, 1.7, 350); mode(.15, .55, 200);
  if (wer) halte('log:hero_ko', function* () { yield* faellt(ziel, { z: 2.4, wortKo: letzter ? null : 'KO!', hold }); if (letzter) { word('KO!', { y: 176, s: 20, ramp: RAMP.fire, dur: 1500 }); snd('explosion_big', 1, .6); yield 1300; } }, a => a.hero === wer); yield* play(id, { rate: .85, tail }); mode(.45, .95, 600); }
// Pixmarcks zweiter Effekt, von Nathan gewählt: 50 Schaden je Creature
const eisenfaust = (ziel, blatt, rest) => { halte('Z:pixmarck_hieb', function* () { yield* gelesen(); still(); leisteWeg(); cutin({ who: blatt, sub: '3 CREATURES x 50', name: '150 DAMAGE!', ramp: RAMP.gold, dir: 1, dur: 1700, s: 4, dy: 8 }); yield 1600; look(ziel, 1.8, 300); yield 250; }); once('log:damage', () => { const h = hero(...ziel); kracht(h.x, h.y, { r: 26 }); cam.shake(18, 360); snd('heavy_impact', 1, .9); go(function* () { yield 500; hpZeigen([[ziel, rest, RAMP.stone]], 2600); }); }); };

function* vorstellung() {
  lookAt(960, 540, 1.18, 0); T.bg = 0; black(0, 1); mode(1, 1, 900); snd('ddg_manifest', .7, 1); snd('booster_buildup', .6, 1.2); FX.add('s', 1100, (c, p, t) => { const y = lerp(0, H, E_.s(p)); box(c, 0, y, W, H - y, '#000000'); for (const [h, f] of [[30, dz(RAMP.gold[3], .4)], [12, dz(RAMP.gold[2], .8)], [3, '#ffffff']]) box(c, 0, y - h / 2, W, h, f); for (let i = 0; i < 40; i++) box(c, (i * 37 + t) % W, y - ri(0, 50), 1, ri(2, 9), RAMP.gold[1]); }, { ui: true, z: 6 }); yield 1300; SPIELER_AN = true;
  yield* heldSatz(TX, 'THARX', RAMP.gold, 0, 'nathan', "*Tharx* draws me a card for every Creature that's *STAYED* with me!"); yield* heldSatz(LA, 'LAYN', RAMP.gold, 0, 'nathan', '*Layn* gives every Creature I summon *100 extra HP!*'); yield* heldSatz(MZ, 'MIZUNE', RAMP.gold, 0, 'nathan', 'And *Mizune* knows *Summoning Magic.* Somebody has to!');
  yield* heldSatz(JU, 'JUNSHI', RAMP.stone, 1, 'dom', '*Junshi.* My Spells grow easier with every Creature I control.'); yield* heldSatz(KA, 'KASPEROV', RAMP.stone, 1, 'dom', '*Kasperov.* He turns Pawns into better pieces.'); yield* heldSatz(PX, 'VON PIXMARCK', RAMP.stone, 1, 'dom', '*Von Pixmarck.* He rewards *patience.*');
  wide(500); yield* N_red("I don't *HAVE* any patience!"); yield* D_red('I had noticed.'); still(); yield 200;
}
// ── Zug 1: der Kriegsrat ──
function* zug1() {
  yield* zug(1); handUnten(700); mode(.6, .95, 600); yield* N_red("*Summoning Magic* for Mizune! That's level *two* now. Two means the big ones can come!"); yield* play('t1.lege.Summoning Magic.2', { tail: 500 });
  yield* zeig(CHOR, 0, [['nathan', "The *Harpyformer Choir!* You can't have a war without a CHOIR!"], ['nathan', "If they're my *first* Creature this turn, they're *FREE!* Like the bread at a restaurant!"]]); zuSlot(0, 1, 0, 2, 500);
  halte('deck_search_add', function* (a) { still(); yield 900; yield* N_red('And when they show up, they fetch me another *Summoning Magic!*'); still(); handUnten(400); yield* fund(a.cardName, 0, { titel: 'THE CHOIR FOUND', dur: 1300 }); zuSlot(0, 1, 0, 2, 400); yield 300; });
  halte('log:max_hp_increase', function* () { yield 300; yield* N_red("And there's *Layn!* The Choir's got 50 HP, plus 100. That's *150!*"); still(); }); yield* play('t1.kreatur.' + CHOR, { rate: .9, tail: 500 }); wide(500); yield* play('t1.phase.3');
  yield* N_red("See, my deck's *six War Counselors* who argue until somebody wins."); yield* N_red("It's basically *Thanksgiving.*"); yield* zeig(HARP, 0, [['nathan', "This is *Harpthenean!* She does the money, and she's MAD about it!"], ['nathan', 'Once a turn she hits for *FIVE TIMES* my gold!']]); zuSlot(0, 2, 0, 2, 500); yield* play('t1.kreatur.' + HARP, { tail: 1500 });
  wide(600); yield* N_red("She can't swing the turn she shows up, though. And that was my one *Action.*"); yield* D_red('Five times your gold, up to 300 damage. I am familiar with her.'); yield* N_red('You *KNOW* my Counselors?!'); yield* D_red("I know everybody's Counselors."); yield* play('t1.phase.4');
  yield* zeig(KRIEG, 0, [['nathan', "Last one! *War Chest!* 15 gold for every Counselor I've got!"]]); lookAt(960, 640, 1.3, 400); yield* play('t1.artefakt.' + KRIEG, { rate: .9, tail: 900 }); yield* N_red("One Counselor, 15 gold. That makes *19!* Beat THAT!"); yield* D_red('Noted.'); still();
}
// ── Zug 2: Dom tut nichts ──
function* zug2() {
  musik(null, { fo: .6 }); yield* zug(2); handOben(600); yield* play('t1.ende', { rate: 1.1, tail: 1100 }); musik('bgm_score_bibliothek', { fi: 1.5, g: .3 }); yield 1100; yield* D_red('I end my turn.'); still(); yield 700;
  yield* publikum(TOTALE, [], function* () { fokus(); rufe([['mikoto', 'Is he allowed to do that?', 1, 344, 140, 200], ['jessica', 'HUH?', 2, 540, 110, 500], ['inya', 'That was IT?', 2, 110, 120, 800], ['ed', 'Is he all right?', 1, 180, 92, 1300], ['junho', 'Wait. WHAT?', 1, 380, 100, 1600]], 1900); yield 3700; });
  wide(400); yield* N_red("... You didn't *DO* anything!"); yield* D_red('Correct. I am collecting *data.*'); yield* D_red('I would like to see how fast you are when nobody is in your way.'); yield* N_red("I'm *REALLY* fast!"); yield* D_red('Then please. Do not let me keep you.'); still();
  // Von Pixmarck hebt die Hand, zwei Creatures leuchten auf. Dom winkt ab
  halte('card_reveal', function* () { kanzler(); yield 1500; lookAt(960, 600, 1.3, 600); yield 600; const aus = feldrahmen([[0, 1, 0], [0, 2, 0]], RAMP.stone); yield 1700; yield* D_red('Not yet, Chancellor.'); aus(); still(); yield 500;
    yield* publikum(RECHTS, ['magnus', 'livvie', 'gideon', 'freya'], function* () { schau_(['livvie', 'freya'], 'magnus'); yield* R_('magnus', "Wait. That's *Von Pixmarck.*"); yield* R_('livvie', 'What does he do?'); dreh('magnus', 1); yield* R_('magnus', 'If you dealt no damage all turn, you may take *two Creatures.* For *good.*'); yield* pause(400); yield* R_('livvie', "So he could've had *both.*"); yield* R_('magnus', 'He said ... *no.*'); yield* pause(500); });
    yield* publikum(VORN, ['rana', 'dexter'], function* () { schau_(['rana'], 'dexter'); yield* R_('dexter', "That's ... nice of him?"); yield* R_('rana', "He's not being nice."); dreh('rana', 0); yield* R_('rana', "He's *waiting.*"); yield* pause(500); }); wide(300); yield 300; }, a => a.cardName === N_.px);
  halte('log:turn_start', function* () { musik('bgm_theme_warcounselors', { off: 24, fi: .3, fo: .4, g: .5 }); yield* zug(3); handUnten(500); mode(.45, .95, 500); yield 300; }); yield* play('t2.ende', { tail: 700 });
}
// Tharx zieht: erst die Creatures zeigen, die geblieben sind, dann die Karten
function* tharx(id, L, saetze) { look(TX, 2, 500); yield 500; yield* N_red(saetze[0]); lookAt(960, 760, 1.35, 500); yield 400; const aus = feldrahmen(L, RAMP.gold); yield 500; yield* N_red(saetze[1]); aus(); still(); handUnten(500); yield 400; yield* play(id, { rate: .8, tail: 900 }); }
// ── Zug 3: der große Moment ──
function* zug3() {
  yield* tharx('t3.held.Tharx', [[0, 1, 0], [0, 2, 0]], ['*Tharx*, the Never-Losing General! He *never* loses! It\'s right there in the *NAME!*', 'The Choir stayed, Harpthenean stayed. Two Creatures, *two cards!*']); yield* N_red('*Summoning Magic* on Layn, so he can bring people too!'); yield* play('t3.lege.Summoning Magic.1', { tail: 400 }); yield* play('t3.phase.3');
  yield* zeig(MINO, 0, [['nathan', '*Minocrete!* He repeats everything the others say, but *LOUDER!*'], ['nathan', 'That means *DOUBLE* damage for my other Counselors!']]); zuSlot(0, 2, 1, 2, 500); yield* play('t3.kreatur.' + MINO, { tail: 1300 }); yield* play('t3.phase.4');
  yield* zeig(KRIEG, 0, [['nathan', "Another *War Chest!* Two Counselors, that's *30* gold!"]]); lookAt(960, 640, 1.3, 400); yield* play('t3.artefakt.' + KRIEG, { rate: .9, tail: 900 }); yield* N_red("I got *53!* Times five is 265! Times *TWO* is ... is ..."); yield* D_red('530. But she stops at *300.*'); still(); look(KA, 2.3, 700); hpZeigen([[KA, 300, RAMP.stone]], 5200); yield 900; yield* N_red("Your *KING'S* got 300!"); still(); yield 300;
  yield* nahNathan(RAMP.gold, ['*HARPTHENEAN!* Tell him what he *OWES!*']); yield* schlag(BLATT[HARP], 'HARPTHENEAN!', '53 GOLD x 5 x 2, MAX. 300', 't3.effekt.' + HARP, { ramp: RAMP.gold, dir: 1, ziel: KA, wer: N_.ka, hold: 1100, tail: 900 });
  yield* publikum(TOTALE, [], function* () { fokus(); alleHuepfen(5); rufe([['inya', 'YES!', 3, 100, 100, 0], ['branden', 'WHOA!', 2, 346, 120, 200], ['trixie', "He's ever so good!", 1, 220, 150, 450], ['marit', 'BRAVO!', 2, 270, 90, 650], ['sunny', 'NICE one, mate!', 1, 160, 74, 900], ['victoria', 'My word!', 1, 590, 130, 1100], ['baylee', 'Yup.', 2, 60, 150, 1500], ['hedda', 'POWER to the people!', 1, 530, 96, 1700]], 2200); yield 4600; });
  wide(400); yield* N_red("I took your *KING!* That's *CHECKMATE!*"); yield* D_red('That is a different game.'); still();
  yield* publikum(RECHTS, ['magnus', 'gideon', 'livvie'], function* () { yield* R_('magnus', 'Kasperov is the *center* of that deck. It cannot function without him.'); dreh('gideon', 7); yield* R_('gideon', 'And yet he has not stopped *smiling.*'); yield* pause(400); });
  yield* einschub('dom', '', [['dom', '300 on turn three. *Noted.*']], { s: 12, dy: 4, vor: 1300, nach: 700, ramp: RAMP.stone }); yield* N_red("Your turn! If you even *WANT* one!"); still();
}
// ── Zug 4: „Thank you. I have enough.“ ──
const PIXWAHL = a => a.cardName === N_.px;
function* zug4() {
  musik(null, { fo: .5 }); yield* zug(4); handOben(500); mode(.4, .95, 400); yield* play('t3.ende', { rate: 1.1, tail: 1100 }); yield 400; yield* D2('Thank you. I have enough.', { rest: 300 }); musik('bgm_theme_chess', { fi: .1, g: .5 }); yield* N_red('Enough *WHAT?*'); yield* D_red('Data.');
  yield* zeig(TRUHE, 1, [['dom', 'Two *Treasure Chests.* Ten gold each.']]); lookAt(960, 440, 1.3, 400); yield* play('t4.artefakt.' + TRUHE, { tail: 350 }); yield* play('t4.artefakt.' + TRUHE + '#2', { tail: 500 }); handOben(400); yield* D_red('*Magic Arts* for Junshi. He will need it later.'); yield* play('t4.lege.Magic Arts.0', { tail: 400 }); yield* play('t4.phase.3');
  yield* zeig(PAWN, 1, [['dom', 'And one *Pawn.* That is my Action.']]); zuSlot(1, 0, 1, 2.1, 450); yield* play('t4.kreatur.' + PAWN, { tail: 900 }); wide(600); yield* N_red("That's *IT?* One little Pawn? He's got *ONE* health!"); yield* D_red('He is not here to fight.'); yield* D_red('I end my turn. And I have dealt no damage.'); still(); yield 300;
  halte('card_reveal', function* () { kanzler(); yield 1500; ganzesFeld(600); yield 600; const aus = feldrahmen([[0, 2, 0], [0, 2, 1]], RAMP.stone); yield 1500; yield* D_red('*Now*, Chancellor.'); still(); aus(); word('DRAFTED', { y: 150, s: 9, ramp: RAMP.stone, dur: 1300 }); snd('heavy_impact', 1, .6); cam.shake(18, 400); yield 1000; }, PIXWAHL);
  ueberlaufen(2); halte('log:pixmarck_control', function* () { yield 400; lookAt(960, 330, 1.5, 700); yield 600; yield* N_red('*HEY!* Those are *MY* Counselors!'); yield* D_red('They were.', { rest: 300 }); still();
    yield* publikum(RECHTS, ['magnus', 'livvie', 'gideon'], function* () { yield* R_('magnus', 'Both. He took *both.*'); schau_(['livvie'], 'magnus'); yield* R_('livvie', 'He waited until there was something *worth* taking.'); yield* pause(500); }); });
  halte('log:turn_start', function* () { yield* zug(5); handUnten(500); mode(.45, .95, 500); yield 300; }); yield* play('t4.ende', { rate: .9, tail: 900 });
}
// ── Zug 5: Nathan holt beide zurück. Das ist richtig, und Dom hat damit gerechnet ──
function* zug5() {
  yield* tharx('t5.held.Tharx', [[0, 1, 0]], ['*Tharx!* Cards! Who stayed with me?', "... Just the Choir. That's *one* card."]); yield* N_red("*Summoning Magic*, level two on Layn!"); yield* play('t5.lege.Summoning Magic.1', { tail: 400 });
  zuSlot(0, 1, 1, 1.9, 400); yield* N_red("Another *Choir!* First Creature of the turn, so they're *free* again!"); yield* play('t5.kreatur.' + CHOR, { tail: 1300 }); yield* play('t5.phase.3');
  yield* zeig(CYK, 0, [['nathan', '*Cykyran!* He hits as hard as one of my Heroes!'], ['nathan', 'And with *THREE* Counselors, he makes their Attack *double!*']]); zuSlot(0, 2, 0, 2, 450); yield* play('t5.kreatur.' + CYK, { tail: 1300 }); wide(500); yield* N_red("Only I've got *ONE* now. And he can't swing yet. So ... I'm done."); still();
  yield* publikum(RECHTS, ['livvie', 'magnus'], function* () { schau_(['magnus'], 'livvie'); hoch('livvie', 2); yield* R_('livvie', '*Nathan!* Read Von Pixmarck! It works for *either* player!'); dreh('magnus', 0); yield* R_('magnus', 'You dealt no damage either! So *you* may take two!'); hoch('livvie', 3); yield* R_('livvie', 'Take them *BACK!*'); yield* pause(200); });
  halte('card_reveal', function* () { yield* nahNathan(RAMP.gold, ['I can *DO* that?!'], 700); ganzesFeld(0); yield 300; musik('bgm_theme_warcounselors', { off: 24, fi: .05, fo: .2, g: .52 }); const aus = feldrahmen([[1, 0, 0], [1, 0, 2]], RAMP.gold); yield 900; yield* N_red('*COUNSELORS!* Get back HERE!'); still(); aus(); }, PIXWAHL);
  ueberlaufen(2); halte('log:pixmarck_control', function* () { yield 300; yield* N_red("*HA!* The Council's back *TOGETHER!*"); still(); yield* publikum(TOTALE, [], function* () { fokus(); alleHuepfen(4); rufe([['inya', 'YEEES!', 3, 100, 96, 0], ['magnus', 'CORRECT!', 2, 430, 142, 200], ['branden', 'GO NATHAN!', 2, 330, 84, 450], ['marit', 'ENCORE!', 2, 262, 114, 750], ['baylee', 'Yup!', 2, 60, 146, 1100]], 1900); yield 2900; });
    ganzesFeld(0); yield* D_red('That was the *correct* play.'); yield* N2('*RIGHT?!*'); yield* gelesen(); musik(null, { fo: .1 }); yield* D_red('I was *counting* on it.', { rest: 700 }); still(); yield 400; });
  halte('log:turn_start', function* () { yield* zug(6); handOben(500); mode(.4, .95, 400); yield 300; }); yield* play('t5.ende', { rate: .9, tail: 800 });
}
// ── Zug 6: Zugzwang ──
function* zug6() {
  musik('bgm_theme_chess', { off: 20, fi: .1, g: .54 }); yield* D_red('Another *Treasure Chest.* Ten gold.'); lookAt(960, 440, 1.3, 400); yield* play('t6.artefakt.' + TRUHE, { tail: 500 }); yield* play('t6.phase.3');
  yield* zeig(BRETT, 1, [['dom', '*Board of Kings.* I have held it since my very first turn.'], ['dom', 'While a weaker piece stands *next* to my Creatures, nobody may touch them.'], ['nathan', '... What does THAT mean?'], ['dom', 'You will see.']]);
  halte('area_descend', function* () { ganzesFeld(300); mode(1, .8, 300); flash(RAMP.stone[1], 300); cam.shake(24, 1400); snd('pull_reveal', 1, .7); snd('explosion_big', .5, .6); }); yield* play('t6.spell.' + BRETT, { rate: .9, tail: 700 }); mode(.55, .95, 600);
  yield* zeig(PAWN, 1, [['dom', 'With the Board in play, my next *Pawn* is free.']]); zuSlot(1, 2, 1, 2.1, 450); yield* play('t6.kreatur.' + PAWN, { tail: 900 });
  look(PX, 2.2, 500); yield* D_red('*Diplomacy.* For ten gold, I may take *one* more.'); still(); ganzesFeld(500); yield 500; { const aus = feldrahmen([[0, 2, 0]], RAMP.stone); yield 1300; aus(); } ueberlaufen(1); yield* play('t6.ability.Diplomacy', { rate: .9, tail: 900 }); yield* N_red("*CYKYRAN?!* He only just GOT here!"); yield* D_red('He is very welcome.'); yield* D_red('I end my turn. And again, I have dealt no damage.'); still();
  halte('card_reveal', function* () { kanzler(); yield 1200; ganzesFeld(600); yield 500; const aus = feldrahmen([[0, 0, 0], [0, 0, 1]], RAMP.stone); yield 900; yield* N_red('No. No no no. Not *AGAIN!*'); yield* D_red('If you please, Chancellor.'); still(); aus(); word('DRAFTED', { y: 150, s: 9, ramp: RAMP.stone, dur: 1300 }); snd('heavy_impact', 1, .6); cam.shake(18, 400); yield 900; }, PIXWAHL);
  ueberlaufen(2); halte('log:pixmarck_control', function* () { yield 400; lookAt(960, 330, 1.5, 700); yield 600; let aus = feldrahmen([[1, 0, 1], [1, 2, 1]], RAMP.water); yield 500; yield* D_red('Now look at the *Pawns.* They stand right between your Counselors.'); aus(); aus = feldrahmen([[1, 0, 0], [1, 0, 2], [1, 2, 0]], RAMP.blood); yield* D_red('So this time, nobody takes them back.', { rest: 400 }); aus(); still();
    yield* publikum(RECHTS, ['magnus', 'livvie', 'gideon'], function* () { yield* R_('magnus', "All *three.* And he can't even *choose* them anymore."); schau_(['livvie'], 'magnus'); yield* R_('livvie', 'So what does Nathan have left?'); yield* pause(500); yield* R_('magnus', '... A choir.'); yield* pause(500); });
    yield* publikum(VORN, ['rana', 'dexter'], function* () { yield* R_('dexter', 'But Nathan did everything *right.*'); yield* R_('rana', 'Yeah. That\'s how good that guy is.'); yield* pause(500); }); });
  halte('log:turn_start', function* () { yield* zug(7); handUnten(500); mode(.45, .95, 500); yield 300; }); yield* play('t6.ende', { rate: .9, tail: 800 });
}
// ── Zug 7: Nathan schlägt zu, mit allem, was er noch hat ──
function* zug7() {
  yield* tharx('t7.held.Tharx', [[0, 1, 0], [0, 1, 1]], ['Okay. Okay! *Tharx!* Who\'s still here?', 'The Choir. And ... the other Choir. *Two* cards!']); yield* play('t7.phase.3');
  yield* zeig(THEB, 0, [['nathan', '*Thebinxan!* She makes you guess a card. Guess *WRONG*, and your whole side gets hurt!']]); zuSlot(0, 2, 0, 2, 450); yield* play('t7.kreatur.' + THEB, { tail: 1300 }); wide(500); yield* N_red("She needs a turn first. But I'm not done! If I can't *TAKE* anybody ..."); yield* N_red("... I'll *HIT* you! Von Pixmarck's other trick! 50 damage for every Creature!"); yield* D_red('Please do.'); still();
  eisenfaust(JU, 'tharx-the-never-losing-general', 250); halte('log:turn_start', function* () { yield 1200; yield* N_red('*HA!* I bet you FELT that!'); yield* D_red('Junshi has 250 left.'); yield* D_red('That is *249* more than he needs.', { rest: 300 }); still();
    yield* publikum(VORN, ['inya', 'trixie', 'dexter'], function* () { hoch('inya', 2); yield* R_('inya', 'Come ON, Nathan! Hit him *HARDER!*'); yield* R_('dexter', '... With *what?*'); yield* pause(500); }); yield* zug(8); handOben(500); mode(.35, .95, 400); yield 300; }); yield* play('t7.ende', { rate: .85, tail: 800 });
}
// ── Zug 8: Nathans eigenes Deck gegen Nathan ──
function* zug8() {
  yield 200; yield* play('t8.phase.3'); yield* zeig(CUTE, 1, [['dom', '*Cute Conversion.* This one, too, I have held since my first turn.']], { ramp: RAMP.pink });
  yield* publikum(VORN, ['marit', 'trixie'], function* () { hoch('marit', 3); yield* R_('marit', 'He plays *CUTE* cards?!'); yield* R_('marit', 'Cute cards are *MY* thing!'); yield* pause(200); }); ganzesFeld(0); mode(.3, .9, 300); yield* D_red('It is efficient.'); yield* D_red('For this turn, *everyone* you have left works for me as well.'); still();
  once('Z:cute_hearts', () => { flash(RAMP.pink[2], 260, { max: .7 }); snd('elem_dark', .8, 1.2); snd('pull_swell', .8, .8); cam.shake(12, 900); }); yield* play('t8.spell.' + CUTE, { rate: .7, tail: 900 }); yield* N_red("... That's *everybody.* That's all of them."); yield* D_red('Yes. They are *very* good.'); still(); yield* play('t8.phase.4');
  zuSlot(0, 2, 0, 2, 600); yield* D_red('*Thebinxan* asks you a question. What *type* of card is on top of my deck?'); still(); yield 600; yield* N_red("... Artifact? It's always a *chest!*"); still(); yield 400;
  halte('deck_search_add', function* () { handOben(400); yield* fund(ROOK, 1, { titel: 'IT IS A ROOK', dur: 1700, ramp: RAMP.stone }); yield* D_red('A *Rook.* That is a Creature.'); yield* D_red('So 50 damage to each of you. And *Minocrete* doubles it.'); still(); lookAt(960, 620, 1.3, 400); mode(.15, .6, 300); }, a => a.cardName === ROOK); yield* play('t8.effekt.' + THEB, { rate: .8, tail: 900 }); hpZeigen([[TX, 350], [LA, 450], [MZ, 300]], 2600); yield 2200; mode(.45, .95, 400);
  yield* D_red('*Harpthenean.* 36 gold. Exactly 300, the way you taught me.'); yield* schlag(BLATT[HARP], 'HARPTHENEAN', '36 GOLD x 5 x 2, MAX. 300', 't8.effekt.' + HARP, { ramp: RAMP.stone, dir: -1, ziel: MZ, wer: N_.mz, hold: 800 }); wide(500);
  yield* D_red("*Cykyran* hits with Von Pixmarck's Attack. 60, doubled, and doubled *again.*"); yield* schlag(BLATT[CYK], 'CYKYRAN', '60 ATTACK x 2 x 2 = 240', 't8.effekt.' + CYK, { ramp: RAMP.stone, dir: -1, ziel: TX, s: 4, dy: 8 }); hpZeigen([[TX, 110]], 2000); yield 1300; wide(500);
  yield* D_red('And *Minocrete* repeats all the damage Tharx took this turn.'); yield* schlag(BLATT[MINO], 'MINOCRETE', 'REPEATS 100 + 240 = 340', 't8.effekt.' + MINO, { ramp: RAMP.stone, dir: -1, ziel: TX, wer: N_.tx, hold: 1300 }); still(); wide(500); yield 900; musik(null, { fo: 1.5 }); yield* N_red("... But it's right there in the *name.*", { rest: 500 }); still();
  yield* publikum(RECHTS, ['magnus', 'livvie', 'gideon'], function* () { yield 500; yield* R_('livvie', 'He beat Nathan ... with *Nathan.*'); yield* R_('magnus', 'He has not lost a *single* card he cared about since turn four.'); yield* pause(500); });
  ganzesFeld(0); yield* D_red('My turn is over. You may stop here, if you wish. There is no shame in it.'); yield* nahNathan(RAMP.gold, ['*NOPE!*', "I still got *LAYN!* You gotta *FINISH* it!"], 1500); yield* D_red('... Very well.'); still(); halte('log:turn_start', function* () { yield* zug(9); handUnten(500); mode(.45, .95, 400); }); yield* play('t8.ende', { rate: 1.1, tail: 900 });
}
// ── Zug 9: Dom weiß sogar, was auf Nathans Deck liegt ──
function* zug9() {
  zuSlot(0, 2, 0, 2, 500); yield* N_red("*Thebinxan's* back! Now YOU guess! What's on top of *MY* deck?"); yield* D_red('An *Ability.* Summoning Magic, I believe.'); still(); yield 400;
  halte('deck_search_add', function* (a) { handUnten(400); yield* fund(a.cardName, 0, { titel: 'IT IS SUMMONING MAGIC', dur: 1700 }); yield* N_red('*HOW?!*'); yield* D_red('You have *ten* of them.', { rest: 300 }); still(); }); yield* play('t9.effekt.' + THEB, { rate: 1, tail: 400 });
  wide(400); yield* N_red('*FINE!* Three Creatures, 150! On *PIXMARCK!*'); still(); eisenfaust(PX, 'layn-defender-of-deri', 250); halte('log:turn_start', function* () { yield 1300; yield* D_red('Thank you for the game, Nathan.'); yield* zug(10); handOben(500); mode(.35, .95, 400); }); yield* play('t9.ende', { rate: 1.1, tail: 900 });
}
// ── Zug 10: Schachmatt ──
function* zug10() {
  yield 300; yield* D_red('*Harpthenean.* 300, on Layn.'); yield* schlag(BLATT[HARP], 'HARPTHENEAN', '40 GOLD x 5 x 2, MAX. 300', 't10.effekt.' + HARP, { ramp: RAMP.stone, dir: -1, ziel: LA }); hpZeigen([[LA, 150]], 1600); yield 900; yield* D_red('*Minocrete.* The same again.'); yield* schlag(BLATT[MINO], 'MINOCRETE', 'REPEATS THE DAMAGE: 300', 't10.effekt.' + MINO, { ramp: RAMP.stone, dir: -1, ziel: LA, wer: N_.la, hold: 900, letzter: true });
  // Kein Tusch: Nathans drei Counselors stehen auf Doms Seite, zwischen den Pawns
  still(); leisteWeg(); mode(.5, .95, 800); lookAt(960, 330, 1.5, 1800); yield 2400; yield* D_red('*Now* it is checkmate.', { rest: 900 }); still(); leisteWeg(); yield 500; yield* publikum(TOTALE, [], function* () { fokus(); yield 2200; }); black(1, 900); yield 1100;
}
