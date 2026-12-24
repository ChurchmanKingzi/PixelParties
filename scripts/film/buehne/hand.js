'use strict';
// Fließende Hand: Der Film zeichnet die Handkarten selbst über die (unsichtbar geschalteten) Karten des Spiels. Gezogene Karten gleiten vom Bildrand (Richtung Deck) weich an ihren
// Platz, abgeworfene weich hinaus zum Ablagestapel, und die übrigen rücken dabei nach, statt zu springen. Plätze, Fächerwinkel und Bilder kommen weiter aus dem Spiel.
// `hand.dauer` ist die Flugzeit: etwas länger als der Abstand zwischen zwei Karten (300 ms / film.tempo), damit eine Karte losfliegt, bevor die vorige liegt — keine Pausen.
// Seiten zählen hier von unten: 0 = untere Hand, 1 = obere. Die obere Hand liegt verdeckt; nur im gedrehten Film (BLICK, regie.js) offen — dann kennt `namen` die Karte zu jedem Bild.
const hand = {
  namen: {}, offen(els) { const p = BLICK && film.gs && film.gs.players[1 - BLICK].revealedHandCards; if (!p) return els.map(() => ''); const src = els.map(e => { const i = e.querySelector('img'); return i ? i.src : ''; }); if (p.length === els.length) src.forEach((s, i) => { hand.namen[s] = p[i].name; }); return src.map(s => hand.namen[s] || s); },
  dauer: 660, seiten: [null, null], abgang: [[], []], ebene: null,
  css: `.game-hand-me .hand-slot,.game-hand-opp .game-hand-cards>*{opacity:0!important}.draw-anim-card,.discard-anim-hand{display:none!important}
#film-hand{position:fixed;left:0;top:0;width:0;height:0;z-index:10040;pointer-events:none}#film-hand>div{position:absolute;left:0;top:0;will-change:transform}#film-hand .board-card{position:absolute!important;left:0;top:0;margin:0!important;width:100%!important;height:100%!important;transform:none!important;rotate:none!important;translate:none!important;opacity:1!important;visibility:visible!important}
#film-hand>.opp{visibility:hidden}#film-hand>.opp *{visibility:inherit!important}.film-gegnerhand #film-hand>.opp{visibility:visible}`,
  // Das Spiel meldet einen Flug aus der Hand (Ablage, Deleted): die Karte, die gleich fehlt, fliegt hinaus
  flug(a) { const o = oben(a.fromOwner != null ? a.fromOwner : a.owner) ? 1 : 0; if (a.from === 'hand' && hand.abgang[o]) hand.abgang[o].push({ name: a.cardName, idx: a.fromHandIdx, to: a.to, t: T.film }); },
  // Sichtbarer Ausschnitt des Spielbilds: Flüge beginnen und enden knapp außerhalb statt weit draußen am Stapel (sonst wartet man auf eine unsichtbare Karte)
  rand() { const hw = 960 / cam.v.z, x = cl(cam.v.x, hw + cam.v.seite, 1920 - hw - cam.v.seite); return [x - hw, x + hw]; },
  plaetze(o) { const els = [...D.querySelectorAll(o ? '.game-hand-opp .game-hand-cards > .hand-card' : '.game-hand-me .game-hand-cards > .hand-slot[data-hand-idx]')].filter(e => e.offsetWidth), N = o ? hand.offen(els) : null; return els.map((e, i) => { const k = o ? e : e.querySelector('.board-card'), r = e.getBoundingClientRect(), w = k ? k.offsetWidth : r.width, h = k ? k.offsetHeight : r.height; return { k, name: o ? N[i] : e.dataset.cardName, w, h, x: o ? r.x + r.width / 2 : r.x + w / 2, y: o ? r.y + r.height / 2 : r.y + h / 2, rot: parseFloat(e.style.getPropertyValue('--fan-rot')) || 0 }; }); },
  neu(o, p) { const el = D.createElement('div'); el.className = o ? 'opp' : 'me'; el.appendChild(p.k.cloneNode(true)); hand.ebene.appendChild(el); return { el, name: p.name, x: p.x, y: p.y, rot: p.rot, s: 1, vx: 0, vy: 0, w: p.w, h: p.h }; },
  mal(c, z) { const el = c.el, h = `translate(${(c.x - c.w / 2).toFixed(2)}px,${(c.y - c.h / 2).toFixed(2)}px) rotate(${c.rot.toFixed(3)}deg) scale(${c.s.toFixed(4)})`; el.style.width = c.w + 'px'; el.style.height = c.h + 'px'; el.style.transformOrigin = '50% ' + (el.className === 'me' ? 85 : 50) + '%'; el.style.zIndex = z; el.style.transform = h; },
  funken(c, o) { if ((c.f = (c.f || 0) + 1) % 2) return; P({ x: (c.x + rr(-.4, .4) * c.w) / 3, y: (c.y + rr(-.4, .4) * c.h) / 3, vx: rr(-14, 14), vy: rr(-22, 6), g: 20, dr: 1, ramp: o && !BLICK ? RAMP.chaos : RAMP.gold, L: rr(260, 560), s: ri(1, 2), layer: 'f', ui: true }); },
  step(dt) {
    if (!hand.ebene || !hand.ebene.isConnected) { hand.ebene = D.createElement('div'); hand.ebene.id = 'film-hand'; D.body.appendChild(hand.ebene); hand.seiten = [null, null]; }
    const io = p => (1 - Math.cos(Math.PI * p)) / 2, [li, re] = hand.rand();
    for (const o of [0, 1]) {
      const P_ = hand.plaetze(o); let S = hand.seiten[o]; if (P_.some(p => !p.k)) continue;
      if (!S) { if (!P_.length) continue; S = hand.seiten[o] = { karten: P_.map(p => hand.neu(o, p)), weg: [] }; }
      const alt = S.karten, A = alt.map(c => c.name), B = P_.map(p => p.name);
      if (A.length !== B.length || A.some((n, i) => n !== B[i])) {
        // Zuordnung alt → neu: längste gemeinsame Folge; beim Gegner (verdeckte Karten) zählt nur der gemeldete Platz
        const treffer = new Array(B.length).fill(-1), ab = hand.abgang[o];
        if (o && !BLICK) { const raus = new Set(); for (let n = A.length - B.length; n > 0; n--) { const g = ab.find(q => !q.an && q.idx != null && !raus.has(q.idx) && q.idx < A.length); let i = g ? g.idx : 0; while (raus.has(i)) i++; if (g) g.an = 1; raus.add(i); } let j = 0; A.forEach((_, i) => { if (!raus.has(i) && j < B.length) treffer[j++] = i; }); for (const q of ab) delete q.an; }
        else { const n = A.length, m = B.length, M = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) M[i][j] = A[i] === B[j] ? M[i + 1][j + 1] + 1 : Math.max(M[i + 1][j], M[i][j + 1]); let i = 0, j = 0; while (i < n && j < m) { if (A[i] === B[j] && M[i][j] === M[i + 1][j + 1] + 1) treffer[j++] = i++; else if (M[i + 1][j] >= M[i][j + 1]) i++; else j++; } }
        const da = new Set(treffer), decks = q1(o ? '[data-opp-deck]' : '[data-my-deck]').getBoundingClientRect(), trank = q1(o ? '[data-opp-potion-deck]' : '[data-my-potion-deck]'), tr = trank ? trank.getBoundingClientRect() : decks;
        alt.forEach((c, i) => { if (da.has(i)) return; const g = ab.findIndex(q => (o && !BLICK || q.name === c.name) && T.film - q.t < 1500); if (g < 0) { c.el.remove(); return; } const to = ab.splice(g, 1)[0].to, z = q1(`[data-${o ? 'opp' : 'my'}-${to === 'deleted' ? 'deleted' : 'discard'}]`), r = z ? z.getBoundingClientRect() : { x: 4, y: 788, width: 96, height: 135 }; const zx = r.x + r.width / 2; S.weg.push(Object.assign(c, { t: 0, a: { x: c.x, y: c.y, rot: c.rot }, b: { x: zx < 960 ? Math.max(zx, li - c.w * .6) : Math.min(zx, re + c.w * .6), y: r.y + r.height / 2, s: r.width / c.w } })); });
        S.karten = P_.map((p, j) => { if (treffer[j] >= 0) return alt[treffer[j]]; const c = hand.neu(o, p), q = CARDS[p.name] && CARDS[p.name].typ === 'Potion' ? tr : decks; c.zug = { t: 0, x: Math.min(q.x + q.width / 2, re + p.w * .6), y: q.y + q.height / 2, s: q.width / p.w }; c.x = c.zug.x; c.y = c.zug.y; return c; });
      }
      S.karten.forEach((c, i) => { const p = P_[i], im = c.el.querySelector('img'), jm = p.k.querySelector('img'); c.w = p.w; c.h = p.h; if (jm && (!im || im.src !== jm.src)) c.el.replaceChildren(p.k.cloneNode(true));
        if (c.zug) { const z = c.zug; z.t += dt; const q = cl(z.t / hand.dauer), e = io(q); c.x = lerp(z.x, p.x, e); c.y = lerp(z.y, p.y, e) - Math.sin(Math.PI * e) * 26 * (o ? -1 : 1); c.rot = p.rot * e; c.s = lerp(z.s, 1, e); hand.funken(c, o); if (q >= 1) { c.zug = null; c.vx = c.vy = 0; } }
        else { for (let n = 0; n < 2; n++) { const h = dt / 2000, k = 150, d = 24.5; c.vx += (k * (p.x - c.x) - d * c.vx) * h; c.vy += (k * (p.y - c.y) - d * c.vy) * h; c.x += c.vx * h; c.y += c.vy * h; } c.rot = lerp(c.rot, p.rot, 1 - Math.exp(-dt / 90)); }
        hand.mal(c, c.zug ? 60 + i : 10 + i); });
      S.weg = S.weg.filter((c, i) => { c.t += dt; const q = cl(c.t / hand.dauer), e = io(q); c.x = lerp(c.a.x, c.b.x, e); c.y = lerp(c.a.y, c.b.y, e) - Math.sin(Math.PI * e) * 60 * (o ? -1 : 1); c.rot = lerp(c.a.rot, 0, e); c.s = lerp(1, c.b.s, e); hand.funken(c, o); hand.mal(c, 90 + i); if (q >= 1) c.el.remove(); return q < 1; });
      hand.abgang[o] = hand.abgang[o].filter(q => T.film - q.t < 1500);
    }
  }
};
