'use strict';
const $ = (id) => document.getElementById(id);
const headers = () => ({ Authorization: 'Bearer ' + $('token').value.trim() });

async function loadStatus() {
  const r = await fetch('/api/admin/status', { headers: headers() });
  if (!r.ok) {
    $('status').textContent = r.status === 401 ? 'Token falsch.' : 'Fehler ' + r.status;
    $('downloads').hidden = true;
    return;
  }
  const s = await r.json();
  $('status').textContent =
    `Studie:              ${s.studyId}${s.placeholderMode ? '  (PLATZHALTER-MODUS)' : ''}\n` +
    `Zugeteilt:           ${s.assigned}\n` +
    `Begonnen:            ${s.started}\n` +
    `Abgeschlossen:       ${s.completed}\n` +
    `Zellen:              ${s.cells} (Reihenfolge × Stimmen-Zuordnung)\n` +
    `Zuteilungen je Zelle: min ${s.minPerCell}, max ${s.maxPerCell}\n\n` +
    `Abgeschlossene Durchgänge je Roboter+Stimme:\n` +
    Object.entries(s.completedPerPairing).sort().map(([k, v]) => `  ${k}: ${v}`).join('\n');
  $('downloads').hidden = false;
}

async function download(format) {
  const sep = $('semi').checked ? '&sep=semicolon' : '';
  const r = await fetch(`/api/admin/export?format=${format}${sep}`, { headers: headers() });
  if (!r.ok) return alert('Download fehlgeschlagen (' + r.status + ')');
  const blob = await r.blob();
  const name = (r.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name ? name[1] : `export.${format === 'json' ? 'json' : 'csv'}`;
  a.click();
  URL.revokeObjectURL(a.href);
}

$('load').addEventListener('click', loadStatus);
$('token').addEventListener('keydown', (e) => e.key === 'Enter' && loadStatus());
document.querySelectorAll('[data-format]').forEach((b) => b.addEventListener('click', () => download(b.dataset.format)));
