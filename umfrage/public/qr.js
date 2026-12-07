'use strict';
/**
 * Minimaler QR-Code-Encoder ohne Abhängigkeiten: Byte-Modus, Fehlerkorrektur M, Version 1–10 (bis 213 Zeichen).
 * Reicht für Internetadressen. Aufbau nach der QR-Spezifikation (ISO/IEC 18004).
 *
 *   const qr = QR.encode('https://umfrage.example.org/');   // { size, modules: [[bool]] , version }
 *   QR.toSvg(qr)  /  QR.toCanvas(qr, canvas, pixelProModul)
 */
const QR = (() => {
  // Version -> [Korrekturbytes je Block, [[Anzahl Blöcke, Datenbytes je Block], …]] (Stufe M)
  const EC = {
    1: [10, [[1, 16]]], 2: [16, [[1, 28]]], 3: [26, [[1, 44]]], 4: [18, [[2, 32]]], 5: [24, [[2, 43]]],
    6: [16, [[4, 27]]], 7: [18, [[4, 31]]], 8: [22, [[2, 38], [2, 39]]], 9: [22, [[3, 36], [2, 37]]], 10: [26, [[4, 43], [1, 44]]],
  };
  const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };

  // ---- Galois-Körper GF(256), Polynom 0x11D
  const EXP = new Array(512);
  const LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

  function rsGenerator(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= mul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly; // höchster Koeffizient zuerst
  }
  function rsRemainder(data, deg) {
    const gen = rsGenerator(deg);
    const rem = new Array(deg).fill(0);
    for (const b of data) {
      const f = b ^ rem.shift();
      rem.push(0);
      if (f !== 0) for (let i = 0; i < deg; i++) rem[i] ^= mul(gen[i + 1], f);
    }
    return rem;
  }

  const bit = (v, i) => ((v >>> i) & 1) === 1;

  function utf8(str) {
    return Array.from(new TextEncoder().encode(str));
  }

  function dataCapacity(version) {
    const [, groups] = EC[version];
    return groups.reduce((a, [n, k]) => a + n * k, 0);
  }

  function chooseVersion(len) {
    for (let v = 1; v <= 10; v++) {
      const countBits = v < 10 ? 8 : 16;
      if (4 + countBits + len * 8 <= dataCapacity(v) * 8) return v;
    }
    throw new Error('Text zu lang für diesen QR-Encoder (max. 213 Zeichen)');
  }

  function buildCodewords(bytes, version) {
    const bits = [];
    const push = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    push(0b0100, 4); // Byte-Modus
    push(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach((b) => push(b, 8));
    const capBits = dataCapacity(version) * 8;
    push(0, Math.min(4, capBits - bits.length)); // Abschluss
    while (bits.length % 8) bits.push(0);
    for (let pad = 0xec; bits.length < capBits; pad ^= 0xec ^ 0x11) push(pad, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));

    // in Blöcke teilen, Korrekturbytes berechnen, verschränken
    const [ecLen, groups] = EC[version];
    const blocks = [];
    let pos = 0;
    for (const [n, k] of groups) {
      for (let i = 0; i < n; i++) {
        const d = data.slice(pos, pos + k);
        pos += k;
        blocks.push({ d, e: rsRemainder(d, ecLen) });
      }
    }
    const out = [];
    const maxD = Math.max(...blocks.map((b) => b.d.length));
    for (let i = 0; i < maxD; i++) blocks.forEach((b) => i < b.d.length && out.push(b.d[i]));
    for (let i = 0; i < ecLen; i++) blocks.forEach((b) => out.push(b.e[i]));
    return out;
  }

  function encode(text) {
    const bytes = utf8(text);
    const version = chooseVersion(bytes.length);
    const size = 17 + 4 * version;
    const modules = Array.from({ length: size }, () => new Array(size).fill(false));
    const isFn = Array.from({ length: size }, () => new Array(size).fill(false));
    const setFn = (x, y, dark) => {
      modules[y][x] = dark;
      isFn[y][x] = true;
    };

    // Taktmuster
    for (let i = 0; i < size; i++) {
      setFn(6, i, i % 2 === 0);
      setFn(i, 6, i % 2 === 0);
    }
    // Suchmuster mit Trennlinie
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          const x = cx + dx;
          const y = cy + dy;
          if (x >= 0 && x < size && y >= 0 && y < size) setFn(x, y, d !== 2 && d !== 4);
        }
    };
    finder(3, 3);
    finder(size - 4, 3);
    finder(3, size - 4);
    // Ausrichtungsmuster
    const al = ALIGN[version];
    for (let i = 0; i < al.length; i++)
      for (let j = 0; j < al.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setFn(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }

    const drawFormat = (mask) => {
      const data = (0 << 3) | mask; // Stufe M = 00
      let rem = data;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const bits = ((data << 10) | rem) ^ 0x5412;
      for (let i = 0; i <= 5; i++) setFn(8, i, bit(bits, i));
      setFn(8, 7, bit(bits, 6));
      setFn(8, 8, bit(bits, 7));
      setFn(7, 8, bit(bits, 8));
      for (let i = 9; i < 15; i++) setFn(14 - i, 8, bit(bits, i));
      for (let i = 0; i < 8; i++) setFn(size - 1 - i, 8, bit(bits, i));
      for (let i = 8; i < 15; i++) setFn(8, size - 15 + i, bit(bits, i));
      setFn(8, size - 8, true); // festes dunkles Modul
    };
    drawFormat(0); // reserviert die Bereiche (wird unten mit der echten Maske überschrieben)

    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const bits = (version << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFn(a, b, bit(bits, i));
        setFn(b, a, bit(bits, i));
      }
    }

    // Daten im Zickzack platzieren
    const cw = buildCodewords(bytes, version);
    let k = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++)
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? size - 1 - vert : vert;
          if (!isFn[y][x] && k < cw.length * 8) {
            modules[y][x] = bit(cw[k >>> 3], 7 - (k & 7));
            k++;
          }
        }
    }

    // beste Maske nach Strafpunkten wählen
    const MASK = [
      (x, y) => (x + y) % 2 === 0,
      (x, y) => y % 2 === 0,
      (x) => x % 3 === 0,
      (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
      (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
      (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
      (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
    ];
    const applyMask = (m) => {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!isFn[y][x] && MASK[m](x, y)) modules[y][x] = !modules[y][x];
    };
    const penalty = () => {
      let p = 0;
      const lines = [];
      for (let y = 0; y < size; y++) lines.push(modules[y]);
      for (let x = 0; x < size; x++) lines.push(modules.map((r) => r[x]));
      for (const line of lines) {
        let run = 1;
        for (let i = 1; i <= size; i++) {
          if (i < size && line[i] === line[i - 1]) run++;
          else {
            if (run >= 5) p += 3 + (run - 5);
            run = 1;
          }
        }
        const s = line.map((v) => (v ? '1' : '0')).join('');
        for (const pat of ['10111010000', '00001011101']) {
          let at = s.indexOf(pat);
          while (at !== -1) {
            p += 40;
            at = s.indexOf(pat, at + 1);
          }
        }
      }
      for (let y = 0; y < size - 1; y++)
        for (let x = 0; x < size - 1; x++) {
          const c = modules[y][x];
          if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) p += 3;
        }
      const dark = modules.flat().filter(Boolean).length;
      p += Math.floor(Math.abs((dark * 20) / (size * size) - 10)) * 10;
      return p;
    };
    let best = 0;
    let bestPen = Infinity;
    for (let m = 0; m < 8; m++) {
      applyMask(m);
      drawFormat(m);
      const p = penalty();
      if (p < bestPen) {
        bestPen = p;
        best = m;
      }
      applyMask(m); // zurücknehmen
    }
    applyMask(best);
    drawFormat(best);
    return { size, version, mask: best, modules };
  }

  /** SVG als Text; quiet = Ruhezone in Modulen (Standard 4). */
  function toSvg(qr, quiet = 4, dark = '#000', light = '#fff') {
    const n = qr.size + quiet * 2;
    let path = '';
    for (let y = 0; y < qr.size; y++) {
      let x = 0;
      while (x < qr.size) {
        if (!qr.modules[y][x]) {
          x++;
          continue;
        }
        let w = 1;
        while (x + w < qr.size && qr.modules[y][x + w]) w++;
        path += `M${x + quiet} ${y + quiet}h${w}v1h-${w}z`;
        x += w;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="${light}"/><path d="${path}" fill="${dark}"/></svg>`;
  }

  /** Zeichnet auf ein Canvas (ganzzahlige Pixel je Modul → scharf, ohne Weichzeichnen). */
  function toCanvas(qr, canvas, px = 10, quiet = 4) {
    const n = qr.size + quiet * 2;
    canvas.width = canvas.height = n * px;
    const g = canvas.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = '#000';
    for (let y = 0; y < qr.size; y++) for (let x = 0; x < qr.size; x++) if (qr.modules[y][x]) g.fillRect((x + quiet) * px, (y + quiet) * px, px, px);
    return canvas;
  }

  return { encode, toSvg, toCanvas };
})();
if (typeof module !== 'undefined') module.exports = QR;
