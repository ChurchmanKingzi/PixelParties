// Schreibt public/academy/assets/map/lib/gamedata.json: Namenslisten für die Auswahlfelder der Event-Befehle im Karten-Editor
// (Gegenstände, Geschenke, Booster, Karten, Kleidung, Figuren, Duellgegner). Liest die Spielfassung im Browser (Playwright), damit die
// Namen genau die sind, die das Spiel kennt. Aufruf (Spielfassung muss unter http://localhost:8123/academy/ liegen, z. B.
// `python3 -m http.server 8123` in public/):   NODE_PATH=$(npm root -g) node academy/tools/mapedit/build-gamedata.js /pfad/zum/repo
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || '.');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1300, height: 800 } })).newPage();
  const ts = JSON.parse(fs.readFileSync(path.join(root, 'public/academy/testsaves.json'), 'utf8')).saves;
  const save = ts.find(s => /afterClass/.test(s.key)) || ts[1]; save.state.vars = Object.assign(save.state.vars || {}, { pn: 'Rowan', pl: 'Vance' });
  await p.goto('http://localhost:8123/academy/index.html?dev'); await p.waitForTimeout(1500);
  const KEY = await p.evaluate(() => KEY);
  await p.evaluate(([k, st]) => { localStorage.setItem(k, JSON.stringify(st)); localStorage.setItem(k + '_at', String(Date.now())); }, [KEY, save.state]);
  await p.reload(); await p.waitForTimeout(2500); await p.getByRole('button', { name: 'Start', exact: true }).click().catch(() => {}); await p.waitForTimeout(3500);
  const d = await p.evaluate(() => {
    const P = window.PPSPR || {}, nm = o => Object.values(o || {}).map(v => v && v.name).filter(Boolean);
    const cat = {}; for (const [k, v] of Object.entries(PPClothes.CAT)) cat[k] = [v.slot, v.name];
    return { items: nm(P.items), gifts: nm(P.gifts), trinkets: nm(P.trinkets), packs: (PPCards.PACKS || []).map(x => PPCards.packItem(x)), clothes: cat,
      people: Object.entries(DATA.people).map(([k, v]) => [k, v.name || k]) };
  });
  const cards = JSON.parse(fs.readFileSync(path.join(root, 'academy/src/generated/cards.json'), 'utf8')).map(c => c.n);
  const decks = fs.readdirSync(path.join(root, 'public/campaign/decks')).map(f => /^academy_(.+)\.txt$/.exec(f)).filter(Boolean).map(m => m[1]).sort();
  const uniq = a => [...new Set(a)].sort((x, y) => x.localeCompare(y));
  const out = { items: uniq(d.items), gifts: uniq(d.gifts), trinkets: uniq(d.trinkets), packs: uniq(['Booster Pack'].concat(d.packs)), cards: uniq(cards), clothes: d.clothes, people: d.people, duelOpponents: decks };
  fs.writeFileSync(path.join(root, 'public/academy/assets/map/lib/gamedata.json'), JSON.stringify(out));
  console.log('gamedata.json:', Object.keys(out).map(k => k + ' ' + (Array.isArray(out[k]) ? out[k].length : Object.keys(out[k]).length)).join(', ')); await b.close();
})();
