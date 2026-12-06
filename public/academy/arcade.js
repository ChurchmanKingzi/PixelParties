// Coin-Op Cove (Port Mulligan, Karte harbour__2): Gus Pallinos Rätsel-Automaten.
// Regeln (Autor): Ein Versuch kostet 1 SC, das erste Lösen eines Automaten zahlt aus; sind alle vier Automaten eines Sets gelöst,
// stellt Gus am NÄCHSTEN Tag ein neues, schwereres Set auf. In der Ecke steht ein Automat, der immer aus ist — Gus schaltet ihn erst
// ein, wenn Rowan alle Sets gelöst hat (das Rätsel eines berühmten Profis, das nie jemand gelöst hat).
// Daten: arcade-data.js (window.PPArcadeData = { sets: [[Automat × 4] …], corner }), Automat = { id, cab, title, tier, attract,
// hint, solved, pro?, lore? }; die Puzzles selbst liegen verschlüsselt im Spiel unter data/academy-puzzles/<id>.json.
// Gespielt wird über io.puzzle(id) (game-bridge.js → app-academy.jsx → Server start_academy_puzzle).
// Spielstand: S.arcade = { set, solved: { id: Tag }, tries: { id: n }, fails: { id: n }, doneDay, met, corner }.
// Stellen auf der Karte: die vier Holo-Pods (Platz 1–4 des laufenden Sets) und der Eck-Automat.
(function () {
  'use strict';
  if (window.PPArcade) return;
  const DATA = () => window.PPArcadeData || { sets: [], corner: null };
  const PAY = { easy: 6, medium: 12, hard: 20, impossible: 75 };   // Smug Coins beim ersten Lösen
  const TRY_MIN = 10;                                               // ein Versuch dauert (Spielzeit)
  const PODS = [[6, 10], [9, 10], [13, 10], [16, 10]];               // Holo-Pods (Bodenplatten) auf harbour__2
  const CORNER = [18, 4];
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

  // ── Oberfläche ──
  const css = document.createElement('style');
  css.textContent = [
    '.arc-scr{margin:8px 0 10px;padding:10px 14px;background:var(--bg);color:var(--cyan);font-family:var(--title);font-size:15px;line-height:1.35;white-space:pre-line;text-align:center;',
    '  box-shadow:0 0 0 2px #000,0 0 0 4px var(--edge),0 0 0 6px #000}',
    '.arc-scr.off{color:var(--dim)}',
    '.arc-meta{display:flex;gap:12px;flex-wrap:wrap;font-size:17px;color:var(--dim)}.arc-meta b{color:var(--gold);font-weight:400}',
    '.arc-gus{margin:8px 0;padding:6px 10px;background:var(--panel2);box-shadow:0 0 0 2px var(--edge);font-size:18px}.arc-gus b{color:var(--gold);font-weight:400;font-family:var(--title);font-size:14px;margin-right:6px}',
    '.arc-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
  ].join('\n');
  document.head.appendChild(css);

  const gus = (t) => '<div class="arc-gus"><b>GUS</b>' + esc(t) + '</div>';
  function panel(c, opts) {
    const a = st(), o = $('overlay'), solved = !!a.solved[c.id], tries = a.tries[c.id] || 0, fails = a.fails[c.id] || 0;
    let h = '<div><h2>' + esc(c.cab) + '</h2>';
    h += '<div class="arc-scr">' + esc(c.attract || '') + '</div>';
    h += '<div class="arc-meta"><span>"' + esc(c.title) + '"</span><span>Level <b>' + (TIER[c.tier] || c.tier) + '</b></span>' +
      '<span>' + (solved ? '<b>CLEARED</b> on Day ' + a.solved[c.id] : 'Pays <b>' + (PAY[c.tier] || 0) + ' SC</b> on the first clear') + '</span>' +
      (tries ? '<span>Tries: ' + tries + '</span>' : '') + '</div>';
    if (opts && opts.say) h += gus(opts.say);
    else if (!a.met) h += gus("Every cabinet's a puzzle I built myself. One coin a go, one turn to win. Solve it and she pays. Don't solve it and she also pays. Me.");
    else if (!solved && fails >= 2 && c.hint) h += gus(c.hint);
    h += '<div class="note">One turn. Defeat every enemy Hero before your turn ends. A try costs 1 SC and about ' + TRY_MIN + ' minutes.</div>';
    h += '<div class="arc-row"><button id="arcGo"' + (S.coins < 1 ? ' disabled' : '') + '>' + (S.coins < 1 ? 'No coins' : solved ? 'Play again (1 SC)' : 'Insert 1 SC') + '</button><button id="ovok">Step away</button></div></div>';
    o.hidden = false; o.innerHTML = h;
    $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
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
    const first = res.solved && !st().solved[c.id];
    mutate(s => {
      const a = st();
      if (res.solved) { if (!a.solved[c.id]) { a.solved[c.id] = s.day; s.coins += PAY[c.tier] || 0; } }
      else a.fails[c.id] = (a.fails[c.id] || 0) + 1;
      if (c.id === 'corner' && res.solved) { a.corner = s.day; s.flags.arcade_corner_solved = true; }
      advance();
    });
    const a = st(), fails = a.fails[c.id] || 0;
    let say;
    if (first) say = c.solved || 'She pays!';
    else if (res.solved) say = "Cleared her again. She doesn't pay twice, kid. Sentimental, not stupid.";
    else if (fails === 2 && c.hint) say = c.hint;
    else say = ["Close. Probably. I didn't watch.", "She ate it. Another coin says you've got it now.", "Don't kick her. She remembers."][fails % 3];
    const set = current();
    if (first && c.id !== 'corner' && set.length && set.every(x => a.solved[x.id])) say += (a.set < sets().length ? ' ...That was the whole set? Come back tomorrow. I have a soldering iron and no social life.' : '');
    panel(c, { say });
  }

  // ── Eck-Automat ──
  function corner() {
    const c = DATA().corner, a = st(), o = $('overlay');
    if (!c) return;
    if (!allDone()) {
      o.hidden = false;
      o.innerHTML = '<div><h2>The corner cabinet</h2><div class="arc-scr off">OUT OF ORDER</div>' +
        '<div class="note">Dark glass, a hand-lettered card taped to the coin slot: DO NOT ASK. The cabinet is unplugged; the plug has been zip-tied to itself.</div>' +
        (a.met ? gus("Her? She's off. She stays off until you've cleared everything else in here. Then we'll talk.") : '') +
        '<div class="arc-row"><button id="ovok">Step away</button></div></div>';
      $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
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
