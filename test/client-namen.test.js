'use strict';
// Jeder freie Name im Client muss irgendwo definiert sein: Die Client-Dateien teilen sich EINEN globalen Namensraum, ein vergessener Helfer fällt sonst erst
// als `ReferenceError` mitten in einer Animation auf (Chimären-Biss `ppFx72Zacken`, 12/2026).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const B = require('../scripts/vendor/babel.min.js');
const parser = B.packages.parser;
const traverse = B.packages.traverse.default || B.packages.traverse;

const PUB = path.join(__dirname, '..', 'public');
const BROWSER = new Set([...Object.getOwnPropertyNames(globalThis), ...`
  window document navigator location localStorage sessionStorage history requestAnimationFrame cancelAnimationFrame getComputedStyle Image Audio
  HTMLElement Element Node MutationObserver ResizeObserver IntersectionObserver PerformanceObserver innerWidth innerHeight devicePixelRatio matchMedia
  screen alert confirm prompt React ReactDOM io CSS OffscreenCanvas ImageData Path2D DOMParser FileReader XMLHttpRequest HTMLImageElement
  HTMLCanvasElement HTMLMediaElement SVGElement createImageBitmap self top parent opener scrollTo scrollX scrollY visualViewport CSSStyleSheet FontFace
  DOMRect DOMMatrix requestIdleCallback cancelIdleCallback Notification Worker caches indexedDB open close AudioContext webkitAudioContext
  speechSynthesis arguments CanvasRenderingContext2D customElements ShadowRoot KeyboardEvent MouseEvent PointerEvent TouchEvent module require exports
  define google DocumentFragment CSSStyleDeclaration HTMLVideoElement HTMLInputElement CSSStyleRule addEventListener removeEventListener dispatchEvent
  DataTransfer Text NodeFilter CSSAnimation
  HTMLTextAreaElement CanvasGradient CanvasPattern Animation KeyframeEffect`.split(/\s+/)]);

test('Client: keine undefinierten Namen', () => {
  const dateien = fs.readdirSync(PUB).filter(f => /^app-.*\.jsx$/.test(f) || /\.js$/.test(f));
  const bekannt = new Set(BROWSER), frei = [];
  for (const f of dateien) {
    const ast = parser.parse(fs.readFileSync(path.join(PUB, f), 'utf-8'), { sourceType: 'script', plugins: ['jsx'], allowReturnOutsideFunction: true });
    traverse(ast, {
      Program(p) {
        for (const n in p.scope.bindings) bekannt.add(n);
        for (const n in p.scope.globals) frei.push([n, `${f}:${p.scope.globals[n].loc.start.line} ${n}`]);
      },
      AssignmentExpression(p) {
        const l = p.node.left;
        if (l.type === 'MemberExpression' && !l.computed && /^(window|globalThis|self|root|global)$/.test(l.object.name || '')) bekannt.add(l.property.name);
      },
      CallExpression(p) {
        if (p.get('callee').matchesPattern('Object.assign') && p.node.arguments[0]?.name === 'window') for (const q of p.node.arguments[1]?.properties || []) if (q.key) bekannt.add(q.key.name || q.key.value);
      },
    });
  }
  const fehlend = frei.filter(([n]) => !bekannt.has(n)).map(([, wo]) => wo);
  assert.deepStrictEqual(fehlend, []);
});
