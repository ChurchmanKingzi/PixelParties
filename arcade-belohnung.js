// ═══════════════════════════════════════════════════════════════════
//  ARCADE: BELOHNUNG FÜR DEN ABSCHLUSS EINES SPIELS
//  Welche Skins ein Spiel bringt, steht bei ihm in `arcade/spiele.json` (`skins`). Jeder Skin wird neu freigeschaltet oder, wenn man ihn schon hat, steigt
//  sein Rahmen um einen Rang. Das gibt es je Konto und Spiel genau EINMAL (Spielgestalter 31.12.2026): Der Abschluss wird in `arcade_completions` vermerkt,
//  und nur wer die Zeile wirklich NEU anlegt, bekommt etwas; so zählen auch zwei gleichzeitige Meldungen nur einmal.
//  Reine Logik; Datenbank und Skin-Vergabe reicht server.js herein. Neue Belohnung für ein Spiel: nur `skins` eintragen.
// ═══════════════════════════════════════════════════════════════════
'use strict';
const fs = require('fs');
const path = require('path');
const LISTE = path.join(__dirname, 'arcade', 'spiele.json');
const TABELLE = `CREATE TABLE IF NOT EXISTS arcade_completions (
    user_id TEXT NOT NULL,
    game_id TEXT NOT NULL,
    completed_at INTEGER DEFAULT (unixepoch()),
    PRIMARY KEY (user_id, game_id)
  )`;

/** Skins eines Spiels; null = dieses Spiel gibt es nicht. */
function skinsVon(spielId, datei = LISTE) {
  if (typeof spielId !== 'string' || !/^[a-z0-9-]{1,40}$/.test(spielId)) return null;
  const sp = (JSON.parse(fs.readFileSync(datei, 'utf8')).spiele || []).find(s => s.id === spielId && !s.geheim);
  return sp ? (Array.isArray(sp.skins) ? sp.skins : []) : null;
}
/** gibSkin(userId, skin) → { isNew, dupes } oder null (höchster Rang schon erreicht); heldVon(skin) → Held oder null.
 *  Liefert null (unbekanntes Spiel) oder { neu, skins: [{ skinName, heroName, isNew, dupes }] }. */
async function abschluss({ db, userId, spielId, gibSkin, heldVon, datei }) {
  const liste = skinsVon(spielId, datei); if (!liste || !userId) return null;
  const r = await db.run('INSERT OR IGNORE INTO arcade_completions (user_id, game_id) VALUES (?, ?)', [userId, spielId]);
  if (!r || !r.rowsAffected) return { neu: false, skins: [] };
  const skins = [];
  for (const skinName of liste) {
    const heroName = heldVon(skinName); if (!heroName) { console.warn('[Arcade] Skin ohne Held:', skinName); continue; }
    try { const got = await gibSkin(userId, skinName); if (got) skins.push({ skinName, heroName, isNew: got.isNew, dupes: got.dupes }); } catch (e) { console.error('[Arcade] Skin nicht vergeben:', skinName, e.message); }
  }
  return { neu: true, skins };
}
module.exports = { TABELLE, skinsVon, abschluss };
