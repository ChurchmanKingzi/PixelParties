// Erzeugt src/gift-hints.js: je Geschenk (PPSPR.gifts) und Empfänger die Fakten aus STORY.facts, die verraten, dass er es mögen würde.
// Kennt Rowan einen davon (KNOWS), zeigt das Geschenke-Menü (trinkets-ui.js) das Gesicht der Figur beim Geschenk.
// Abgleich: gemeinsame bedeutungstragende Wörter zwischen Bibel-Eintrag/Name des Geschenks und Vorlieben-, Wunsch-, Hobby-,
// Gewohnheits- und Eigenschafts-Fakten der Figur. ALLGEMEIN = Wörter, die nichts verraten; WEG = einzelne Fehltreffer (von Hand geprüft).
//   node tools/gift_hints.js          → schreibt src/gift-hints.js     node tools/gift_hints.js --list → zeigt die Treffer
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
const L = require('./lib').all(SRC), FIND = (n) => require('./lib').find(SRC, n);
for (const f of [...L.filter(f => path.basename(f) === 'sprites-pal.js'), ...L.filter(f => /^sprites-gifts.*\.js$/.test(path.basename(f)))]) vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), ctx, { filename: path.basename(f) });
const m = fs.readFileSync(FIND('07-knowledge.js'), 'utf8').match(/STORY\.facts = (\{.*?\});\n/s);
if (!m) { console.error('STORY.facts nicht gefunden (07-knowledge.js)'); process.exit(1); }
const FACTS = JSON.parse(m[1]);

const ALLGEMEIN = new Set(('a an the of and or with from for to in on at his her their its by that this one some old new small little big who what just like likes ' +
  'he she they is are was be it as into out over any all more than very really pair set box bag jar bottle card good hand night only store shop ' +
  'boutique cafe town market stall campus pawn found proper properly never been made much where line case tiny wrote record second hard stage paper ' +
  'your first year because kind have will give when fine does else change note know back thing without plain right today face home online deck ' +
  'saturday match winner order book black time').split(' '));
const KAT = new Set(['like', 'want', 'hobby', 'habit', 'trait', 'skill', 'history', 'family', 'event']);
const WEG = new Set(['lilia_x_camera', 'baylee_3', 'willas_7', 'jessica_x_guards_caskets', 'livvie_want', 'rana_5', 'rana_1', 'rana_like_2', 'ashton_7',
  'dom_7', 'brant_1', 'brant_4', 'priya_3', 'octavia_x_cafe_saturdays', 'octavia_x_anime', 'leona_x_cafe_window', 'leona_x_always_early', 'leona_13',
  'victoria_x_one_thing', 'victoria_5', 'ed_x_clinic_nurse', 'ed_5', 'zeynep_8', 'keoni_6', 'shirin_1', 'noor_6', 'rafa_7', 'rafa_10', 'hedda_7',
  'mikoto_3', 'tomi_9', 'chuck_4', 'imara_1', 'camille_1', 'baraka_1', 'magnus_x_make_noise', 'freya_x_no_love_story',
  'inya_x_bungalow3', 'lilia_x_abroad_orientation', 'ashton_6', 'ashton_x_hides_card_sense', 'georgie_x_table', 'nathan_x_alien_tooth', 'nathan_x_clubs',
  'rana_habit', 'rana_x_announced_repeating', 'noor_x_undated_line', 'gideon_x_beat_inya_plank', 'camille_x_infirmary_word', 'ed_x_beach_day',
  'mikoto_x_placement', 'mikoto_x_bone_die', 'leona_8', 'leona_like_2', 'victoria_x_pigeon_coat', 'trixie_x_queen_silas', 'junho_x_rota_joke',
  'imara_x_credits_talk', 'freya_want',
  'inya_x_rabbit_rules', 'inya_x_commons_name', 'gideon_x_broke_pen', 'freya_x_mixer_invite', 'tobias_x_names_bach', 'livvie_14', 'magnus_2']);
const wort = (t) => new Set((t || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !ALLGEMEIN.has(w))
  .map(w => w.replace(/ies$/, 'y').replace(/s$/, '')).filter(w => !ALLGEMEIN.has(w)));
const jeFigur = {};
for (const [k, v] of Object.entries(FACTS)) if (KAT.has(v[1]) && !WEG.has(k)) (jeFigur[v[0]] = jeFigur[v[0]] || []).push([k, wort(v[2]), v[2]]);

const out = {}, liste = [];
let paare = 0, mitHinweis = 0;
for (const [gid, g] of Object.entries(ctx.PPSPR.gifts)) {
  const fuer = [].concat(g.for || []), bibel = [].concat(g.bible || []);
  fuer.forEach((npc, i) => {
    paare++;
    const w = wort((bibel[i] || bibel[0] || '') + ' ' + g.name);
    const treffer = (jeFigur[npc] || []).filter(f => [...f[1]].some(x => w.has(x)));
    if (!treffer.length) { liste.push(gid + ' ' + npc + ' → –'); return; }
    mitHinweis++;
    (out[gid] = out[gid] || {})[npc] = treffer.map(f => f[0]);
    liste.push(gid + ' ' + npc + ' → ' + treffer.map(f => f[0] + ' „' + f[2].slice(0, 60) + '“').join(' | '));
  });
}
if (process.argv.includes('--list')) console.log(liste.join('\n'));
const kopf = '// ERZEUGT von tools/gift_hints.js – nicht von Hand ändern.\n' +
  '// window.PPGiftHints[geschenk][figur] = Fakten (STORY.facts), die verraten, dass die Figur das Geschenk mögen würde (Geschenke-Menü, trinkets-ui.js).\n';
fs.writeFileSync(FIND('gift-hints.js'), kopf + 'window.PPGiftHints = ' + JSON.stringify(out) + ';\n', 'utf8');
console.log('gift-hints.js: ' + mitHinweis + ' von ' + paare + ' Geschenk-Empfänger-Paaren mit Hinweis-Fakten');
