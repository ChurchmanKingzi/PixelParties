// Erzähleinheiten („Szenen“ für Schreibende) aus Code-Szenen. Eine Karte in writing/scenes/ deckt eine oder mehrere Code-Szenen ab
// (Frontmatter „covers:“). Diese Regeln gelten nur für den ERSTVORSCHLAG neuer Karten (sync.js); danach ist „covers:“ maßgeblich.
//   · Familien gleicher Bauart (z. B. alle Zuschau-Szenen der Placement-Runde 1) bilden eine Einheit.
//   · Tag-1-Begegnungen einer Figur (ferry_/deck_/post_/chat_/isle_/mutter_/shop_/chal_/bungalow_<id>, chat_<id>_ferry) bilden eine Einheit.
//   · Eine Szene, die nur von EINER Szene derselben Datei aufgerufen wird, gehört zu deren Einheit.
const FAMILY = [
  [/^(plw1|pla1)_/, 'pl_r1_watch'], [/^pl1_/, 'pl_r1_opponents'], [/^(plw2|pla2)_/, 'pl_r2_watch'], [/^pl2_/, 'pl_r2_opponents'],
  [/^(plw3|pla3)_/, 'pl_r3_watch'], [/^pl3_/, 'pl_r3_opponents'],
  [/^or_m_/, 'or_tour_commons_talks'], [/^or_r_/, 'or_tour_rare_tower_talks'], [/^or_s_/, 'or_tour_stations'], [/^or_lt_/, 'or_lunch_tables'],
  [/^or_terr_/, 'or_terraces'], [/^d2walk_/, 'day2_walk'], [/^mixer_ask/, 'mixer_ask'], [/^mn_bg_/, 'mn_background'],
  [/^ff_t_/, 'ff_talks'], [/^ff_pit_/, 'ff_pit'], [/^bf_fig_/, 'bf_figures'], [/^nm_fig_/, 'nm_figures'], [/^rl_tm_/, 'rl_teammates'],
  [/^rl_nell/, 'rl_nell'], [/^rl_tr_/, 'rl_trade'], [/^rl_tip_/, 'rl_tips'], [/^chal_/, null]
];
const PARTNER = /^(date|date_dance|date_after|mn_p|mn_dark|mn_walk)_([a-z]+)$/;
const MEET = /^(ferry|deck|post|chat|isle|mutter|shop|chal|bungalow)_([a-z]+)$|^chat_([a-z]+)_ferry$/;

function proposeUnits(I) {
  const story = Object.values(I.scenes).filter(s => s.kind === 'story'), mates = new Set(I.classmates.concat(['odalys']));
  const unit = {};
  for (const s of story) {
    const id = s.id; let u = null;
    const m = MEET.exec(id); const who = m && (m[2] || m[3]);
    if (who && mates.has(who)) u = 'meet_' + who;
    if (!u) { const p = PARTNER.exec(id); if (p && I.CAST[p[2]]) u = (/^mn/.test(p[1]) ? 'mn_' : 'date_') + p[2]; }
    if (!u) for (const [re, name] of FAMILY) if (re.test(id)) { u = name; break; }
    if (u) unit[id] = u;
  }
  // Teilszenen an ihren einzigen Aufrufer derselben Datei hängen (bis nichts mehr wandert)
  const root = (id, seen = new Set()) => {
    if (unit[id]) return unit[id];
    const s = I.scenes[id]; if (!s || seen.has(id)) return id; seen.add(id);
    const c = s.callers.filter(x => I.scenes[x] && I.scenes[x].kind === 'story');
    if (c.length === 1 && I.scenes[c[0]].file === s.file && !s.events.length) return root(c[0], seen);
    return id;
  };
  const out = {};
  for (const s of story) { const u = root(s.id); (out[u] = out[u] || []).push(s.id); }
  return out;   // { unitId: [sceneIds] }
}
module.exports = { proposeUnits };
