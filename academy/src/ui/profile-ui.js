// Menüpunkt mit dem Vornamen des Spielers: Avatar (zugleich die Figur auf der Karte), Name, Steckbrief,
// allgemeiner Ruf, Karten und Duelle, offene Versprechen, was heute noch ansteht, Pippas Fotos.
// Läuft nach _tail.html (nutzt S, $, esc, PN, LN, met, shownName, aliasName, affection, stageOf, mutate, CMAP, DECKCOUNT).
(function () {
  'use strict';
  // ── Die Spielerfigur ──
  // Auf der Karte: das Charset aus clothes.js (acht Blickrichtungen, mit der getragenen Kleidung; window.PPClothes.sheet()).
  // Bis es geladen ist (und als Rückfall): assets/sprites/rowan.png bzw. nach der Jackenausgabe rowan_jacket.png, sonst
  // Bis dahin ein gezeichneter Platzhalter (16 × 26, Umriss automatisch): erst ohne Jacke (graues T-Shirt, kurze Ärmel; bei Sonne
  // trägt niemand eine Regenjacke, und Freddie nennt ihn „Jacketless“), nach der Ausgabe die rote Jacke mit grauem Kragen.
  const SKIN = ['#e2b48a', '#c08a5e'], HAIR = ['#6b4226', '#4a2c18'];
  const SW = 16, SH = 26;   // Größe der Figur (W ist die Welt der Geschichte)
  const jacketIssued = () => !!(S && (S.flags.jacket_issued || (S.scenesDone && S.scenesDone.quad_jacket)));

  function grid(jacketRed) {
    const g = Array.from({ length: SH }, () => Array(SW).fill(null));
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < SW && y < SH) g[y][x] = c; };
    const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
    const sk = SKIN, hr = HAIR;
    const jk = jacketRed ? ['#b8342c', '#86201c'] : ['#4a7ca8', '#335a7c'], col = jacketRed ? '#a8acb8' : '#335a7c';
    // Beine und Schuhe
    rect(5, 21, 6, 23, '#3a3a4c'); rect(9, 21, 10, 23, '#3a3a4c'); rect(4, 24, 6, 24, '#22202a'); rect(9, 24, 11, 24, '#22202a');
    if (jacketRed) {
      // Jacke, Hemd, Kragen, Hände
      rect(3, 13, 12, 21, jk[0]); rect(11, 14, 12, 21, jk[1]); rect(3, 21, 12, 21, jk[1]);
      rect(7, 13, 8, 17, '#f0f0f0'); set(6, 13, col); set(9, 13, col); set(5, 13, col); set(10, 13, col); set(6, 14, col); set(9, 14, col);
      rect(7, 18, 8, 20, jk[1]);
      rect(2, 15, 2, 19, jk[0]); rect(13, 15, 13, 19, jk[1]); set(2, 20, sk[0]); set(13, 20, sk[1]);
    } else {
      // Graues T-Shirt mit kurzen Ärmeln, nackte Unterarme, Hose bis zur Hüfte
      const tee = ['#808898', '#59606e'];
      rect(3, 13, 12, 19, tee[0]); rect(11, 14, 12, 19, tee[1]); rect(3, 19, 12, 19, tee[1]);
      rect(6, 13, 9, 13, tee[1]);                                   // Halsausschnitt
      rect(2, 14, 2, 15, tee[0]); rect(13, 14, 13, 15, tee[1]);     // Ärmel
      rect(2, 16, 2, 19, sk[0]); rect(13, 16, 13, 19, sk[1]); set(2, 20, sk[0]); set(13, 20, sk[1]);
      rect(3, 20, 12, 21, '#3e3e51');
    }
    // Kopf, Hals, Augen
    rect(4, 4, 11, 11, sk[0]); rect(10, 5, 11, 11, sk[1]); rect(7, 12, 8, 12, sk[1]);
    set(6, 8, '#1c1824'); set(9, 8, '#1c1824'); set(6, 9, '#1c1824'); set(9, 9, '#1c1824'); set(7, 11, sk[1]); set(8, 11, sk[1]);
    // Haare
    const h = (x0, y0, x1, y1) => rect(x0, y0, x1, y1, hr[0]), hs = (x0, y0, x1, y1) => rect(x0, y0, x1, y1, hr[1]);
    h(4, 3, 11, 5); h(4, 6, 5, 6); h(10, 6, 11, 6); h(4, 7, 4, 8); h(11, 7, 11, 8); hs(10, 3, 11, 5);
    // Umriss
    const out = g.map(r => r.slice());
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (!g[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b] && g[y + b][x + a])) out[y][x] = '#141020';
    return out;
  }
  // Leinwand in Pixelgröße (für die Karte) oder ganzzahlig vergrößert (für das Menü)
  const FILE = {}; for (const [k, f] of [['plain', 'rowan'], ['jacket', 'rowan_jacket']]) { const im = new Image(); im.onload = () => { FILE[k] = im; heroKey = ''; syncHero(); }; im.src = 'assets/sprites/' + f + '.png'; }
  // sprite(scale, dir): eine Ansicht (0 = von vorn), mit Kleidung, sobald clothes.js bereit ist
  function sprite(scale, dir) {
    const C = window.PPClothes; if (C && C.ready) { const f = C.frame(dir || 0, scale || 1); if (f) return f; }
    const red = jacketIssued(), im = (red && FILE.jacket) || FILE.plain, c = document.createElement('canvas'), x = c.getContext('2d');
    if (im) { c.width = im.width * scale; c.height = im.height * scale; x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, c.width, c.height); }
    else { const g = grid(red); c.width = SW * scale; c.height = SH * scale; for (let y = 0; y < SH; y++) for (let i = 0; i < SW; i++) if (g[y][i]) { x.fillStyle = g[y][i]; x.fillRect(i * scale, y * scale, scale, scale); } }
    if (scale === 1) c.ppNative = true;
    return c;
  }
  window.playerSprite = sprite;
  // Die Figur auf der Karte: sobald die Karte steht, und wieder, wenn sich Aussehen oder Jacke ändern
  let heroKey = '';
  function syncHero() {
    if (!S || typeof CMAP === 'undefined' || !CMAP || !CMAP.setHero) return;
    const C = window.PPClothes, cs = C && C.ready ? C.sheet() : null;
    const k = cs ? C.key() : String(jacketIssued()) + !!FILE.plain + !!FILE.jacket; if (k === heroKey) return; heroKey = k;
    try { CMAP.setHero(cs || sprite(1)); } catch (e) {}
  }
  window.PPHeroSync = () => { heroKey = ''; syncHero(); };   // clothes.js: Aussehen geändert

  // ── Ruf: was über Rowan erzählt wird ──
  // Name oder Umschreibung („the boy with a rose“); cap: am Satzanfang groß
  const nm = (id, cap) => { if (met(id)) return shownName(id); let a = aliasName(id); if (/^(Boy|Girl|Man|Woman) /.test(a)) a = 'the ' + a.charAt(0).toLowerCase() + a.slice(1); return cap ? a.charAt(0).toUpperCase() + a.slice(1) : a; };
  function deeds() {
    const f = S.flags, d = [], add = (pts, text) => d.push({ pts, text });
    add(10, 'You came aboard as the Wildcard: one name on the passenger list, in ink.');
    if (f.told_wildcard || f.ship_knows_wildcard) add(10, 'By the time the ferry docked, everybody aboard knew who the Wildcard was.');
    // Nathans Herausforderung auf dem Vordeck (Tutorial-Duell, ferry_prologue)
    if (f.ferry_nathan_won) add(6 + (f.ferry_nathan_boast ? 3 : 0), 'You beat ' + nm('nathan') + ' on a box of life jackets, first thing in the morning. He has told everybody' + (f.ferry_nathan_boast ? ', and that you are taking challenges.' : '.'));
    if (f.ferry_nathan_lost) add(2 + (f.ferry_nathan_rematch ? 2 : 0), nm('nathan', 1) + ' beat you on a box of life jackets. He has told everybody' + (f.ferry_nathan_rematch ? ', and that you asked for a rematch on the spot.' : '.'));
    if (f.ferry_table_won) add(15, 'You beat ' + nm('gideon') + ' at the saloon table, in front of the whole room.');
    if (f.ferry_table_lost) add(5, 'You lost to ' + nm('gideon') + ' at the saloon table, and paid up.');
    if (f.carried_all_four) add(6, 'You carried all four of his cases up the hill in one go. People saw.');
    else if (f.carried_two_trips) add(3, 'You carried his cases up the hill, in two trips.');
    if (f.rowan_beat_inya) add(8, 'You beat ' + nm('inya') + ' at the card table.');
    if (f.rowan_lost_to_inya) add(4, nm('inya', 1) + ' beat you at the card table, and the room watched.');
    const pl = (typeof PLACEMENT === 'function' && S.vars && typeof S.vars.placement_wins === 'number') ? PLACEMENT(S) : null;
    if (pl) add([5, 8, 15, 22][pl.wins], 'You went ' + pl.rec + ' in the placement duels' + (pl.rana === 'won' ? ', beginning with a win over ' + nm('rana') : ', after ' + nm('rana') + ' took the first round') + '.');
    else if (f.placement_won) add(15, 'You won your placement duel against ' + nm('rana') + '.');
    else if (f.placement_lost) add(6, 'You lost your placement duel against ' + nm('rana') + ', and made her work for it.');
    for (const id of ['ashton', 'branden', 'georgie', 'magnus']) if (f['beat_' + id]) add(3, 'You beat ' + nm(id) + ' in a friendly duel.');
    return d;
  }
  const TIERS = [[20, 'A name in ink', 'Nobody knows much about you yet, except that you were not on the original list.'],
    [35, 'The Wildcard', 'People know the name and are waiting to see what it is worth.'],
    [55, 'Talked about', 'Your name comes up when people talk about the year.'],
    [75, 'Somebody to watch', 'People look up when you walk into a room with a deck box.'],
    [101, 'A fixture of the year', 'People measure themselves against you.']];
  function reputation() {
    const ds = deeds(), ids = Object.keys(DATA.people).filter(id => met(id)), avg = ids.length ? ids.reduce((a, id) => a + affection(id), 0) / ids.length : 0;
    const score = Math.min(100, Math.round(ds.reduce((a, x) => a + x.pts, 0) + Math.min(20, ids.length / 2) + avg / 5));
    const t = TIERS.find(t => score < t[0]) || TIERS[TIERS.length - 1];
    return { score, name: t[1], text: t[2], deeds: ds, ids };
  }

  // ── Versprechen: was Rowan zugesagt hat oder ihm zugesagt wurde ──
  const PROMISES = [
    ['eloise_time_promise', 'eloise_time_kept', (s) => 'You told ' + nm('eloise') + ' you would come and stand where you stood, so she can finish the painting.'],
    ['georgie_bench_promise', null, () => 'You will sit at the side for ' + nm('georgie') + "'s placement duel, not at the front."],
    ['mikoto_owed_nickname', null, () => 'You owe ' + nm('mikoto') + ' a nickname. He has a page for it.'],
    ['pippa_owes_portrait', null, () => nm('pippa', 1) + ' owes you a portrait of herself, on the island. You said you would hold her to it.'],
    ['pippa_photo_promised', 'pippa_photo_given', () => nm('pippa', 1) + ' promised you a good photograph by the end of the week.'],
    ['eberhart_shuffle_owed', null, () => nm('eberhart', 1) + ' will ask you about the shuffle: tomorrow, after supper.'],
    ['jessica_game_promised', null, () => nm('jessica', 1) + ' will send you a time and a place for a game, in writing. Be punctual.'],
    ['gideon_invited', null, () => 'You invited ' + nm('gideon') + ' to the cove. He is considering it.'],
    ['hana_checked_print', null, () => 'Sleeves by Friday, Ms. Kirishima says. It is not a penalty. It is a forecast.'],
  ];
  // ── Was heute noch ansteht (Ereignisse mit Uhrzeit) ──
  const COMING = { ferry_arrival: 'The ferry ties up at the pier (10:40).', placement_call: 'Placement duels for the Commons, three rounds, Trial Domes (13:30).', supper_call: 'Supper with the whole Commons, bungalow 1 (18:00).' };

  function draw(o) {
    const rep = reputation(), d = DECKCOUNT(S), red = jacketIssued(), lad = S.vars && S.vars.ladder;
    const duels = Object.entries(S.duels || {}), won = duels.filter(x => x[1] === 'won').length, lost = duels.length - won;
    const own = S.owned || {}, uniq = Object.keys(own).length, copies = Object.values(own).reduce((a, r) => a + Object.values(r).reduce((b, n) => b + n, 0), 0);
    const packs = (window.PPCards && window.PPCards.packCount) ? window.PPCards.packCount() : ((S.items && S.items['Booster Pack']) || 0), photos = (S.photos || []).filter(p => (p.who || []).indexOf('rowan') >= 0).length;
    const friends = rep.ids.filter(id => affection(id) > 50), warm = rep.ids.slice().sort((a, b) => affection(b) - affection(a)).slice(0, 3);
    let h = '<div><h2>' + esc(PN() + ' ' + LN()) + '</h2><div class="pf-top"><div id="pfAv"></div><div class="pf-facts">';
    h += '<div class="pf-sub">The Wildcard</div>';
    h += '<div>Commons · Bungalow 7 · ' + (red ? 'Competitive Play (red jacket, gray collar)' : 'No jacket yet (yours will be issued on arrival)') + '</div>';
    const CL = window.PPClothes; if (CL) { const wear = CL.outfit().map(CL.name); h += '<div>Wearing: ' + esc(wear.join(', ')) + ' <button class="sm" id="pfClothes">Clothes</button></div>'; }
    h += '<div>Online: <b>Best_Tarleinn</b>, top ten on the online ladder, winner of the Wildcard Qualifier</div>';
    h += '<div>Academy ladder: ' + (lad ? '<b>#' + lad + '</b> of 144' + (S.day === 1 ? ' (provisional; on the board from tomorrow morning)' : '') : 'unranked until the placement duels') + '</div>';
    h += '<div>Purse: <span class="ppc-coin">' + S.coins + ' SC</span>' + (packs ? ' · ' + packs + ' unopened booster' + (packs > 1 ? 's' : '') : '') + '</div>';
    h += '</div></div>';
    h += '<div class="hh">REPUTATION</div><div><b>' + esc(rep.name) + '</b> · ' + rep.score + '/100</div><div class="bar"><i style="width:' + rep.score + '%"></i></div><div class="note">' + esc(rep.text) + '</div>';
    h += rep.deeds.map(x => '<div class="pf-li">' + esc(sub(x.text)) + '</div>').join('');
    h += '<div class="note">You know ' + (rep.ids.length === 1 ? 'one person' : rep.ids.length + ' people') + ' by name' + (friends.length ? '; ' + friends.length + ' of them count you as a friend' : '') + '.'
      + (warm.length && affection(warm[0]) > 25 ? ' Warmest toward you: ' + warm.filter(id => affection(id) > 25).map(id => esc(nm(id))).join(', ') + '.' : '') + '</div>';
    h += '<div class="hh">CARDS AND DUELS</div><div>Deck: <b>' + esc(d.name || 'Gather That Storm!') + '</b> · ' + d.heroes + ' Heroes, ' + d.main + ' in the main deck' + (d.potions ? ', ' + d.potions + ' Potions' : '') + (d.allCommon ? ' · Common throughout' : '') + '</div>';
    h += '<div>Collection: ' + uniq + ' different cards, ' + copies + ' copies</div>';
    h += '<div>' + (duels.length ? 'Games face to face: ' + duels.length + ' (' + won + ' won, ' + lost + ' lost)' : 'You have never played anybody face to face. Not yet.') + '</div>';
    const open = PROMISES.filter(([f, done]) => S.flags[f] && !(done && S.flags[done])), kept = PROMISES.filter(([f, done]) => done && S.flags[f] && S.flags[done]);
    if (open.length || kept.length) h += '<div class="hh">PROMISES</div>' + open.map(p => '<div class="pf-li">' + esc(sub(p[2](S))) + '</div>').join('') + kept.map(p => '<div class="note">Kept: ' + esc(sub(p[2](S))) + '</div>').join('');
    const soon = ((W.events || []).filter(e => COMING[e.id] && (!e.day || e.day === S.day) && !(S.eventsDone && S.eventsDone[e.id]) && cmpTime(e.from, 0) > S.minutes)).sort((a, b) => cmpTime(a.from, 0) - cmpTime(b.from, 0));
    if (soon.length) h += '<div class="hh">STILL TO COME TODAY</div>' + soon.map(e => '<div class="pf-li">' + esc(COMING[e.id]) + '</div>').join('');
    if (photos && met('pippa')) h += '<div class="hh">ON FILM</div><div>' + esc(nm('pippa', 1)) + ' has you on film ' + (photos === 1 ? 'once' : photos + ' times') + '. Nobody will see it until the films are developed.</div>';
    h += '<p><button id="ovok">Close</button></p></div>';
    o.innerHTML = h;
    $('pfAv').append(sprite(6));
    if ($('pfClothes')) $('pfClothes').onclick = () => { if (window.openPockets) window.openPockets('clothes'); };
    $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
  }
  function openProfile() { if (!S) return; unlockAudio(); sfx('ui_prompt_open', .35); const o = $('overlay'); o.hidden = false; draw(o); }

  // ── Anbindung: Knopf mit dem Vornamen vorn in der Leiste, Stil, Figur auf der Karte ──
  const st = document.createElement('style');
  st.textContent = '.pf-top{display:flex;gap:20px;align-items:flex-start}#pfAv canvas{image-rendering:pixelated;display:block;background:#1d1a2c;box-shadow:0 0 0 2px #3a3554;padding:6px}.pf-facts>div{margin:2px 0}.pf-li{margin:3px 0}.pf-sub{font-family:var(--title);color:var(--gold);font-size:18px}'
    + '@media (max-width:560px){.pf-top{flex-direction:column}}';
  document.head.append(st);
  const btn = document.createElement('button'); btn.className = 'sm'; btn.id = 'bMe'; btn.onclick = openProfile;
  const people = $('bPeople'); people.parentNode.insertBefore(btn, people);
  const label = () => { btn.textContent = (S && PN()) || 'Dexter'; };
  // der Knopf trägt den Vornamen: bei jedem Neuzeichnen der Kopfleiste nachziehen (auch gleich nach dem Brief mit der Namenswahl)
  const baseTop = window.renderTop;
  window.renderTop = function () { const r = baseTop.apply(this, arguments); label(); return r; };
  const baseRefresh = window.refresh;
  window.refresh = function () { const r = baseRefresh.apply(this, arguments); label(); syncHero(); return r; };
  const t0 = setInterval(() => { label(); if (S && typeof CMAP !== 'undefined' && CMAP) { syncHero(); clearInterval(t0); } }, 250);
  window.openProfile = openProfile;
})();
