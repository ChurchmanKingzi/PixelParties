// Sprech-Stimmen (Spielgestalter 8.12.2026: „Wenn Charaktere sprechen – erstmal ausschließlich bei wörtlicher Rede – sollen passend
// zum Einblenden ihrer Silben und Worte Sounds spielen, wie in Undertale. Jeder Charakter hat seine eigene Stimme, in Tempo und Höhe
// stark verschieden.“)
// • Nur WÖRTLICHE REDE klingt: Zeichen zwischen "…" bzw. “…” einer Zeile, deren Sprecher bekannt ist (hist.who) und die kein
//   Gedanke ist. Erzählung bleibt stumm und läuft im alten Takt (20 ms je Zeichen); Rückblick und Überspringen sind stumm.
// • Stimme je Figur aus window.PP_VOICES (voices-data.js, erzeugt von tools/voices.py aus der Bibel), sonst aus der ID gestreut.
// • Klang: kurze Chiptune-Blips per WebAudio (Rechteck mit Tastgrad, Dreieck, Sägezahn; Flüstern = gefiltertes Rauschen), je Silbe
//   (Vokalgruppe/Wortanfang) oder jeder n-te Buchstabe; Tonhöhe je Buchstabe fest gestreut (gleiches Wort ≈ gleiche Melodie),
//   Frage hebt das letzte Wort, GROSSBUCHSTABEN und ! sind lauter. Das Schreibtempo in Anführungszeichen ist das der Stimme,
//   Satzzeichen machen Pausen. Lautstärke folgt dem ♪-Schalter (audioOn) und startet erst nach der ersten Eingabe (audioUnlocked).
(function(){
  const VOW = /[aeiouyäöüàáâéèêíìîóòôúùûæø]/i, LET = /[\p{L}\p{N}]/u;
  const OPEN = { '"': 1, '“': 1 }, CLOSE = { '"': 1, '”': 1 };
  let ctx = null, master = null, noiseBuf = null, waves = {}, lastAt = 0;
  function hash(s){ let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function voiceOf(who){
    const r = (window.PP_VOICES || {})[who];
    if (r) return { f: r[0], t: r[1], j: r[2], d: r[3], w: r[4], g: r[5], v: r[6], m: r[7], p: r[8] };
    const h = hash(String(who || '?'));
    return { f: 110 * Math.pow(2, (h % 25) / 12) * ((h >> 5) & 1 ? 1 : 2), t: 24 + (h >> 7) % 22, j: 1 + (h >> 11) % 4, d: 36 + (h >> 13) % 40,
      w: ['sq50', 'sq25', 'sq12', 'tri', 'saw'][(h >> 17) % 5], g: 0, v: 1, m: (h >> 20) % 3 === 0 ? 2 : 0, p: 1 };
  }
  // Plan einer Zeile: je sichtbarem Zeichen (Index im Klartext der Segmente) die Wartezeit danach und ggf. ein Blip.
  function plan(who, plain){
    const vo = voiceOf(who), n = plain.length, delay = new Array(n), blip = new Array(n);
    let q = false, cnt = 0;
    for (let i = 0; i < n; i++) {
      const c = plain[i];
      if (!q && OPEN[c]) { q = true; delay[i] = 20; blip[i] = null; continue; }
      if (q && CLOSE[c]) { q = false; delay[i] = 20; blip[i] = null; continue; }
      if (!q) { delay[i] = 20; blip[i] = null; continue; }
      let dl = vo.t; const nx = plain[i + 1] || '';
      if (c === ',' || c === ';' || c === ':') dl = vo.t * 4 * vo.p;
      else if (c === '—' || c === '–') dl = vo.t * 4 * vo.p;
      else if (c === '…') dl = vo.t * 7 * vo.p;
      else if (c === '.' && nx === '.') dl = vo.t * 2.5 * vo.p;
      else if ((c === '.' || c === '!' || c === '?') && (nx === ' ' || CLOSE[nx] || !nx)) dl = vo.t * 7 * vo.p;
      delay[i] = Math.max(12, Math.min(420, Math.round(dl)));
      blip[i] = null;
      if (!LET.test(c)) continue;
      const pv = plain[i - 1] || ' ', wordStart = !LET.test(pv) && pv !== "'" && pv !== '’';
      if (wordStart) cnt = 0;
      let on;
      if (vo.m > 0) on = (cnt++ % vo.m) === 0;
      else on = wordStart || (VOW.test(c) && !VOW.test(pv));
      if (!on) continue;
      // Wort bestimmen: Großschreibung, Frage-/Ausrufezeichen am Wortende
      let e = i; while (e < n && (LET.test(plain[e]) || plain[e] === "'" || plain[e] === '’')) e++;
      let s0 = i; while (s0 > 0 && (LET.test(plain[s0 - 1]) || plain[s0 - 1] === "'" || plain[s0 - 1] === '’')) s0--;
      const word = plain.slice(s0, e), end = plain[e] || '';
      const caps = word.length > 1 && word === word.toUpperCase() && /\p{Lu}/u.test(word);
      let semi = ((c.toLowerCase().charCodeAt(0) * 37) % 9 - 4) / 4 * vo.j;   // je Buchstabe fest gestreut
      if (end === '?') semi += 2 + vo.j * 0.6;
      if (caps) semi += 2;
      blip[i] = { semi, loud: caps ? 1.35 : (end === '!' ? 1.18 : 1) };
    }
    return { vo, delay, blip };
  }
  function ensure(){
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    // Rechteck mit Tastgrad 12,5 / 25 % als Fourier-Reihe (Chiptune-Pulswellen)
    const pulse = (duty) => { const N = 48, re = new Float32Array(N), im = new Float32Array(N); for (let k = 1; k < N; k++) { re[k] = 2 / (k * Math.PI) * Math.sin(Math.PI * k * duty); } return ctx.createPeriodicWave(re, im); };
    waves.sq25 = pulse(0.25); waves.sq12 = pulse(0.125);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  // Pegel je Klangfarbe auf gleiche Effektivlautstärke (Rechteck 50 % = 1, Puls 25 % ≈ 0,58, Puls 12,5 % ≈ 0,38, Dreieck/Säge ≈ 0,58);
  // tiefe Stimmen etwas angehoben (das Ohr hört tiefe Töne leiser).
  const LEVEL = { sq50: 0.075, sq25: 0.125, sq12: 0.19, tri: 0.13, saw: 0.125, nz: 1.3 };
  // Effekt-Regler des Spiels (app-shared.jsx, pp_sfx_volume, Vorgabe 0,2 bzw. 0,34 am Finger) gilt auch für die Stimmen: Faktor
  // relativ zur Vorgabe 0,2; ohne Spiel drumherum (Artefakt) bleibt er 1. Einmal je Sekunde nachgelesen.
  let volAt = -1e9, volK = 1;
  function sfxK(){
    const t = performance.now(); if (t - volAt < 1000) return volK; volAt = t;
    let v = null;
    try { const P = window.parent; if (P && P !== window && typeof P._ppSfxVolume === 'number') v = P._ppGetSfxVolume ? P._ppGetSfxVolume() : P._ppSfxVolume; } catch (e) {}
    if (v == null) { try { const x = parseFloat(localStorage.getItem('pp_sfx_volume')); if (Number.isFinite(x)) v = x; } catch (e) {} }
    volK = v == null ? 1 : Math.max(0, Math.min(5, v / 0.2));
    return volK;
  }
  function play(vo, b){
    const k = sfxK(); if (k <= 0) return;
    const c = ensure(); if (!c) return;
    const now = c.currentTime, nowMs = performance.now();
    if (nowMs - lastAt < Math.min(vo.d * 0.55, 60)) return;   // zu dicht: Blips nicht überlagern
    lastAt = nowMs;
    const dur = vo.d / 1000, f = vo.f * Math.pow(2, b.semi / 12), g = c.createGain();
    const peak = k * (LEVEL[vo.w] || 0.1) * vo.v * b.loud * Math.max(0.85, Math.min(1.4, Math.pow(200 / f, 0.3)));
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(peak, now + 0.004);
    g.gain.setValueAtTime(peak, now + dur * 0.55); g.gain.linearRampToValueAtTime(0.0001, now + dur);
    g.connect(master);
    if (vo.w === 'nz') {
      const s = c.createBufferSource(); s.buffer = noiseBuf; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 6;
      bp.frequency.setValueAtTime(f * 4, now); if (vo.g) bp.frequency.linearRampToValueAtTime(f * 4 * Math.pow(2, vo.g / 12), now + dur);
      s.connect(bp); bp.connect(g); s.start(now, Math.random() * 0.4); s.stop(now + dur + 0.02);
      return;
    }
    const o = c.createOscillator();
    if (waves[vo.w]) o.setPeriodicWave(waves[vo.w]); else o.type = vo.w === 'tri' ? 'triangle' : vo.w === 'saw' ? 'sawtooth' : 'square';
    o.frequency.setValueAtTime(f, now); if (vo.g) o.frequency.linearRampToValueAtTime(f * Math.pow(2, vo.g / 12), now + dur);
    o.connect(g); o.start(now); o.stop(now + dur + 0.02);
  }
  window.ppVoice = { plan, play, voiceOf, warm: () => ensure() };
})();
