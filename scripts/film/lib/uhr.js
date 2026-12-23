// Virtuelle Uhr für alle Frames (Spiel-iframe + Bühne). Läuft echt, bis stage `freeze()` ruft.
(() => {
  const T = window.top === window ? window : window.top;
  const isGame = window !== window.top;
  const N = { now: performance.now.bind(performance), dateNow: Date.now.bind(Date), st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window), si: window.setInterval.bind(window), ci: window.clearInterval.bind(window), raf: window.requestAnimationFrame.bind(window), caf: window.cancelAnimationFrame.bind(window), D: Date };
  window.__native = N;
  if (!isGame) return;
  const C = window.__clk = { on: false, v: 0, d0: 0, seq: 1e6, timers: new Map(), rafs: new Map(), stat: { t: 0, r: 0 } };
  performance.now = () => C.on ? C.v : N.now();
  const dn = () => C.on ? Math.floor(C.d0 + C.v) : N.dateNow();
  Date.now = dn;
  window.Date = new Proxy(N.D, { construct(t, a) { return a.length ? new t(...a) : new t(dn()); }, apply(t, _, a) { return new t(dn()).toString(); }, get(t, k) { return k === 'now' ? dn : Reflect.get(t, k); } });
  // Zufall mit festem Startwert, damit jeder Lauf dasselbe Bild liefert
  let seed = 1234567; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  Math.random = rnd; C.reseed = (s) => { seed = s; };
  window.setTimeout = (f, ms = 0, ...a) => { const id = ++C.seq; C.timers.set(id, { at: (C.on ? C.v : N.now()) + Math.max(0, +ms || 0), f, a, id }); if (!C.on) C.arm(); return id; };
  window.setInterval = (f, ms = 0, ...a) => { const id = ++C.seq, iv = Math.max(4, +ms || 4); C.timers.set(id, { at: (C.on ? C.v : N.now()) + iv, f, a, id, iv }); if (!C.on) C.arm(); return id; };
  window.clearTimeout = window.clearInterval = (id) => { C.timers.delete(id); };
  window.requestAnimationFrame = (f) => { const id = ++C.seq; C.rafs.set(id, f); if (!C.on) C.armRaf(); return id; };
  window.cancelAnimationFrame = (id) => { C.rafs.delete(id); };
  const run = (f, a) => { try { typeof f === 'function' ? f(...a) : (0, eval)(f); } catch (e) { (C.err = C.err || []).push(String(e && e.stack || e).slice(0, 400)); } };
  C.fire = (limit) => { let guard = 0; for (;;) { let best = null; for (const t of C.timers.values()) if (t.at <= limit && (!best || t.at < best.at || (t.at === best.at && t.id < best.id))) best = t; if (!best || ++guard > 5000) break; if (C.on) C.v = Math.max(C.v, best.at); if (best.iv) best.at += best.iv; else C.timers.delete(best.id); run(best.f, best.a); } };
  C.frame = (ts) => { const r = [...C.rafs]; C.rafs = new Map(); for (const [id, f] of r) run(f, [ts]); };
  let armed = 0, ra = false;
  C.arm = () => { if (armed) return; armed = 1; N.st(() => { armed = 0; if (C.on) return; C.fire(N.now()); if (C.timers.size) C.arm(); }, 4); };
  C.armRaf = () => { if (ra) return; ra = true; N.raf((ts) => { ra = false; if (C.on) return; C.frame(ts); if (C.rafs.size) C.armRaf(); }); };
  C.freeze = () => { C.v = N.now(); C.d0 = N.dateNow() - C.v; C.on = true; };
  C.advance = (dt) => { const end = C.v + dt; C.fire(end); C.v = end; C.frame(end); };
})();
