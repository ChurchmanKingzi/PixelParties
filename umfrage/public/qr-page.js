'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const canvas = $('qr');
  let current = null;

  function show(url) {
    $('err').textContent = '';
    try {
      current = { url, qr: QR.encode(url) };
    } catch (e) {
      $('err').textContent = 'Daraus lässt sich kein QR-Code erzeugen: ' + e.message;
      return;
    }
    QR.toCanvas(current.qr, canvas, 12, 4);
    $('url').textContent = url;
    $('edit').value = url;
  }

  function save(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  $('print').addEventListener('click', () => window.print());
  $('png').addEventListener('click', () => canvas.toBlob((b) => b && save(b, 'umfrage-qr.png'), 'image/png'));
  $('svg').addEventListener('click', () => current && save(new Blob([QR.toSvg(current.qr)], { type: 'image/svg+xml' }), 'umfrage-qr.svg'));
  $('apply').addEventListener('click', () => {
    const v = $('edit').value.trim();
    if (/^https?:\/\//i.test(v)) show(v);
    else $('err').textContent = 'Bitte eine Adresse mit https:// angeben.';
  });
  $('edit').addEventListener('keydown', (e) => e.key === 'Enter' && $('apply').click());

  fetch('study.json', { cache: 'no-store' })
    .then((r) => r.json())
    .then((c) => {
      const cfg = c.robots ? c : c.de || Object.values(c)[0];
      if (cfg && cfg.title) {
        $('title').textContent = cfg.title;
        document.title = 'QR-Code – ' + cfg.title;
      }
    })
    .catch(() => {});

  // Standard: die Adresse dieser Umfrage (der Ordner dieser Seite, also auch unter einem Unterpfad wie /umfrage/ richtig)
  show(new URL('./', location.href).href);
})();
