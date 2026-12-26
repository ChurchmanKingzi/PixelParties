// ═══════════════════════════════════════════
//  Angriffsbild von „Future Tech Mecha Pilot Heinz": der dicke rote Laser aus dem Werbefilm
//  (Spielgestalter 23.12.2026: Standard-Attack-Animation dieses Helden, sie ÜBERSCHREIBT die Bilder der jeweiligen Attack).
//
//  Nur Darstellung, keine Regeln. Ablauf einer Attack, die er ausführt:
//    • `engine._fireAttackDeclare` (Zielwahl steht, der Schaden kommt gleich) ruft `oeffnen`: Ereignis `play_heinz_laser` { from, targets, folgeMs } (Client: app-fx-137), danach
//      steht das Schild `engine._heinzLaser`, bis jedes Ziel seinen Treffer bekommen hat.
//    • `_broadcastEvent` fragt `schluckt`: Rammen, Hiebe, Geschosse … der Karte entfallen, solange ihr Ziel noch aussteht. Was danach kommt (Betäubung, Gift, Heilung …) spielt normal.
//    • `_delay` fragt `wartezeit`: die Pausen der entfallenen Bilder schrumpfen auf die Zeit bis zum Einschlag.
//    • `actionDealDamage`, `actionDealTrueDamage`, `processCreatureDamageBatch` warten mit `treffer` auf den Einschlag am jeweiligen Ziel — der Schaden fällt mit dem Laser.
//  Attacks ohne `_fireAttackDeclare` (sie besiegen, rauben, werfen …) fragen `statt(engine, quelle, ziel)`: `true` = der Laser hat eingeschlagen, die eigenen Bilder weglassen.
//  Ausgenommen: Duel/Clash of Champions/The Final Trial (`quelle._ohneLaser`: beide Helden krachen in der Bildmitte zusammen) und Attacks mit Pfeilen (dort spielt die Pfeilsalve).
// ═══════════════════════════════════════════
const HELD = 'Future Tech Mecha Pilot Heinz';
const TREFFER_MS = 600;   // Ereignis → Einschlag (app-fx-137 `HEINZ_TREFFER`)
const FOLGE_MS = 140;     // Abstand der Laser bei mehreren Zielen
const FRIST_MS = 2500;    // so lange nach dem letzten Einschlag darf das Schild noch schlucken (Ziel vorher weg, Attack verpufft)

const zone = (z) => ({ owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.type === 'hero' ? -1 : (z.slotIdx ?? z.zoneSlot ?? -1) });
const key = (z) => `${z.owner}|${z.heroIdx}|${z.zoneSlot == null || z.zoneSlot < 0 ? -1 : z.zoneSlot}`;

/** Zone des angreifenden Heinz (Brettseite) oder null. */
function schuetze(engine, quelle) {
  if (!quelle || quelle._ohneLaser || !engine.room || engine._fastMode || engine._inMctsSim || engine._aborted) return null;
  const owner = quelle.heroOwner ?? quelle.owner ?? quelle.controller;
  const durch = engine.gs?._spellCasterOverride;   // eine Kreatur in seiner Spalte führt die Attack aus, nicht er
  if (durch && durch.owner === owner && durch.heroIdx === quelle.heroIdx) return null;
  const held = engine.gs?.players?.[owner]?.heroes?.[quelle.heroIdx];
  return held?.name === HELD ? { owner, heroIdx: quelle.heroIdx, zoneSlot: -1 } : null;
}

/** Laser auf alle Ziele; `ab` = andere Startzone (Ricochet: vom letzten Einschlag weiter). Rückgabe: das Schild oder null. */
function oeffnen(engine, quelle, ziel, ab) {
  engine._heinzLaser = null;
  const von = schuetze(engine, quelle);
  if (!von || (engine._pfeilSchild && engine._pfeilSchild.aktiv)) return null;
  const ziele = (Array.isArray(ziel) ? ziel : [ziel]).filter((z) => z && Number.isInteger(z.owner) && Number.isInteger(z.heroIdx)).map(zone).filter((z) => key(z) !== key(von));
  if (!ziele.length) return null;
  engine._broadcastEvent('play_heinz_laser', { from: ab || von, targets: ziele, folgeMs: FOLGE_MS });
  const jetzt = Date.now(), offen = new Map(); engine._heinzLaserZeit = jetzt;
  ziele.forEach((z, i) => offen.set(key(z), jetzt + TREFFER_MS + i * FOLGE_MS));
  return (engine._heinzLaser = { von: key(von), quelle: von, offen, letzter: Math.max(...offen.values()), durch: false });
}

const BILDER = new Set(['play_zone_animation', 'play_projectile_animation', 'play_ram_animation', 'play_beam_animation', 'play_weapon_barrage', 'play_screen_shake', 'punch_impact', 'play_critical_charge']);
/** Gehört dieses Ereignis zum entfallenden Bild der Attack? Nur Bilder am Angreifer, an einem noch offenen Ziel oder vom Angreifer aus. */
function schluckt(engine, event, data) {
  const L = engine._heinzLaser;
  if (Date.now() > L.letzter + FRIST_MS) { engine._heinzLaser = null; return false; }
  if (!BILDER.has(event)) { if (event === 'play_pusher_fling' || event === 'play_card_throw') L.durch = true; return false; }
  if (event === 'play_screen_shake' || event === 'play_weapon_barrage') return true;
  const an = data?.sourceOwner != null ? { owner: data.sourceOwner, heroIdx: data.sourceHeroIdx, zoneSlot: data.sourceZoneSlot } : { owner: data?.owner, heroIdx: data?.heroIdx, zoneSlot: data?.zoneSlot };
  return key(an) === L.von || L.offen.has(key(an)) || (Array.isArray(data?.targets) && data.targets.some((z) => z && L.offen.has(key(z))));   // Brett-Bilder (Backstab …) nennen ihre Ziele in `targets`
}

/** Pause der Karte zwischen ihren (entfallenen) Bildern: nur noch bis zum nächsten Einschlag. Läuft doch ein eigenes Bild (Pusher schleudert die Kreatur), gilt ab da die Pause der Karte. */
function wartezeit(engine, ms) {
  const L = engine._heinzLaser, jetzt = Date.now();
  if (L.fest || L.durch || !L.offen.size || jetzt > L.letzter + 400) return ms;
  return Math.max(0, Math.min(...L.offen.values()) - jetzt);
}

async function bis(engine, L, zeit) {
  const rest = zeit - Date.now();
  if (rest <= 0) return;
  L.fest = true;
  try { await engine._delay(rest); } finally { L.fest = false; }
}

/** Vor dem Schaden dieses Angreifers: auf den Einschlag am Ziel warten, das Ziel ist danach erledigt. `ort` = { owner, heroIdx, zoneSlot }. */
async function treffer(engine, quelle, ort) {
  const L = engine._heinzLaser;
  if (!L || !quelle || (quelle.heroOwner ?? quelle.owner ?? quelle.controller) !== L.quelle.owner || quelle.heroIdx !== L.quelle.heroIdx) return;
  const k = ort && L.offen.has(key(ort)) ? key(ort) : (L.offen.size === 1 ? [...L.offen.keys()][0] : null);   // umgelenkter Treffer: das eine offene Ziel
  if (k == null) return;
  await bis(engine, L, L.offen.get(k));
  L.offen.delete(k);
  if (!L.offen.size && engine._heinzLaser === L) engine._heinzLaser = null;
}

/** Schlusspause eines langen Attack-Bildes (`ENDE_MS` seit `seit`): lief stattdessen der Laser, ist nach dessen Ausklang (~700 ms) nichts mehr zu sehen. */
const nachlauf = (engine, seit, ms) => (engine._heinzLaserZeit >= seit - 50 ? Math.min(ms, 700) : ms);

/** Für Attacks ohne Angriffsfenster (und negierte Attacks): Laser spielen und den Einschlag abwarten. `false` = kein Heinz, eigene Bilder spielen. */
async function statt(engine, quelle, ziel, ab) {
  const L = oeffnen(engine, quelle, ziel, ab);
  if (!L) return false;
  await bis(engine, L, L.letzter);
  if (engine._heinzLaser === L) engine._heinzLaser = null;
  return true;
}

module.exports = { HELD, TREFFER_MS, FOLGE_MS, oeffnen, schluckt, wartezeit, treffer, nachlauf, statt };
