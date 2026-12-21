'use strict';
// itch.io-Einbettung (deploy/itch-web/index.html): Der Server muss das Spiel in itch.io-iframes erlauben, die Huelle muss auf das echte Spiel zeigen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
const huelle = fs.readFileSync(path.join(ROOT, 'deploy', 'itch-web', 'index.html'), 'utf8');

test('frame-ancestors erlaubt itch.io UND html-classic.itch.zone (der unmittelbare Elternrahmen eines hochgeladenen HTML5-Spiels)', () => {
  const m = /const FRAME_ANCESTORS = \[([\s\S]*?)\]\.join/.exec(server);
  assert.ok(m, 'FRAME_ANCESTORS nicht gefunden');
  for (const h of ["'self'", 'https://itch.io', 'https://*.itch.io', 'https://html-classic.itch.zone']) assert.ok(m[1].includes(h), h + ' fehlt in frame-ancestors');
  assert.match(server, /Content-Security-Policy', `frame-ancestors \$\{FRAME_ANCESTORS\}/);
  assert.ok(!/X-Frame-Options/i.test(server), 'X-Frame-Options wuerde das Einbetten wieder verbieten');
});

test('eingebettete Anmeldung: Cookies SameSite=None + Secure + Partitioned, nur auf Anforderung des Clients', () => {
  assert.match(server, /req\.get\('x-pp-embedded'\) === '1' && process\.env\.COOKIE_SECURE === '1'/);
  assert.match(server, /'; Partitioned'/);
  assert.match(server, /sameSite: 'none', secure: true/);
  assert.ok(!/res\.cookie\('pp_(token|remember)'/.test(server), 'pp_token/pp_remember muessen ueber setzeCookie laufen (sonst fehlt Partitioned)');
  const shared = fs.readFileSync(path.join(ROOT, 'public', 'app-shared.jsx'), 'utf8');
  assert.match(shared, /'x-pp-embedded': '1'/);
});

test('Huelle: iframe auf das Spiel, Vollbild/Ton/Zwischenablage erlaubt, Statistik-Quelle itch', () => {
  assert.match(huelle, /<iframe[^>]*src="https:\/\/pixelpartiestcg\.com\/\?utm_source=itch"/);
  assert.match(huelle, /allow="[^"]*fullscreen[^"]*"/);
  assert.match(huelle, /allow="[^"]*autoplay[^"]*"/);
  assert.match(huelle, /allowfullscreen/);
});
