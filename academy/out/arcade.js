// Coin-Op Cove (Port Mulligan, Karte harbour__2): Gus Pallinos Rätsel-Automaten.
// Regeln (Autor): Ein Versuch kostet 1 SC, das erste Lösen eines Automaten zahlt aus; sind alle vier Automaten eines Sets gelöst,
// stellt Gus am NÄCHSTEN Tag ein neues, schwereres Set auf. In der Ecke steht ein Automat, der immer aus ist — Gus schaltet ihn erst
// ein, wenn Rowan alle Sets gelöst hat (das Rätsel eines berühmten Profis, das nie jemand gelöst hat).
// Daten: arcade-data.js (window.PPArcadeData = { sets: [[Automat × 4] …], corner }), Automat = { id, cab, title, tier, attract,
// hint, solved, pro?, lore? }; die Puzzles selbst liegen verschlüsselt im Spiel unter data/academy-puzzles/<id>.json.
// Gespielt wird über io.puzzle(id) (game-bridge.js → app-academy.jsx → Server start_academy_puzzle).
// Spielstand: S.arcade = { set, solved: { id: Tag }, tries: { id: n }, fails: { id: n }, hs: { id: Tag }, doneDay, met, corner }.
// Highscores (Spielgestalter 8.12.2026): Jeder Automat hat von Anfang an einen Rekordhalter (HS: obere Jahrgänge und Arcade-Stammgäste
// laut Bibel: Bex hat Arcade-Münzen im Headset-Etui, Kenji spielt vierzehn Stunden am Tag, Ophelias Deck gewinnt in einem Zug, Imara
// rechnet Kartenkosten nach, Dom löst Schachprobleme, Wynn steht an der Preistheke). Ab Tag 3 hält Inya drei davon (HS3; Wynns
// Arcade-Rivalin). Wer einen Automaten mit der ERSTEN Münze löst, bekommt dort den Highscore (S.arcade.hs). Den Eck-Automaten hat
// nie jemand gelöst: Er zeigt NOBODY, und sein erstes Lösen bringt den Highscore, mit welcher Münze auch immer.
// Stellen auf der Karte: die vier Holo-Pods (Platz 1–4 des laufenden Sets) und der Eck-Automat.
(function () {
  'use strict';
  if (window.PPArcade) return;
  const DATA = () => window.PPArcadeData || { sets: [], corner: null };
  const PAY = { easy: 6, medium: 12, hard: 20, impossible: 75 };   // Smug Coins beim ersten Lösen
  const TRY_MIN = 10;                                               // ein Versuch dauert (Spielzeit)
  const PODS = [[6, 10], [9, 10], [13, 10], [16, 10]];               // Holo-Pods (Bodenplatten) auf harbour__2
  const CORNER = [18, 4];
  const WHO = { bex: 'Bex', kenji: 'Kenji', shirin: 'Shirin', imara: 'Imara', wynn: 'Wynn', thandi: 'Thandi', willas: 'Willas', dom: 'Dom',
    zeynep: 'Zeynep', saoirse: 'Saoirse', ophelia: 'Ophelia', octavia: 'Octavia', inya: 'Inya' };
  const HS = { s1_1: 'bex', s1_2: 'kenji', s1_3: 'shirin', s1_4: 'imara', s2_1: 'bex', s2_2: 'wynn', s2_3: 'thandi', s2_4: 'willas',
    s3_1: 'kenji', s3_2: 'bex', s3_3: 'dom', s3_4: 'imara', s4_1: 'wynn', s4_2: 'zeynep', s4_3: 'saoirse', s4_4: 'bex',
    s5_1: 'ophelia', s5_2: 'kenji', s5_3: 'imara', s5_4: 'saoirse', s6_1: 'ophelia', s6_2: 'dom', s6_3: 'octavia', s6_4: 'ophelia' };
  const HS3 = { s1_1: 'inya', s2_2: 'inya', s3_2: 'inya' };      // ab Tag 3
  // Rekordhalter: { name, me } oder null (Eck-Automat ungelöst)
  const holder = (c) => {
    const a = st(); if (a.hs && a.hs[c.id]) return { name: (typeof PN === 'function' ? PN() : 'Rowan'), me: true };
    const id = (S.day >= 3 && HS3[c.id]) || HS[c.id] || c.hs; return id ? { name: WHO[id] || id, me: false } : null;
  };
  const TIER = { easy: 'EASY', medium: 'MEDIUM', hard: 'HARD', impossible: '???' };
  // Die Geschichte des Eck-Automaten (Profi: Vesna Fennimore, „Five-Word Vesna“), falls arcade-data.js keine eigene mitbringt
  const CORNER_LORE = "Vesna Fennimore built her the last summer she worked my counter, before anybody called her Five-Word Vesna. " +
    "Swore the eye opens in exactly five words. After she left, a whole season of kids never got past the fourth, so I pulled the plug. " +
    "She's been waiting for somebody who can count to five.";

  const st = () => { if (!S.arcade) S.arcade = { set: 1, solved: {}, tries: {}, fails: {} }; return S.arcade; };
  const sets = () => DATA().sets || [];
  // Neues Set erst am Tag nach dem Lösen des alten
  function advance() {
    const a = st(), cur = sets()[a.set - 1];
    if (!cur || !cur.every(c => a.solved[c.id])) return;
    if (a.doneDay == null) { a.doneDay = S.day; return; }
    if (S.day > a.doneDay && a.set < sets().length) { a.set++; a.doneDay = null; }
  }
  const allDone = () => { const a = st(); return sets().length > 0 && sets().every(set => set.every(c => a.solved[c.id])); };
  const current = () => sets()[st().set - 1] || [];

  // ── Oberfläche: ein Automatengehäuse (Leuchtschild, Röhrenbildschirm, Anzeigen, Gus, Bedienpult) ──
  // Pixelart: harte Ringe aus gestapelten box-shadows, Palettenfarben (data/palette.json), Scanlines als harte Streifen,
  // Blinken per steps(1). Stufenfarbe je Schwierigkeit (--tc hell, --td dunkel).
  const TIER_N = { easy: 1, medium: 2, hard: 3, impossible: 4 };
  const css = document.createElement('style');
  css.textContent = [
    '#overlay>div.arc{max-width:620px;padding:0;border:0;background:#1a1a2e;--tc:#5bbd7e;--td:#1a4128;',
    '  box-shadow:0 0 0 3px #000,0 0 0 6px var(--tc),0 0 0 9px #000;margin:9px}',
    '#overlay>div.arc[data-tier="medium"]{--tc:#7fdfff;--td:#2d4362}#overlay>div.arc[data-tier="hard"]{--tc:#fe7476;--td:#4b1021}',
    '#overlay>div.arc[data-tier="impossible"]{--tc:#ac87de;--td:#291f3d}#overlay>div.arc[data-tier="off"]{--tc:#9ba3ca;--td:#291f3d}',
    '.arc-marq{display:flex;align-items:center;justify-content:center;gap:12px;padding:10px 12px 8px;background:var(--td);',
    '  background-image:repeating-linear-gradient(90deg,var(--td) 0 6px,#08060c 6px 8px);box-shadow:inset 0 -3px 0 #000}',
    '.arc-name{font-family:var(--title);font-size:24px;line-height:1;color:#fbe181;text-transform:uppercase;letter-spacing:1px;padding:4px 10px;background:#08060c;',
    '  box-shadow:0 0 0 2px var(--tc),0 0 0 4px #000;text-shadow:2px 2px 0 #72541d}',
    '.arc-bulb{width:8px;height:8px;background:#fbe181;box-shadow:0 0 0 2px #000;animation:arcBulb 1.2s steps(1) infinite}',
    '.arc[data-tier="off"] .arc-name{color:#9ba3ca;text-shadow:2px 2px 0 #000}',
    '.arc-bulb.b2{animation-delay:-.6s}.arc[data-tier="off"] .arc-bulb{background:#291f3d;animation:none}',
    '@keyframes arcBulb{0%{background:#fbe181}50%{background:#72541d}}',
    '.arc-body{padding:14px 16px 16px}',
    '.arc-bez{padding:10px;background:#12101f;box-shadow:0 0 0 2px #000,inset 0 0 0 2px #291f3d}',
    '.arc-scr{position:relative;min-height:92px;padding:12px 14px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;',
    '  background:repeating-linear-gradient(#08060c 0 3px,#12101f 3px 4px);box-shadow:0 0 0 2px #000,0 0 0 4px var(--td);',
    '  color:var(--tc);font-family:var(--title);font-size:15px;line-height:1.35;white-space:pre-line;text-align:center}',
    '.arc-scr .hl{color:#fbe181;font-size:18px}',
    '.arc-scr .hs{color:#9ba3ca;font-size:13px;letter-spacing:1px}.arc-scr .hs b{font-weight:400;color:#fbe181}.arc-scr .hs b.me{color:#5bbd7e}',
    '.arc-scr .blink{color:#f1e5fa;animation:arcBlink 1s steps(1) infinite}',
    '@keyframes arcBlink{50%{color:#08060c}}',
    '.arc-scr.off .hl{color:#9ba3ca}.arc-scr.off{color:#9ba3ca;background:repeating-conic-gradient(#12101f 0 25%,#1a1a2e 0 50%) 0 0/4px 4px}',
    '.arc-scr.won{color:#5bbd7e}',
    '.arc-leds{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:14px 0 0}',
    '.arc-led.w{grid-column:1/-1}.arc-led.w b{white-space:normal}',
    '.arc-led{background:#08060c;padding:6px 8px 5px;box-shadow:0 0 0 2px #291f3d,0 0 0 4px #000;min-width:0}',
    '.arc-led i{display:block;font-style:normal;font-family:var(--title);font-size:11px;letter-spacing:1px;color:#9ba3ca}',
    '.arc-led b{display:block;font-weight:400;font-size:20px;line-height:1.1;color:#f1e5fa;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.arc-led small{font-size:15px;color:#9ba3ca}.arc-led b.c{color:var(--tc)}.arc-led b.g{color:#fbc86a}.arc-led b.ok{color:#5bbd7e}',
    '.arc-pips{display:inline-flex;gap:3px;margin-left:6px;vertical-align:2px}',
    '.arc-pips s{width:7px;height:7px;background:#291f3d;box-shadow:0 0 0 1px #000}.arc-pips s.on{background:var(--tc)}',
    '.arc-set{display:flex;align-items:center;gap:8px;margin:12px 0 0;font-family:var(--title);font-size:12px;letter-spacing:1px;color:#9ba3ca}',
    '.arc-set .l{width:12px;height:12px;background:#291f3d;box-shadow:0 0 0 2px #000}',
    '.arc-set .l.on{background:#5bbd7e}.arc-set .l.me{box-shadow:0 0 0 2px #000,0 0 0 4px #fbe181}',
    '.arc-gus{display:flex;gap:10px;align-items:flex-start;margin:14px 0 0}',
    '.arc-gus canvas{flex:none;width:42px;height:42px;image-rendering:pixelated;background:#291f3d;box-shadow:0 0 0 2px #000,0 0 0 4px #e58092}',
    '.arc-say{position:relative;flex:1;padding:6px 10px;background:#291f3d;box-shadow:0 0 0 2px #e58092;font-size:18px;line-height:1.25}',
    '.arc-say b{display:block;color:#e58092;font-weight:400;font-family:var(--title);font-size:12px;letter-spacing:1px}',
    '.arc-rule{margin:12px 0 0;color:#9ba3ca;font-size:17px}',
    '.arc-deck{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px -16px -16px;padding:12px 16px;background:#12101f;box-shadow:inset 0 3px 0 #000}',
    '.arc-deck .wal{margin-left:auto;font-family:var(--title);font-size:13px;color:#9ba3ca}.arc-deck .wal b{color:#fbc86a;font-weight:400;font-size:16px}',
    '.arc-btn{font-family:var(--title);font-size:15px;letter-spacing:1px;text-transform:uppercase;padding:7px 14px;border:0;',
    '  box-shadow:0 0 0 2px #000,0 4px 0 2px #000;background:#291f3d;color:#f1e5fa}',
    '.arc-btn.go{background:#fbc86a;color:#08060c;box-shadow:0 0 0 2px #000,0 0 0 4px #72541d,0 6px 0 4px #000}',
    '.arc-btn.go:hover:not(:disabled),.arc-btn.go:focus-visible{background:#fbe181}',
    '.arc-btn:hover:not(:disabled),.arc-btn:focus-visible{background:#223962}',
    '.arc-btn:active:not(:disabled){transform:translateY(2px)}',
    '.arc-btn:disabled{background:#291f3d;color:#9ba3ca;cursor:default;box-shadow:0 0 0 2px #000}',
  ].join('\n');
  document.head.appendChild(css);

  const gusFace = () => { try { return typeof headCanvas === 'function' ? headCanvas('gus', 42) : null; } catch (e) { return null; } };
  const gus = (t) => '<div class="arc-gus"><span class="arc-face"></span><div class="arc-say"><b>GUS</b>' + esc(t) + '</div></div>';
  const led = (k, v, cls, w) => '<div class="arc-led' + (w ? ' w' : '') + '"><i>' + k + '</i><b' + (cls ? ' class="' + cls + '"' : '') + '>' + v + '</b></div>';
  const pips = (t) => { const n = TIER_N[t] || 0; let h = '<span class="arc-pips">'; for (let i = 1; i <= 4; i++) h += '<s' + (i <= n ? ' class="on"' : '') + '></s>'; return h + '</span>'; };
  const marquee = (name) => '<div class="arc-marq"><span class="arc-bulb"></span><span class="arc-name">' + esc(name) + '</span><span class="arc-bulb b2"></span></div>';
  // Bildschirm: erste Zeile groß, die übrigen in Stufenfarbe, dazu eine blinkende Aufforderung
  const screen = (text, foot, cls, hs) => {
    const ln = String(text || '').split('\n').filter(Boolean);
    return '<div class="arc-bez"><div class="arc-scr' + (cls ? ' ' + cls : '') + '">' + (ln.length ? '<span class="hl">' + esc(ln[0]) + '</span>' : '') +
      (ln.length > 1 ? '<span>' + esc(ln.slice(1).join('\n')) + '</span>' : '') + (hs || '') + (foot ? '<span class="blink">' + esc(foot) + '</span>' : '') + '</div></div>';
  };
  function show(h, tier) {
    const o = $('overlay'); o.hidden = false;
    o.innerHTML = '<div class="arc" data-tier="' + tier + '">' + h + '</div>';
    const f = o.querySelector('.arc-face'); if (f) { const cv = gusFace(); if (cv) f.replaceWith(cv); else f.remove(); }
    $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
  }
  function panel(c, opts) {
    const a = st(), solved = !!a.solved[c.id], tries = a.tries[c.id] || 0, fails = a.fails[c.id] || 0;
    const set = c.id === 'corner' ? [] : current(), me = set.findIndex(x => x.id === c.id);
    let h = marquee(c.cab) + '<div class="arc-body">';
    const hd = holder(c), hs = '<span class="hs">HI-SCORE · ' + (hd ? '<b' + (hd.me ? ' class="me"' : '') + '>' + esc(String(hd.name).toUpperCase()) + '</b> · 1ST COIN' : '<b>NOBODY</b>') + '</span>';
    h += screen(c.attract, S.coins < 1 ? 'NO COINS' : solved ? 'CLEARED · PLAY AGAIN?' : 'INSERT COIN', solved ? 'won' : '', hs);
    h += '<div class="arc-leds">' + led('PUZZLE', '"' + esc(c.title) + '"', '', true) + led('LEVEL', (TIER[c.tier] || esc(c.tier)) + pips(c.tier), 'c') +
      (solved ? led('CLEARED', 'DAY ' + a.solved[c.id], 'ok') : led('FIRST CLEAR PAYS', (PAY[c.tier] || 0) + ' SC', 'g')) + led('TRIES', String(tries) + (fails ? ' <small>· ' + fails + ' MISSED</small>' : '')) + '</div>';
    if (me >= 0) {
      h += '<div class="arc-set">SET ' + a.set + ' / ' + sets().length;
      set.forEach((x, i) => { h += '<span class="l' + (a.solved[x.id] ? ' on' : '') + (i === me ? ' me' : '') + '" title="' + esc(x.cab) + '"></span>'; });
      h += set.filter(x => a.solved[x.id]).length + ' / ' + set.length + ' CLEARED</div>';
    }
    if (opts && opts.say) h += gus(opts.say);
    else if (!a.met) h += gus("Every cabinet's a puzzle I built myself. One coin a go, one turn to win. Solve it and she pays. Don't solve it and she also pays. Me.");
    else if (!solved && fails >= 2 && c.hint) h += gus(c.hint);
    h += '<div class="arc-rule">One turn. Defeat every enemy Hero before your turn ends. A try costs 1 SC and about ' + TRY_MIN + ' minutes.' + (hd && !hd.me ? ' Clear her with your first coin and the high score is yours.' : '') + '</div>';
    h += '<div class="arc-deck"><button class="arc-btn go" id="arcGo"' + (S.coins < 1 ? ' disabled' : '') + '>' + (S.coins < 1 ? 'No coins' : solved ? 'Play again · 1 SC' : 'Insert 1 SC') + '</button>' +
      '<button class="arc-btn" id="ovok">Step away</button><span class="wal">WALLET <b>' + (S.coins || 0) + ' SC</b></span></div></div>';
    show(h, c.tier in TIER_N ? c.tier : 'easy');
    $('arcGo').onclick = () => play(c);
  }

  async function play(c) {
    if (busy || S.coins < 1) return;
    const o = $('overlay'); o.hidden = true; o.innerHTML = '';
    mutate(s => { const a = st(); a.met = true; s.coins -= 1; a.tries[c.id] = (a.tries[c.id] || 0) + 1; });
    try { sfx('ui_click', .4); } catch (e) {}
    let res = { solved: false, error: 'no bridge' };
    if (window.io && typeof window.io.puzzle === 'function') res = await window.io.puzzle(c.id);
    else if (typeof io !== 'undefined' && io && typeof io.puzzle === 'function') res = await io.puzzle(c.id);
    if (res.error) {   // nicht gestartet: Münze zurück
      mutate(s => { s.coins += 1; const a = st(); a.tries[c.id] = Math.max(0, (a.tries[c.id] || 1) - 1); });
      return panel(c, { say: "She's not booting. Hang on — " + String(res.error).slice(0, 80) });
    }
    addTime(TRY_MIN);
    const first = res.solved && !st().solved[c.id], old = holder(c);
    const record = first && (st().tries[c.id] === 1 || c.id === 'corner');
    mutate(s => {
      const a = st();
      if (res.solved) { if (!a.solved[c.id]) { a.solved[c.id] = s.day; s.coins += PAY[c.tier] || 0; } }
      if (record) (a.hs = a.hs || {})[c.id] = s.day;
      else a.fails[c.id] = (a.fails[c.id] || 0) + 1;
      if (c.id === 'corner' && res.solved) { a.corner = s.day; s.flags.arcade_corner_solved = true; }
      advance();
    });
    const a = st(), fails = a.fails[c.id] || 0;
    let say;
    if (first) say = (c.solved || 'She pays!') + (record ? (old ? ' First coin, too. Your name goes up over ' + old.name + "'s. " + old.name + ' is going to come in here and stare at that.' : ' And your name goes up on her. First one ever.')
      : old && !old.me ? ' High score stays with ' + old.name + ', though. That one is first coin only.' : '');
    else if (res.solved) say = "Cleared her again. She doesn't pay twice, kid. Sentimental, not stupid.";
    else if (fails === 2 && c.hint) say = c.hint;
    else say = ["Close. Probably. I didn't watch.", "She ate it. Another coin says you've got it now.", "Don't kick her. She remembers."][fails % 3];
    const set = current();
    if (first && c.id !== 'corner' && set.length && set.every(x => a.solved[x.id])) say += (a.set < sets().length ? ' ...That was the whole set? Come back tomorrow. I have a soldering iron and no social life.' : '');
    panel(c, { say });
  }

  // ── Eck-Automat ──
  function corner() {
    const c = DATA().corner, a = st();
    if (!c) return;
    if (!allDone()) {
      show(marquee('The corner cabinet') + '<div class="arc-body">' + screen('OUT OF ORDER', '', 'off') +
        '<div class="arc-rule">Dark glass, a hand-lettered card taped to the coin slot: DO NOT ASK. The cabinet is unplugged; the plug has been zip-tied to itself.</div>' +
        (a.met ? gus("Her? She's off. She stays off until you've cleared everything else in here. Then we'll talk.") : '') +
        '<div class="arc-deck"><button class="arc-btn" id="ovok">Step away</button></div></div>', 'off');
      return;
    }
    if (!a.cornerOn) { mutate(() => { st().cornerOn = S.day; }); return panel(c, { say: 'Fine. You earned it. ' + (c.lore || CORNER_LORE) }); }
    panel(c);
  }

  // ── Stellen auf der Karte ──
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    if (typeof S === 'undefined' || !S || S.day < 2 || !sets().length) return [];
    advance();
    const a = st(), set = current(), out = [];
    const waiting = set.length && set.every(c => a.solved[c.id]) && a.set < sets().length;
    set.forEach((c, i) => { const p = PODS[i]; if (p) out.push({ id: 'arcade:pod' + i, label: waiting ? c.cab + ' (cleared)' : c.cab, map: 'harbour__2', tx: p[0], ty: p[1], lid: 'arcade', act: () => panel(c) }); });
    if (DATA().corner) out.push({ id: 'arcade:corner', label: 'The corner cabinet', map: 'harbour__2', tx: CORNER[0], ty: CORNER[1], lid: 'arcade', act: corner });
    return out;
  });

  window.PPArcade = { open: (id) => { const c = sets().flat().find(x => x.id === id) || (id === 'corner' ? DATA().corner : null); if (c) panel(c); }, state: st, advance, PAY };
})();
