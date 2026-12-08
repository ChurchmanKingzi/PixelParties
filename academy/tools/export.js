// Schreibt die Szenen in den Kampagnen-Ordner des Spiels: node tools/export.js <ziel>   (z. B. …/public/campaign/scenes/academy)
// Format wie die übrigen Dateien unter public/campaign/scenes/: jede Datei ist ein Funktionskörper mit world(), scene() und helpers.
const fs = require('fs'), path = require('path'), { files, blocks } = require('./lib');
const src = path.join(__dirname, '..', 'src'), dst = process.argv[2]; if (!dst) throw new Error('Ziel fehlt');
fs.mkdirSync(dst, { recursive: true }); for (const f of fs.readdirSync(dst)) if (/\.(js|json)$/.test(f)) fs.unlinkSync(path.join(dst, f));
// Entwürfe, die der Autor noch nicht freigegeben hat, gehen nicht ins Repo (nach Freigabe aus der Liste nehmen)
const DRAFT = new Set([]);   // 41–44 sind eingehängt (Testfassung ab Tag 2), keine Entwürfe mehr
const fl = files(src).filter(f => !DRAFT.has(f)), parsed = fl.map(f => ({ f, b: blocks(fs.readFileSync(path.join(src, f), 'utf8')) }));
const last = {}; parsed.forEach((p, i) => p.b.forEach(b => { if (b.id) last[b.id] = i; }));
const NAMES = { '00-world.js': '00-world.js', '05-helpers.js': '05-helpers.js', '10-10-ferry-deck.js': '10-ferry-deck.js', '11-11-ferry-lounge.js': '11-ferry-lounge.js', '12-12-ferry-stern-bridge.js': '12-ferry-stern-bridge.js', '13-13-ferry-docks.js': '13-ferry-docks.js', '14-14-day1-commons.js': '14-day1-commons.js', '15-15-deck-talk.js': '15-deck-talk.js', '16-16-chat-hubs.js': '16-chat-hubs.js', '17-17-chat-rows.js': '17-chat-rows.js', '18-18-new-arrivals.js': '18-new-arrivals.js', '19-19-ferry-arrival.js': '19-ferry-arrival.js' };
const HEAD = '// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).\n// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).\n// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;\n// io.popup({ type: \'aff\' | \'met\' | \'deck\', … }) ist optional (ohne es entfallen nur die Einblendungen).\n// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.\n';
let n = 0, total = 0;
parsed.forEach((p, i) => {
  let body = p.b.filter(b => !(b.id && last[b.id] !== i)).map(b => b.text).join('\n'); const count = p.b.filter(b => b.id && last[b.id] === i).length;
  body = body.replace(/^<script>\/\*[^\n]*\*\/\n?/, '').replace(/<\/script>\s*$/, '');
  body = body.replace(/^\(function\(world,scene\)\{[^\n]*\n?/m, '').replace(/\n\}\)\(defineWorld,defineScene\);\s*$/, '\n');
  // Herausfordern (CHAL…): die Helfer rufen einander und AFF/NOTE auf, darum bleiben sie zusätzlich als lokale Konstanten stehen
  if (p.f === '05-helpers.js') body = body.replace(/^const (AFF|MET|DECK|NOTE|REL|PHOTO|DECKCOUNT|WORDS|ALPHA|LEARN|TELL|WITNESS|FEEL|KNOWS|HEARD|OPINION|BOND|BONDV|ROWAN_BED|ROWAN_BED_SPOT) = /gm, 'helpers.$1 = ').replace(/^const (CHAL\w*) = /gm, 'const $1 = helpers.$1 = ').replace(/^(const CHAL\w* = helpers\.CHAL\w* = .*)$/m, 'const { AFF, NOTE } = helpers;\n$1');
  else if (/\b(AFF|MET|DECK|NOTE|REL|PHOTO|DECKCOUNT|WORDS|ALPHA|CHAL\w*|LEARN|TELL|WITNESS|FEEL|KNOWS|HEARD|OPINION|BOND|BONDV|ROWAN_BED|ROWAN_BED_SPOT)\(/.test(body)) body = 'const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;\n' + body;
  if (/\bSTORY\b|\bDATA\b/.test(body)) body = 'const STORY = helpers.story, DATA = helpers.data;\n' + body;
  // 48-finds.js, 49-card-gifts*.js und 49c/49d (kleine Geschenke) legen keine Szenen-Blöcke an, gehören aber dazu; ebenso 08-anime.js (STORY.bexRef, von 54 aufgerufen)
  if (p.f !== '00-world.js' && p.f !== '05-helpers.js' && p.f !== '90-people.js' && p.f !== '48-finds.js' && p.f !== '08-anime.js' && !/^49[a-z]?-(card-gifts|small-gift)/.test(p.f) && !count) return;   // nichts mehr übrig (alle Szenen ersetzt)
  const name = NAMES[p.f] || p.f; fs.writeFileSync(path.join(dst, name), HEAD + body.trim() + '\n', 'utf8'); n++; total += count;
});
// Daten des People-Fensters, des Briefs und von Rowans Deck
const head = fs.readFileSync(path.join(src, '_head.html'), 'utf8'), m = /^const DATA=(.*);\s*$/m.exec(head);
fs.writeFileSync(path.join(dst, 'data.json'), JSON.stringify(JSON.parse(m[1]), null, 1) + '\n', 'utf8');
console.log(n + ' Dateien, ' + total + ' Szenen -> ' + dst);
