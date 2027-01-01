// HOUR OF THE BEAST, Kern: spielt Karte und Ereignisse des RPG-Maker-2003-Originals (daten/karte.json, erzeugt von tools/import.py) in 60 Takten je Sekunde.
// Zeichnet nichts, kennt weder Tasten noch Ton und läuft darum auch in Node (test/hour-of-the-beast.test.js spielt es ganz durch).
//
// Aller Zustand steht in `z` und ist reines JSON: `stand()` / `lade()` sind der Spielstand, mitten in einem Ablauf.
// Nach außen: `ereignisse` (Klang, Musik, …; der Aufrufer leert sie), `z.frage` = worauf das Spiel wartet
//   { art: 'text', id, oben }   Textbox aus daten/texte.json         { art: 'wahl', worte: […], abbruch, text }   Auswahl         { art: 'ende', wie }   eines der Enden beginnt
// und `antwort(n)` löst sie ein.
//
// Befehle sind Listen [Code, Tiefe, …]; die Codes sind die des RPG Makers, dazu 'text', 'flamme', 'flammenaus', 'uhr', 'knall', 'ausklang' vom Import.
// Richtungen wie im Figurenblatt: 0 oben, 1 rechts, 2 unten, 3 links.
export const DT = 1 / 60;
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], BIT = [8, 4, 1, 2];      // Bit der Begehbarkeit je Richtung
const SCHRAEG = { 4: [0, 1], 5: [2, 1], 6: [2, 3], 7: [0, 3] };      // schräge Laufbefehle: senkrecht, waagerecht
const HELD = 10001, DIESES = 10005, INGO = 24;
export const SCHALTER = { intro: 7, zurueck: 60 }, HINWEISE = 70;
const WARTEN = 20, GEHTEMPO = 21, BLENDE = 1 / 84, SCHNELLBLENDE = 1 / 12;      // Kris geht 21/256 Feld je Takt (rund 5 Felder je Sekunde); eine Blende dauert 1,4 s, die der Explosion einen Wimpernschlag
const LAUT = [0, .14, .16, .2, .26, .42, .5], SPUR = 20000;      // Takte eines Wartebefehls im Laufweg; Höchstzahl der Befehle in einem Takt
const LAUFTAKT = [16, 12, 10, 8, 7, 6], STEHTAKT = [12, 10, 8, 6, 5, 4], DREHTAKT = [24, 16, 12, 8, 6, 4];
/** Ingos Erinnerung, wenn man ihn anspricht: [Schalter, der den Fund vermerkt, Text]. */
const SPUREN = [[59, 'h_tuer'], [58, 'h_rachel'], [57, 'h_rhia'], [56, 'h_asriel'], [50, 'h_bett'], [48, 'h_erwin'], [47, 'h_riss']];

/** Echte Hinweise der Durchsuchung: Textbox, nach der das Pop-Up kommt → Text des Hinweises (daten/texte.json, c_…). Jeder nur einmal je Spielstand (z.funde). */
export const FUNDE = { t0774: 'c_neu', t0776: 'c_korrektur', t0782: 'c_rollen', t0785: 'c_rollen', t0787: 'c_baaliel', t0790: 'c_baaliel', t0792: 'c_gift', t0793: 'c_handy', t0795: 'c_schriften', t0796: 'c_neuling', t0810: 'c_bomben', t0818: 'c_staerke', t0822: 'c_erwin', t0833: 'c_ritual', t0846: 'c_testament' };

const figur = (x, y, o = {}) => ({ x, y, rest: 0, zug: [0, 0], dir: 2, pat: 1, bild: '', nr: 0, tempo: 4, takt: 8, anim: 0, durch: false, fest: false, starr: false, halb: 0, ebene: 1, weg: null, pause: 0, uhr: 0, klemmt: 0, ...o });

export class Rpg {
  constructor(karte) {
    this.k = karte; this.ereignisse = []; this.schnell = false;
    this.z = { s: {}, v: {}, held: figur(9, 13, { bild: 'chars3', nr: 5 }), fig: {}, haupt: null, schlange: [], neben: {}, bilder: {}, flammen: {}, frage: null, letzter: null, oben: false, ton: { jetzt: 0, von: 0, ziel: 0, t: 0, d: 0 }, blende: { jetzt: 0, ziel: 0 }, musik: null, takte: 0 };
    for (const id in karte.ereignisse) { const e = karte.ereignisse[id]; this.z.fig[id] = figur(e.x, e.y, { seite: -1 }); }
    this.musik('haunted'); this.seiten();
  }
  stand() { return JSON.stringify(this.z); }
  lade(s) { this.z = JSON.parse(s); this.ereignisse = [{ art: 'musik', name: this.z.musik }]; return this; }

  // ── Kleine Helfer ──
  melde(art, o) { this.ereignisse.push({ art, ...o }); }
  musik(name) { this.z.musik = name; this.melde('musik', { name }); }
  an(nr) { return !!this.z.s[nr]; }
  wert(nr) { return this.z.v[nr] || 0; }
  wer(id, dies) { return id === HELD ? this.z.held : this.z.fig[id === DIESES ? dies : id]; }
  liste(l) { const [a, b] = l.split('.'); return a === 'g' ? this.k.gemeinsam[b].tun : this.k.ereignisse[a].seiten[b].tun; }
  get heldFrei() { const z = this.z; return this.an(SCHALTER.intro) && !z.haupt && !z.schlange.length && !z.frage && !z.held.weg && z.blende.jetzt === 0; }

  // ── Seiten: je Ereignis gilt die letzte, deren Bedingungen zutreffen ──
  gilt(w) { if (w[0] === 's') return this.an(w[1]); const a = this.wert(w[1]), b = w[3]; return [a === b, a >= b, a <= b, a > b, a < b, a !== b][w[2]]; }
  seiten() {
    for (const id in this.z.fig) {
      const f = this.z.fig[id]; if (f.weggeraeumt) continue;
      const s = this.k.ereignisse[id].seiten; let n = s.length - 1; while (n >= 0 && !s[n].wenn.every(w => this.gilt(w))) n--;
      if (n === f.seite) continue;
      const alt = f.seite >= 0 ? s[f.seite] : null, p = s[n]; f.seite = n; if (!p) { f.bild = ''; continue; }
      Object.assign(f, { bild: p.bild, nr: p.nr, anim: p.anim, tempo: p.tempo, takt: p.takt, halb: p.halb, ebene: p.ebene, starr: false });
      const steht = p.anim >= 4; if (!alt || steht || (alt.dir !== p.dir && !f.rest)) { f.dir = p.dir; f.fest = false; }
      f.pat = p.pat; f.uhr = 0;
    }
  }
  seite(id) { const f = this.z.fig[id]; return f && !f.weggeraeumt && f.seite >= 0 ? this.k.ereignisse[id].seiten[f.seite] : null; }

  // ── Bewegung ──
  offen(x, y, d) { return x >= 0 && y >= 0 && x < this.k.b && y < this.k.h && (this.k.frei[y * this.k.b + x] & BIT[d]) > 0; }
  kann(f, d, x = f.x, y = f.y) {
    const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || ny < 0 || nx >= this.k.b || ny >= this.k.h) return false;
    if (f.durch) return true;
    if (!this.offen(x, y, d) || !this.offen(nx, ny, (d + 2) % 4)) return false;
    const im = (g) => g !== f && !g.durch && g.ebene === f.ebene && g.x === nx && g.y === ny;
    for (const id in this.z.fig) if (this.z.fig[id].seite >= 0 && !this.z.fig[id].weggeraeumt && im(this.z.fig[id])) return false;
    return !im(this.z.held);
  }
  gehe(f, dx, dy) {
    f.x += dx; f.y += dy; f.zug = [dx, dy]; f.rest = 256;
    if (this.schnell || !f.bild || this.z.blende.jetzt > .6 || this.z.ton.jetzt < .4 || (f === this.z.fig[INGO] && this.an(SCHALTER.intro) && !this.an(61))) return;      // Schritte hört man, auch aus dem Nebenraum
    this.melde('klang', { name: 'schritt', laut: f === this.z.held && !f.weg ? .15 : LAUT[f.tempo], rate: f.tempo >= 5 ? 1.12 : 1, x: (f.x - 10) / 10, dedupe: f.tempo >= 5 ? 95 : 150 });
  }
  schaue(f, d) { if (!f.fest) f.dir = d; }
  zu(f, g) { const dx = g.x - f.x, dy = g.y - f.y; if (dx || dy) this.schaue(f, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0); }
  /** Ein Schritt eines Laufwegs; false = blockiert. */
  laufschritt(f, s) {
    const c = s[0], [u, r] = SCHRAEG[c] || [];
    if (c <= 3 || c === 11) { const d = c === 11 ? f.dir : c; this.schaue(f, d); if (!this.kann(f, d)) return false; this.gehe(f, DX[d], DY[d]); }
    else if (u != null) {
      if (!f.fest) f.dir = f.dir === u || f.dir === r ? f.dir : u;
      if (!f.durch && !(this.kann(f, u) && this.kann(f, r, f.x, f.y + DY[u])) && !(this.kann(f, r) && this.kann(f, u, f.x + DX[r], f.y))) return false;
      if (f.x + DX[r] < 0 || f.x + DX[r] >= this.k.b || f.y + DY[u] < 0 || f.y + DY[u] >= this.k.h) return false;
      this.gehe(f, DX[r], DY[u]);
    }
    else if (c >= 12 && c <= 15) this.schaue(f, c - 12);
    else if (c === 16 || c === 17 || c === 18) f.dir = (f.dir + { 16: 1, 17: 3, 18: 2 }[c]) % 4;
    else if (c === 21) this.zu(f, this.z.held);
    else if (c === 23) f.pause = WARTEN;
    else if (c === 26 || c === 27) f.fest = c === 26;
    else if (c === 28 || c === 29) f.tempo = Math.max(1, Math.min(6, f.tempo + (c === 28 ? 1 : -1)));
    else if (c === 32 || c === 33) { this.z.s[s[1]] = c === 32; this.seiten(); }
    else if (c === 34) { f.bild = s[1]; f.nr = s[2]; }
    else if (c === 35) this.klang(s[1], s[2], s[3], s[4]);
    else if (c === 36 || c === 37) f.durch = c === 36;
    else if (c === 38 || c === 39) f.starr = c === 38;
    return true;
  }
  /** Kris (und Ingo hinter ihm) gehen beim Erkunden gemächlicher, als die festen Stufen des RPG Makers erlauben. */
  tempoVon(f) { const t = 1 << (1 + f.tempo); return (f === this.z.held && !f.weg) || (f === this.z.fig[INGO] && this.an(SCHALTER.intro) && !this.an(61)) ? Math.min(t, GEHTEMPO) : t; }
  bewege(f, id) {
    if (f.rest > 0) f.rest = Math.max(0, f.rest - this.tempoVon(f));
    if (f.pause > 0) { f.pause--; return; }
    for (let n = 0; f.weg && !f.rest && !f.pause && n < 60; n++) {
      const w = f.weg; if (w.i >= w.schritte.length) { if (w.rep) { w.i = 0; if (n) break; } else { f.weg = null; break; } }
      if (this.laufschritt(f, w.schritte[w.i])) { w.i++; f.klemmt = 0; } else if (w.skip || ++f.klemmt > 90) { w.i++; f.klemmt = 0; } else break;
    }
    if (!f.weg && !f.rest && id != null) { const p = this.seite(id); if (p && p.weg === 6 && !(this.z.haupt && this.z.haupt.id === +id)) for (const s of p.laufweg) this.laufschritt(f, s); }
  }
  bildwechsel(f) {
    const t = Math.max(0, Math.min(5, f.tempo - 1)); f.uhr++;
    if (f.anim === 4 || f.starr) return;
    if (f.anim === 5) { if (f.uhr >= DREHTAKT[t]) { f.uhr = 0; f.dir = (f.dir + 1) % 4; } return; }
    const laeuft = f.rest > 0, immer = f.anim === 1 || f.anim === 3;
    if (!laeuft && !immer) { if (f.uhr >= 2) { f.pat = 1; f.schritt = 0; } return; }
    if (f.uhr >= (laeuft ? STEHTAKT : LAUFTAKT)[t]) { f.uhr = 0; f.schritt = ((f.schritt || 0) + 1) % 4; f.pat = [1, 2, 1, 0][f.schritt]; }
  }

  // ── Abläufe ──
  starte(id, n) { this.z.schlange.push({ id, n }); }
  _naechster() { const z = this.z; while (!z.haupt && z.schlange.length) { const { id, n } = z.schlange.shift(); if (this.seite(id) && z.fig[id].seite === n && this.seite(id).tun.length) z.haupt = { id, stapel: [{ l: id + '.' + n, i: 0 }], w: 0 }; } }
  /** Ereignisse auf einem Feld auslösen. hier = man steht darauf (andere Ebene), sonst davor (gleiche Ebene). */
  ausloesen(x, y, arten, hier) {
    let traf = false;
    for (const id in this.z.fig) { const f = this.z.fig[id], p = this.seite(id); if (!p || f.x !== x || f.y !== y || !arten.includes(p.start) || (f.ebene === 1) === hier) continue;
      if (+id === INGO && !hier && !p.tun.length) { traf = this.hinweis() || traf; continue; }
      if (!p.tun.length) continue; if (p.start === 0 && f.anim < 4 && !hier) this.zu(f, this.z.held); this.starte(id, f.seite); traf = true; }
    return traf;
  }
  hinweis() { if (!this.an(SCHALTER.intro) || this.an(SCHALTER.zurueck)) return false; const h = SPUREN.find(([s]) => !this.an(s)); if (!h) return false; this.z.frage = { art: 'text', id: h[1], oben: this.z.oben, lose: true }; return true; }
  klang(name, laut, tempo, lage) { if (!this.schnell && name && name !== '(OFF)') this.melde('klang', { name, laut: laut / 100, rate: tempo / 100, x: (lage - 50) / 50 }); }
  antwort(n = 0) {
    const q = this.z.frage; if (!q) return; this.z.frage = null; this._fund(q.id); if (q.lose) return;
    const f = q.neben ? this.z.neben[q.neben] : this.z.haupt; if (!f) return; f.w = 0;
    if (q.art === 'wahl') { const r = f.stapel[f.stapel.length - 1], t = this.liste(r.l); while (!(t[r.i][0] === 20140 && t[r.i][1] === q.tiefe && t[r.i][3] === n)) r.i++; r.i++; }
  }
  _fund(id) { const c = FUNDE[id], z = this.z; z.funde = z.funde || {}; if (!c || z.funde[c] || !this.an(SCHALTER.intro)) return; z.funde[c] = 1; if (!this.schnell) this.melde('fund', { id: c }); }
  /** Zum nächsten Befehl derselben Tiefe springen, dessen Code in `codes` steht (dahinter). */
  _bis(r, l, tiefe, codes) { while (r.i < l.length && !(codes.includes(l[r.i][0]) && l[r.i][1] === tiefe)) r.i++; r.i++; }
  /** Einen Ablauf laufen lassen, bis er warten muss. Rückgabe: false = zu Ende. */
  laufe(f, neben) {
    const z = this.z; if (f.w > 0) { f.w--; return true; }
    if (f.auf === 'bewegung') { if ([z.held, ...Object.values(z.fig)].some(g => g.weg && !g.weg.rep)) return true; f.auf = null; }
    if (f.auf === 'blende') { if (z.blende.jetzt !== z.blende.ziel) return true; f.auf = null; }
    for (let n = 0; n < SPUR; n++) {
      const r = f.stapel[f.stapel.length - 1]; if (!r) return false;
      const l = this.liste(r.l), b = l[r.i]; if (!b) { f.stapel.pop(); continue; }
      const [c, tiefe, a, a2, a3, a4, a5, a6, a7] = b; r.i++;
      switch (c) {
        case 'text': if (z.frage) { r.i--; return true; } z.frage = { art: 'text', id: a, oben: z.oben, neben }; z.letzter = a; return true;
        case 10140: if (z.frage) { r.i--; return true; } { const worte = []; for (let i = r.i; !(l[i][0] === 20141 && l[i][1] === tiefe); i++) if (l[i][0] === 20140 && l[i][1] === tiefe && l[i][2]) worte.push(l[i][2]); z.frage = { art: 'wahl', worte, abbruch: a, tiefe, text: z.letzter, oben: z.oben, neben }; } return true;
        case 20140: this._bis(r, l, tiefe, [20141]); break;
        case 'ausklang': z.frage = { art: 'ende', wie: a, neben }; return true;
        case 10120: z.oben = a2 === 0; break;
        case 10210: for (let i = a2; i <= (a === 1 ? a3 : a2); i++) z.s[i] = a4 === 2 ? !z.s[i] : a4 === 0; this.seiten(); break;
        case 10220: { const x = this.wert(a2), y = a5 === 0 ? a6 : a5 === 1 ? this.wert(a6) : a5 === 6 ? this._feld(this.wer(a6, f.id), a7) : 0; z.v[a2] = [y, x + y, x - y, x * y, y ? Math.trunc(x / y) : x, y ? x % y : 0][a4]; this.seiten(); break; }
        case 10860: { const g = this.wer(a, f.id); g.x = a2 ? this.wert(a3) : a3; g.y = a2 ? this.wert(a4) : a4; g.rest = 0; if (a5) g.dir = a5 - 1; break; }
        case 11010: case 11020: z.blende.ziel = c === 11010 ? 1 : 0; z.blende.flott = a === 9; if (this.schnell) z.blende.jetzt = z.blende.ziel; f.auf = 'blende'; this.melde(c === 11010 ? 'zu' : 'auf'); return true;
        case 11030: z.ton = { jetzt: z.ton.jetzt, von: z.ton.jetzt, ziel: a / 100, t: 0, d: b[6] * 6 }; if (!z.ton.d) z.ton.jetzt = z.ton.ziel; if (b[7]) { f.w = b[6] * 6; return true; } break;
        case 11110: z.bilder[a2] = { name: a, deckt: 100 - b[9], von: 0, ziel: 100 - b[9], t: 0, d: 0 }; break;
        case 11120: { const p = z.bilder[a], ziel = 100 - b[8]; if (p) { p.von = p.deckt; p.ziel = ziel; p.t = 0; p.d = b[16] * 6; if (!p.d) p.deckt = ziel; } break; }
        case 11130: delete z.bilder[a]; break;
        case 11330: { const g = this.wer(a, f.id); if (g) { g.weg = { schritte: b[6], i: 0, rep: b[4], skip: b[5] }; g.takt = a2; g.pause = 0; g.klemmt = 0; } break; }
        case 11340: f.auf = 'bewegung'; return true;
        case 'uhr': z.uhr = { t: 0, d: a * 60, von: a2, bis: a3 }; f.w = a * 60; return true;      // die Zeit vergeht: eine Uhr läuft von a2 bis a3
        case 'knall': z.knall = { t: 0, x: a, y: a2, d: a3 }; break;      // Explosion an der Stelle (x, y) der Karte, a3 Takte lang
        case 11410: f.w = Math.max(0, a * 6 - 1); return true;
        case 11510: this.musik(a); break;
        case 11520: this.musik('stille'); break;
        case 11550: this.klang(a, a2, a3, a4); break;
        case 12010: if (!this._wenn(b, f)) this._bis(r, l, tiefe, [22010, 22011]); break;
        case 22010: this._bis(r, l, tiefe, [22011]); break;
        case 12120: { const i = l.findIndex(q => q[0] === 12110 && q[2] === a); if (i >= 0) r.i = i + 1; break; }
        case 12210: case 12110: case 22011: case 20141: break;
        case 22210: { let i = r.i - 2; while (!(l[i][0] === 12210 && l[i][1] === tiefe)) i--; r.i = i + 1; break; }
        case 12220: while (r.i < l.length && !(l[r.i][0] === 22210 && l[r.i][1] < tiefe)) r.i++; r.i++; break;
        case 12320: z.fig[f.id].weggeraeumt = true; if (neben) return false; break;
        case 12330: f.stapel.push({ l: a === 0 ? 'g.' + a2 : a2 + '.' + (a3 - 1), i: 0 }); break;
        case 'flamme': if (a2) z.flammen[a] = [a3, a4]; else delete z.flammen[a]; break;
        case 'flammenaus': z.flammen = {}; break;
        default: throw new Error('Unbekannter Befehl ' + c);
      }
    }
    throw new Error('Endloser Ablauf in ' + f.stapel.map(s => s.l + ':' + s.i));
  }
  _feld(g, was) { return [1, g.x, g.y, g.dir][was] || 0; }
  _wenn(b, f) {
    const [, , art, a, c, d, e] = b;
    if (art === 0) return this.an(a) === (c === 0);
    if (art === 1) { const x = this.wert(a), y = c === 0 ? d : this.wert(d); return [x === y, x >= y, x <= y, x > y, x < y, x !== y][e]; }
    if (art === 6) return this.wer(a, f.id).dir === c;
    return false;
  }

  // ── Takt ── e: { dir: 0–3 oder null, tu: gerade gedrückt }
  schritt(e = {}) {
    const z = this.z; z.takte++;
    const schritt = this.schnell ? 1 : z.blende.flott ? SCHNELLBLENDE : BLENDE; if (z.uhr) { if (z.uhr.t % 30 === 0) this.klang('clock', 45, z.uhr.t % 60 ? 88 : 100, 50); if (++z.uhr.t >= z.uhr.d) delete z.uhr; } if (z.knall && ++z.knall.t >= z.knall.d) delete z.knall; z.blende.jetzt = z.blende.ziel > z.blende.jetzt ? Math.min(z.blende.ziel, z.blende.jetzt + schritt) : Math.max(z.blende.ziel, z.blende.jetzt - schritt);
    if (z.ton.t < z.ton.d) { z.ton.t++; z.ton.jetzt = z.ton.von + (z.ton.ziel - z.ton.von) * z.ton.t / z.ton.d; }
    for (const i in z.bilder) { const p = z.bilder[i]; if (p.t < p.d) { p.t++; p.deckt = p.von + (p.ziel - p.von) * p.t / p.d; } }
    for (const g in this.k.gemeinsam) { const q = this.k.gemeinsam[g]; if (q.start === 4 && (!q.wenn || this.an(q.wenn))) this._nebenher('g.' + g, null); }
    for (const id in z.fig) { const p = this.seite(id); if (p && p.start === 4 && p.tun.length) this._nebenher(id + '.' + z.fig[id].seite, +id); }
    this._von_selbst();
    if (z.haupt && !(z.frage && !z.frage.neben) && !this.laufe(z.haupt, null)) { z.haupt = null; this._von_selbst(); }
    this._held(e);
    for (const id in z.fig) { const f = z.fig[id]; if (!f.weggeraeumt) { this.bewege(f, id); this.bildwechsel(f); } }
  }
  _von_selbst() {
    const z = this.z; if (!z.haupt && !z.schlange.length && !z.frage) for (const id in z.fig) { const p = this.seite(id); if (p && p.start === 3 && p.tun.length) { this.starte(id, z.fig[id].seite); break; } }
    this._naechster();
  }
  _nebenher(l, id) {
    const z = this.z; if (z.frage) return;      // während einer Textbox ruhen die Abläufe im Hintergrund
    const f = z.neben[l] = z.neben[l] || { id, stapel: [{ l, i: 0 }], w: 0 };
    if (!this.laufe(f, l)) delete z.neben[l];
  }
  _held(e) {
    const z = this.z, h = z.held, lief = h.rest > 0; this.bewege(h, null);
    if (lief && !h.rest && !h.weg && !z.haupt) this.ausloesen(h.x, h.y, [1, 2], true);
    if (this.heldFrei && !h.rest) {
      if (e.tu) { if (!this.ausloesen(h.x, h.y, [0], true) || this.heldFrei) { const x = h.x + DX[h.dir], y = h.y + DY[h.dir]; this.ausloesen(x, y, [0, 1, 2], false); } }
      else if (e.dir != null) { this.schaue(h, e.dir); if (this.kann(h, e.dir)) this.gehe(h, DX[e.dir], DY[e.dir]); else this.ausloesen(h.x + DX[e.dir], h.y + DY[e.dir], [1, 2], false); }
    }
    this.bildwechsel(h);
  }
  /** Ohne Ton und Anzeige vorspulen: bis zur nächsten Aufblende, einer Auswahl, dem Ende oder bis man wieder selbst läuft. */
  vorspulen() {
    this.schnell = true; const von = this.ereignisse.length; let auf = false;
    for (let n = 0; n < 60 * 60 * 20; n++) {
      const q = this.z.frage; if (q && q.art !== 'text') break; if (q) this.antwort();
      const m = this.ereignisse.length; this.schritt();
      if (this.ereignisse.slice(m).some(x => x.art === 'auf')) auf = true;
      if (auf && n > 30 && this.z.blende.jetzt === 0) break;
      if (this.heldFrei && !this.z.held.rest && n > 2) break;
    }
    this.schnell = false; const letzte = this.ereignisse.filter((x, i) => i >= von && x.art === 'musik').pop(); this.ereignisse.length = von; if (letzte) this.ereignisse.push(letzte);
  }
}
