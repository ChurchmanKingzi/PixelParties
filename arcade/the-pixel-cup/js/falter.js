// THE PIXEL CUP, Kern: Beatos goldene Falter, das Kätzchen und der Windstoß (Spielgestalter 2.1.2027). Zeichnet nicht und läuft in Node. Gerufen von kampf.js.
// Alles zielt auf den NÄCHSTEN Gegner (`k.andere(von)`), nie auf „den“ Gegner: Später kämpfen drei und mehr.
//   passiv   Jeder Schaden an Beato lässt Falter aufsteigen: einen, dazu einen je fünf Schaden. Langsam, kurzlebig; Berührung verwandelt in ein Kätzchen.
//   wolke    W: schneller, zielsuchend, kurzlebig; je Treffer 1 Schaden ohne Rückstoß und ohne Unverwundbarkeit. Fünf Treffer kurz hintereinander: Kätzchen.
//   schwarm  S: umkreist Beato als großen Falter und vergeht nicht; je Berührung 1 Schaden und Kätzchen.
// Jeder Falter platzt wie eine Seifenblase, wenn er getroffen hat oder von einem gegnerischen Geschoss getroffen wird (Explosionen, Luftsterne, Windstöße, fremde Falter).
import { ACHT } from './figur.js';
import { biege } from './zielhilfe.js';
import { innen } from './arenen.js';
import { dingBei, beschaedige } from './objekte.js';
const TAUMEL = 2.5;      // wie TAUMELPAUSE in kampf.js: auch eine Verwandlung zählt als Taumeln
const abstand = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / .72);
// KATZE: Sekunden als Kätzchen je nach Ursache. KATZENFREI: So lange danach lässt sich niemand erneut verwandeln (sonst bliebe man ewig Katze); nach einer kurzen Verwandlung entsprechend kürzer.
export const KATZE = { passiv: .9, wolke: 1.1, schwarm: 1.3, d: .6 }, KATZENFREI = (dauer) => .6 + dauer * 1.5, HOECHSTENS = 40;
const ART = { passiv: { tempo: 34, leben: 2.8, lenk: 3 }, wolke: { tempo: 102, leben: 1.28, lenk: 2.2 }, schwarm: { tempo: 150, leben: Infinity, lenk: 9 } };
const SCHLUEPFEN = .6;      // So lange sind die Falter der Passive nach dem Schaden noch harmlos: zuschlagen und wieder weg lohnt sich, an ihr dranbleiben nicht
const FUENF = 5, KURZ = .9;      // so viele Wolkentreffer in so vielen Sekunden machen ein Kätzchen

export function neuerFalter(k, von, art, x, y, winkel) {
  const v = ART[art].tempo * (art === 'passiv' ? .8 : 1), z = k.zufall; if (k.falter.filter(f => f.von === von).length >= HOECHSTENS) return null;
  const f = { von, art, x, y, z: 12 + z() * 8, vx: Math.cos(winkel) * v, vy: Math.sin(winkel) * v * .8, t: 0, leben: ART[art].leben * (.85 + z() * .3), phase: z() * 6.3, bahn: z(), dreh: z() < .5 ? -1 : 1 }; k.falter.push(f); return f;
}
/** Beatos Passive: n = erlittener Schaden. */
export function aufsteigen(k, a, n) { const m = 1 + Math.floor(n / 5); for (let i = 0; i < m; i++) neuerFalter(k, a, 'passiv', a.x, a.y, k.zufall() * 6.3); k.klang('falter', a.x); }
/** W: eine ganze Wolke nach vorn. */
export function wolke(k, von, anzahl) { const [dx, dy] = ACHT[von.blick], w = Math.atan2(dy, dx); for (let i = 0; i < anzahl; i++) { const q = (i / (anzahl - 1) - .5) * 1.5 + (k.zufall() - .5) * .25, s = 6 + k.zufall() * 10; neuerFalter(k, von, 'wolke', von.x + Math.cos(w + q) * s, von.y + Math.sin(w + q) * s * .8, w + q); } }
export function schwarm(k, von, anzahl) { for (let i = 0; i < anzahl; i++) neuerFalter(k, von, 'schwarm', von.x, von.y, i / anzahl * 6.28); }
/** Der Schwarm löst sich mit der Gestalt auf. */
export function zerstreuen(k, von) { for (const f of k.falter) if (f.von === von && f.art === 'schwarm') { f.weg = true; k.zeige('glitzer', f.x, f.y, { z: f.z, ebene: 2 }); } }
export function platze(k, f) { if (f.weg) return; f.weg = true; k.zeige('platzen', f.x, f.y, { z: f.z, ebene: 2 }); k.klang('platzt', f.x); }
/** Ein Geschoss von `wer` zerstört alle fremden Falter im Umkreis. */
export function zerstoere(k, x, y, r, wer) { let n = 0; for (const f of k.falter) if (!f.weg && (!wer || f.von.team !== wer.team) && abstand(f, x, y) < r) { platze(k, f); n++; } return n; }

/** In ein Kätzchen verwandeln: laufen ja, Fähigkeiten nein, festes Kätzchen-Tempo für alle. */
export function verwandle(k, a, dauer) {
  if (a.anim === 'ko' || a.weg || a.katze > 0 || a.katzenfrei > 0 || a.schutz > 0) return false; if (a.anim === 'falter') zerstreuen(k, a);
  a.katze = a.katzenzeit = dauer; a.taumel = Math.max(a.taumel || 0, TAUMEL); if (a.aktiv) { a.vx = a.vy = 0; a.starte('idle'); } k.zeige('verwandlung', a.x, a.y, { z: 8, ebene: 2 }); k.klang('katze', a.x); k.klang('miau', a.x); return true;
}
/** Ein Stich: 1 Schaden, kein Rückstoß, keine Unverwundbarkeit, unterbricht nichts (außer Ida, die ihre Lawine auflädt). */
function stich(k, a, von) { if (a.anim === 'ko' || a.weg || a.schutz > 0) return false; k.zieheAb(a, 1, von); a.blitz = Math.max(a.blitz || 0, .05); if (a.wehrlosBeimLaden) { a.treffe([0, 0], 'treffer', .5); k.klang('verpufft', a.x); } return true; }

export function falterSchritt(k, dt) {
  for (const a of k.alle) { a.katzenfrei = Math.max(0, (a.katzenfrei || 0) - dt); if (a.katze > 0) { a.katze -= dt; if (a.katze <= 0 || a.anim === 'ko') { a.katze = 0; a.katzenfrei = KATZENFREI(a.katzenzeit); if (a.anim !== 'ko') { k.zeige('verwandlung', a.x, a.y, { z: 8, ebene: 2 }); k.klang('zurueck', a.x); } } } }
  const L = k.falter; for (let i = 0; i < L.length; i++) {
    const f = L[i]; if (f.weg) continue; f.t += dt; if (f.t >= f.leben) { f.weg = true; k.zeige('glitzer', f.x, f.y, { z: f.z, ebene: 2 }); continue; }
    const feinde = k.andere(f.von); let ziel = null, nah = 1e9; for (const a of feinde) { const d = abstand(a, f.x, f.y); if (d < nah) { nah = d; ziel = a; } }
    const { tempo, lenk } = ART[f.art]; let zx = 0, zy = 0;
    if (f.art === 'schwarm') {                           // dynamischer Schwarm: jeder zieht seine eigene Bahn um Beato, atmet ein und aus und hängt beim Fliegen etwas nach
      const w = f.phase + f.t * (2.2 + f.bahn * 1.6) * f.dreh, r = 15 + f.bahn * 15 + Math.sin(f.t * 3 + f.phase) * 5; zx = f.von.x + Math.cos(w) * r - f.x; zy = (f.von.y + Math.sin(w) * r * .72 - f.y) / .8;
      const l = Math.hypot(zx, zy) || 1, v = Math.min(260, l * 7); f.vx += (zx / l * v - f.vx) * Math.min(1, lenk * dt); f.vy += (zy / l * v * .8 - f.vy) * Math.min(1, lenk * dt); f.z = 14 + Math.sin(f.t * 4 + f.phase) * 7;
    } else {
      const w = Math.sin(f.t * 7 + f.phase) * (f.art === 'passiv' ? .9 : .5); if (ziel && f.t > (f.art === 'passiv' ? .35 : .12)) { zx = ziel.x - f.x; zy = (ziel.y - f.y) / .8; } else { zx = f.vx; zy = f.vy / .8; }
      const l = Math.hypot(zx, zy) || 1, c = Math.cos(w), s = Math.sin(w), ux = (zx * c - zy * s) / l, uy = (zx * s + zy * c) / l; f.vx += (ux * tempo - f.vx) * Math.min(1, lenk * dt); f.vy += (uy * tempo * .8 - f.vy) * Math.min(1, lenk * dt); f.z = 11 + Math.sin(f.t * 6 + f.phase) * 4;
    }
    f.x += f.vx * dt; f.y += f.vy * dt; if (f.art !== 'schwarm') [f.x, f.y] = innen(k.arena, f.x, f.y);
    const ding = dingBei(k, f.x, f.y, 2); if (ding) { if (f.art === 'passiv') { f.x -= f.vx * dt * 1.5; f.y -= f.vy * dt * 1.5; f.vx += f.dreh * 60 * dt; f.vy += 60 * dt; } else if (f.t > .1) { platze(k, f); beschaedige(k, ding, 1); continue; } }      // die Falter der Passive beißen nicht, sie flattern außen herum
    for (let j = 0; j < i; j++) { const g = L[j]; if (!g.weg && g.von.team !== f.von.team && Math.abs(g.x - f.x) < 7 && abstand(f, g.x, g.y) < 7) { platze(k, f); platze(k, g); break; } }      // fremde Falter löschen sich gegenseitig aus
    if (f.weg || !ziel || nah > (f.art === 'schwarm' ? 11 : 9)) continue;
    if (f.t < SCHLUEPFEN && f.art === 'passiv') continue;
    if (f.art === 'passiv') { if (verwandle(k, ziel, KATZE.passiv)) platze(k, f); continue; }
    if (!stich(k, ziel, f.von)) continue; platze(k, f);
    if (f.art === 'schwarm') verwandle(k, ziel, KATZE.schwarm);
    else { ziel.stiche = (ziel.stiche || []).filter(t => k.zeit - t < KURZ); ziel.stiche.push(k.zeit); if (ziel.stiche.length >= FUENF) { ziel.stiche = []; verwandle(k, ziel, KATZE.wolke); } }
  }
  k.falter = L.filter(f => !f.weg);
}

// ── A: Windstoß ──
// Kein Schaden, aber schneller Rückstoß, der mit der Strecke nachlässt. Wer mit genug Tempo gegen die Wand oder einen anderen Gegner fliegt, nimmt Schaden (`schaden` der Fähigkeit).
const BOE = { tempo: 430, brems: 2.8, leben: .4, breit: 16, kraft: 450 }, WUCHT = 200;      // WUCHT: ab diesem Tempo tut der Aufprall weh
export function windstoss(k, von) { const [dx, dy] = biege(k, von, 110); k.boeen.push({ von, dx, dy, x: von.x + dx * 12, y: von.y + dy * 9, t: 0, blick: von.blick, erwischt: new Set() }); k.klang('windstoss', von.x); }
export function boenSchritt(k, dt, schaden) {
  for (const b of k.boeen) {
    b.t += dt; const v = BOE.tempo * Math.exp(-BOE.brems * b.t); b.x += b.dx * v * dt; b.y += b.dy * v * .8 * dt; zerstoere(k, b.x, b.y, BOE.breit + 4, b.von); const ding = dingBei(k, b.x, b.y, 7); if (ding) { beschaedige(k, ding, schaden); b.t = BOE.leben; }      // am Fels ist Schluss
    for (const a of k.andere(b.von)) {
      if (ding || b.erwischt.has(a) || a.schutz > 0 || abstand(a, b.x, b.y) > BOE.breit) continue; b.erwischt.add(a); if (a.anim === 'falter') zerstreuen(k, a);
      const s = BOE.kraft * (.45 + .55 * v / BOE.tempo), fest = a.fest > 0; if (fest && !(a.aktiv && a.anim === 'a')) a.drift = [b.dx * s * .5, b.dy * s * .4]; else { a.treffe([b.dx * s, b.dy * s * .8], 'schleudern', .3); a.geweht = { von: b.von }; }      // wer gerade fest steht, wird nur ein Stück geschoben und prallt nirgends auf
      a.nachgesetzt = false; if (b.von.anim === 'a') b.von.traf = b.von.seit; k.klang('verweht', a.x);
    }
  }
  k.boeen = k.boeen.filter(b => b.t < BOE.leben);
  for (const a of k.alle) {
    if (!a.geweht) continue; const v = Math.hypot(a.vx, a.vy / .8); if (a.anim !== 'schleudern' && a.anim !== 'treffer' || v < 60) { a.geweht = null; continue; } if (v < WUCHT) continue;
    const wand = a.prall && (a.prall[0] * a.vx + a.prall[1] * a.vy) / (Math.hypot(a.vx, a.vy) || 1) > .45, von = a.geweht.von, anderer = k.andere(von).find(q => q !== a && !(q.schutz > 0) && abstand(q, a.x, a.y) < 13); if (!wand && !anderer) continue;
    if (a.prallDing) beschaedige(k, a.prallDing, schaden); a.geweht = null; const n = Math.round(schaden * Math.min(1.25, v / 340 + .35)); k.zeige('faustknall', a.x, a.y, { z: 14, ebene: 2 }); k.zeige('staub', a.x, a.y, { ebene: 0, gross: true }); k.ruckeln = Math.max(k.ruckeln, 5); k.stopp = .05; k.klang('wand', a.x);
    k.wer = von; if (anderer) k.trifft(anderer, n, [a.vx * .4, a.vy * .4], 'treffer', .1); a.vx *= -.25; a.vy *= -.25; k.zieheAb(a, n, von); k.wer = null; a.blitz = .09;
  }
}
