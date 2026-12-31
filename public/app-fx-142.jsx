// ═════════════════════════════════════════════════════════════════
//  app-fx-142 — Beschwörungen: eine eigene Szene je Creature   (Motive: app-fx-141, Bühne: app-fx-136; die Slimes haben ihre Szene in app-fx-138)
//
//  `ppFx142Auftritt({ zoneEl, name, auftritt })`  jede Beschwörung (`summon_effect`, Handler `onSummon` in app-board.jsx). `false` = keine Szene (Animationen aus, Retro, reduzierte Bewegung, Karte ohne Eintrag).
//  Eintrag: K('Kartenname', 'rampe', 'klang lautstärke tempo @ms; …', Motive …). NEUE CREATURE → hier eine Zeile (`test/beschwoerung-szenen.test.js` meldet fehlende);
//  das Motiv soll erzählen, WAS da kommt (Bulwark Snake: graue Steine heben sich vom Boden; Ifrit: ein Feuerstrudel), in den Farben der Figur. Keine zwei gleichen Einträge.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const L = root.ppFx141; if (!L) return;
  const { schweb, sturz, sink, steig, kreisen, wurf, wirbel, flammen, zacken, ranken, risse, krone, fontaene, saeule, schock, funken, knall, rauch, kreis, blitz, ladung, kulisse, huelle, vorhang, schach, scan, ziel, hieb, komet, landung, spuren, licht, konfetti, puls, reifen, form, echo, tentakel, augen, dunkel, pfuetze, nebel, nebelbank, wellen, morgana, wind, kopf, dampf, graben, ketten, strahlen, aura, faden, helix, niederschlag, glitzer } = L.B;
  const KREATUR = {};
  const DAUER = 1420, FELD = { links: 78, rechts: 78, oben: 128, unten: 44 };
  const K = (name, r, ton, ...m) => { KREATUR[name] = { r, m, dauer: m.some((z) => z.m === 'morgana') ? 1950 : DAUER, ton: ton.split(';').map((z) => { const [n, v, q, ab] = z.trim().split(/\s+/); return [ab ? Number(ab.slice(1)) : 0, n, Number(v) || 0.45, Number(q) || 1]; }) }; };

  // ══ Ohne Archetyp ══
  K('3-Headed Giant', 'erde', 'heavy_impact .5 .8 @170; pull_crack .4 .8 @190', landung({ stark: 3 }), risse({ n: 9, dunkel: true }), sturz({ spr: ['fels', 'keule', 'brocken'], n: 9, streu: 160, ab: 160 }));
  K('500 Piranhas in a Monster Suit', 'wasser', 'elem_water .5 1.2; ping .3 1.6 @220', huelle({ art: 'kiste', r: 'holz', platzt: 300 }), wurf({ spr: 'piranha', r: 'stahl', n: 22, ab: 300, streu: 160, breit: 110, hoch: 230 }), krone({ ab: 300 }));
  K('Abandoned Baby Batling', 'schatten', 'elem_dark .35 1.5; booster_card_whoosh .4 1.4 @160', kulisse({ art: 'sichel', r: 'mond', dy: -8 }), kreisen({ spr: 'fledermaus', n: 4, um: 1.2, hoch: 0.8 }), steig({ spr: 'tropfen', r: 'wasser', n: 5, hoch: 18 }));
  K('Aggressive Town Guard', 'blut', 'slash .45 1.1; attack_ram .35 1.3 @120', hieb({ n: 3 }), kopf({ spr: 'ausruf' }), schock({ q: 26 }), wind({ n: 8 }));
  K('Albrecht, the Nerd', 'wald', 'shuffle .5 1.2; pull_note .35 1.3 @260', kulisse({ art: 'buch', r: 'knochen', dy: -4 }), sink({ spr: 'blattpapier', n: 13 }), kreisen({ spr: ['rune1', 'rune2'], r: 'wald', n: 6, hoch: 0.7 }));
  K('Ancient Guardian Statue', 'sand', 'heavy_impact .45 .7 @330; pull_crack .4 .7 @200', huelle({ art: 'fels', r: 'sand', platzt: 360, spr: 'ziegel', n: 10 }), kreis({ zeichen: ['rune1', 'rune2', 'rune3'], r: 'gold', q: 24 }), saeule({ r: 'gold', ab: 360, w: 0.5, d: 380 }));
  K('Angler Angel', 'rosa', 'elem_holy .4 1.3; elem_water .35 1.4', kulisse({ art: 'fluegel', r: 'weiss' }), steig({ spr: ['blase', 'blaseg'], n: 12, r: 'eis' }), kopf({ spr: 'halo', r: 'gold' }), pfuetze({ r: 'wasser' }));
  K('Ankhota, the Burier', 'sand', 'elem_wind .5 .7; heavy_impact .4 .7 @240', kulisse({ art: 'pyramide', auf: true, q: 34 }), wirbel({ form: 'trichter', m: 4, dick: 2, hoch: 40 }), schweb({ spr: 'ankh', r: 'gold', n: 7, ende: 'rein', staub: false }));
  K('Aquanian Orkallion', 'meer', 'elem_water .6 .8; booster_umpf .4 .8 @120', fontaene({ hoch: 260 }), krone({ hoch: 28, ab: 120 }), pfuetze({ q: 44 }), wurf({ spr: 'fisch', r: 'koralle', n: 6, ab: 200 }));
  K('Arcane Eyes', 'lila', 'pull_reveal .35 1.4; elem_dark .35 1.3', kulisse({ art: 'auge', q: 20, dy: -6 }), augen({ n: 6 }), puls({ n: 3 }));
  K('Ash Worms', 'asche', 'elem_fire .35 .8; pull_crack .35 1.1', graben({ n: 18 }), wurf({ spr: 'wurm', r: 'glut', n: 9, ab: 100, hoch: 170 }), rauch({ n: 12, auf: 34 }), steig({ spr: 'funke', r: 'glut', n: 12 }));
  K('Assault Eagle', 'schwarz', 'phoenix_cry .3 .8; elem_wind .45 1.2', komet({ spr: 'feder', r: 'stahl', t0: 220, von: 1 }), wind({ n: 18, r: 'stahl', v: -1 }), sink({ spr: 'feder', n: 16 }), ziel({ r: 'blut', ab: 260, d: 560 }));
  K('Barkeeper', 'honig', 'elem_water .4 1.3; gold_gain .25 1.5 @240', wurf({ spr: 'krug', n: 7, breit: 90 }), krone({ hoch: 14, r: 'honig' }), steig({ spr: 'blase', r: 'weiss', n: 12, ab: 120 }), pfuetze({}));
  K('Biomancy Token', 'wald', 'elem_biomancy .5 1.2', helix({ b: 'gift' }), ranken({ n: 4, blatt: 'blatt', knospe: 'bluete', br: 'laub' }), steig({ spr: 'sporen', r: 'gift', n: 12 }));
  K('Bird', 'blut', 'booster_card_whoosh .4 1.6; ping .2 1.8 @160', kreisen({ spr: 'vogel', n: 3, um: 1.8, hoch: 0.9, r: 'blut' }), sink({ spr: 'feder', n: 9 }), wind({ n: 5, r: 'weiss' }));
  K('Black Marketeer', 'nacht', 'gold_gain .4 .9; booster_slide .35 .8', dunkel({ r: 'schwarz' }), wurf({ spr: ['muenze', 'geldsack', 'schluessel'], n: 13, ab: 180 }), kulisse({ art: 'tor', r: 'schwarz' }));
  K('Blackport Soldier #55', 'lila', 'attack_ram .4 1.1; footstep .6 .9; footstep .6 .9 @140; footstep .6 .9 @280', kulisse({ art: 'schild', r: 'lila' }), sturz({ spr: 'schwertrunter', r: 'stahl', n: 6, steck: true }), schock({ ab: 230, q: 24 }));
  K('Bomb Mite', 'schwarz', 'burn .4 1.6; pull_shatter .25 1.8 @330', spuren({ spr: 'pixel', n: 14, r: 'orange' }), huelle({ art: 'kugel', platzt: 320 }), knall({ ab: 320, r: 'feuer', q: 20, rauch: false }), steig({ spr: 'funke', r: 'feuer', n: 10 }));
  K('Bulwark Snake', 'stein', 'pull_crack .45 .7; heavy_impact .4 .7 @60; explosion_big .2 .6 @780', schweb({ spr: ['fels', 'brocken', 'kiesel', 'fels'], n: 18, hoch: 52 }), risse({ n: 8, dunkel: true }), nebel({ n: 8, r: 'stein' }), schock({ ab: 760, q: 40, th: 7 }));
  K('Bunny Bombs', 'tuerkis', 'booster_umpf .5 1.6; booster_umpf .5 1.8 @150; booster_umpf .5 1.4 @300', wurf({ spr: ['ohr', 'bombe'], n: 12, hoch: 180, breit: 70 }), knall({ ab: 280, r: 'gold', q: 18 }), spuren({ spr: 'pfote', n: 8 }));
  K('Buttap', 'lila', 'pull_note .4 .8; elem_dark .3 1.4', tentakel({ n: 5, dick: 3, hoch: 20, r: 'nacht' }), puls({ n: 4, takt: 120 }), kreisen({ spr: 'karte', n: 3, hoch: 0.6 }));
  K('Candlestick Squire', 'feuer', 'elem_fire .4 1.3; slash .25 1.2 @200', sturz({ spr: 'kerze', n: 8, steck: true, hoch: 50 }), steig({ spr: 'flamme', n: 9, hoch: 34, ab: 180 }), strahlen({ r: 'gold', n: 8 }));
  K('Cannon Tower', 'stein', 'heavy_impact .5 .7 @200; phoenix_cry .1 .5; explosion_big .3 1.3 @420', kulisse({ art: 'schloss', auf: true, q: 26 }), sturz({ spr: 'ziegel', n: 14, streu: 300 }), wurf({ spr: 'kugel', r: 'schwarz', n: 6, ab: 420, breit: 120 }), knall({ ab: 420, r: 'feuer', q: 18 }));
  K('Cats of the Pharaoh', 'gold', 'pull_sparkle .4 .9; elem_wind .3 .8', spuren({ spr: 'pfote', n: 11 }), kulisse({ art: 'sonne', dy: -4 }), schweb({ spr: ['ankh', 'horus'], n: 6, ende: 'weg', staub: false }), wind({ n: 7, r: 'sand' }));
  K('Cavalry', 'erde', 'footstep .7 1.2; footstep .7 1.3 @90; footstep .7 1.2 @180; footstep .7 1.3 @270; attack_ram .4 1', wind({ n: 16, r: 'sand', hoch: 14 }), spuren({ spr: 'huf', n: 10 }), hieb({ n: 1, w: 0.1, r: 'stahl', ab: 180 }), landung({ t0: 140, stark: 1 }));
  K('Celia, the Class Clown', 'bonbon', 'pull_note .4 1.5; booster_burst .25 1.5 @120', konfetti({}), kreisen({ spr: 'ball', n: 5, hoch: 0.8, um: 1.8, bunt: true }), kopf({ spr: 'hut', r: 'bunt', faellt: true }));
  K('Cheering Rabbit', 'rose', 'match_found .3 1.4; booster_umpf .4 1.6', wurf({ spr: 'konfetti', n: 26, bunt: true }), kreisen({ spr: 'stern', n: 8, bunt: true, hoch: 0.4 }), puls({ n: 3, r: 'rosa' }), kopf({ spr: 'herz' }));
  K('Chosen Sacrifice', 'gold', 'elem_holy .4 .9; burn .3 .9 @120', flammen({ n: 11, r: 'feuer' }), kulisse({ art: 'sonne', q: 26, dy: -6 }), kreisen({ spr: 'maske', n: 4, hoch: 0.6, um: 0.8 }));
  K('Clone', 'eis', 'booster_glitter .4 1.2; pull_reveal .25 1.6', echo({ n: 3 }), form({ art: 'netz', d: 800, r: 'eis' }), scan({ d: 800, mal: 1 }));
  K('Cold-Hearted Yuki-Onna', 'eis', 'elem_ice .5 .8; weather_snow .3 1', kulisse({ art: 'flocke', q: 28, dy: -2 }), zacken({ n: 11, hoch: 24 }), sink({ spr: 'flocke', n: 18 }), kopf({ spr: 'brokenherz', r: 'frost', ab: 200 }));
  K('Coreling', 'stahl', 'elem_lightning .3 .7; heavy_impact .3 1.2', huelle({ art: 'kugel', r: 'glut', platzt: 280 }), risse({ n: 8, r: 'glut' }), wurf({ spr: 'splitter', r: 'stahl', n: 14, ab: 280 }));
  K('Cosmic Exploding Skull', 'kosmos', 'elem_dark .45 1.1; burn .3 1.5', kulisse({ art: 'spalt', q: 22 }), kreisen({ spr: 'schaedel', n: 4, um: 1.6, hoch: 0.5 }), glitzer({ n: 18 }), knall({ ab: 360, q: 20, rauch: false }));
  K('Creepy Villager', 'moos', 'doom_tick .5 .7; elem_dark .3 .7', nebel({ n: 14, r: 'moos' }), augen({ n: 4, r: 'gift' }), sink({ spr: 'ahorn', r: 'herbst', n: 6 }));
  K('Crum, the Class Pet', 'nacht', 'shuffle .4 1.5; booster_card_whoosh .35 1.2 @120', sink({ spr: 'feder', n: 15 }), kreisen({ spr: 'karte', n: 5, hoch: 0.6, um: 1.2 }), kopf({ spr: 'buch', r: 'nacht' }));
  K('Crying Seagulls', 'wasser', 'weather_rain .3 1.2; phoenix_cry .2 1.7', kreisen({ spr: 'moewe', n: 6, hoch: 1, um: 1.4 }), niederschlag({ n: 46, d: 900 }), pfuetze({}));
  K('Cyclson', 'rost', 'attack_ram .5 .9; elem_wind .4 1.4', wind({ n: 20, r: 'stahl', hoch: 12 }), kreisen({ spr: 'reifen', r: 'stahl', n: 4, hoch: 0, um: 2.4 }), rauch({ n: 12, v: [30, 90] }), kopf({ spr: 'blitz', r: 'gold' }));
  K("Demon's Gate", 'hoelle', 'elem_dark .6 .6; elem_fire .45 .7 @200', kulisse({ art: 'tor', q: 34, d: 1200 }), flammen({ n: 15, hoch: 22, r: 'glut' }), risse({ n: 9 }), steig({ spr: 'seele', r: 'blut', n: 9 }));
  K('Disease Fairy Leprochaun', 'gift', 'poison .4 1.3; pull_sparkle .3 .7', kulisse({ art: 'regenbogen', q: 24 }), steig({ spr: ['schaedel', 'sporen'], n: 13 }), wurf({ spr: 'muenze', n: 9 }), nebel({ n: 7 }));
  K('Disgruntled Forest Warden', 'laub', 'elem_biomancy .5 .7; heavy_impact .35 .9 @160', ranken({ n: 8, dick: 3, blatt: 'blatt' }), sink({ spr: ['ahorn', 'blatt'], r: 'herbst', n: 12 }), landung({ r: 'erde', t0: 150 }));
  K('Doomed Pirate', 'schwarz', 'elem_water .4 .7; doom_tick .5 .8 @200', kulisse({ art: 'schaedel', r: 'knochen', q: 22, dy: -4 }), sturz({ spr: 'schwertrunter', r: 'stahl', n: 6, steck: true }), pfuetze({ r: 'tief' }), wurf({ spr: 'muenze', n: 8 }));
  K('Doomed Town Guard', 'purpur', 'creature_destroyed .3 1.2; revive .35 .8 @120', kulisse({ art: 'grab', r: 'stein', auf: true, q: 18 }), steig({ spr: 'seele', n: 7 }), kreis({ n: 4, r: 'schatten' }), kopf({ spr: 'ausruf', r: 'lila' }));
  K('Drill Sergeant', 'stahl', 'ping .3 1.7; attack_ram .4 1 @160', puls({ n: 5, takt: 110, r: 'orange' }), sturz({ spr: 'fahne', r: 'blut', n: 5, steck: true }), kopf({ spr: 'ausruf', r: 'blut' }));
  K('Duigno, the Flaming Phoenix', 'feuer', 'phoenix_cry .5 1; elem_fire .5 .9', kulisse({ art: 'fluegel', q: 30, r: 'feuer', d: 1150 }), flammen({ n: 17, hoch: 24 }), wirbel({ m: 2, flackern: true, hoch: 60 }), sink({ spr: 'feder', r: 'glut', n: 12, ab: 200 }));
  K('Ellie, the Class President', 'gold', 'match_found .35 1.1; shuffle .3 1', kulisse({ art: 'stern', q: 22, dy: -4 }), sturz({ spr: 'fahne', r: 'wald', n: 4, steck: true }), sink({ spr: 'blattpapier', n: 8 }), licht({ r: 'mond' }));
  K('Elusive Hind', 'gold', 'elem_wind .35 1.5; pull_sparkle .4 1.2', echo({ n: 3, weit: 34 }), spuren({ spr: 'huf', n: 12 }), glitzer({ n: 16 }), wind({ n: 8, spr: 'blatt', r: 'laub' }));
  K('Embodiment of Aeterna', 'sand', 'ddg_manifest .4 .9; elem_holy .35 .7', kulisse({ art: 'auge', r: 'lila', q: 24, dy: -8, d: 1200 }), kreisen({ spr: ['horus', 'ankh', 'skarabaeus', 'pyramide'], n: 8, hoch: 0.5, um: 0.7, r: 'gold' }), strahlen({ n: 12, r: 'gold' }), wind({ n: 9 }));
  K('Embodiment of Biseria', 'eis', 'ddg_manifest .4 1.1; elem_ice .4 .7', saeule({ w: 1, d: 700, r: 'weiss' }), reifen({ n: 6, takt: 90 }), zacken({ n: 12, hoch: 18, r: 'frost' }), glitzer({ n: 20, r: 'weiss' }));
  K('Empty Armor', 'stahl', 'chain_add .5 .7; heavy_impact .35 1.1 @200; chain_add .4 .9 @120', schweb({ spr: ['helm', 'schild', 'schwert', 'mutter'], n: 8, ende: 'rein', staub: false }), form({ r: 'schatten', art: 'netz', i: 3, d: 700 }), ladung({ r: 'nacht', n: 22 }));
  K('Enhanced Guard Dog', 'knochen', 'attack_ram .4 1.2; heavy_impact .3 1.2 @150', kulisse({ art: 'tor', r: 'knochen', q: 20 }), spuren({ spr: 'pfote', n: 9, r: 'erde' }), wurf({ spr: 'knochen', n: 7 }), kopf({ spr: 'ausruf', r: 'blut' }));
  K('Ethan, the Prodigy', 'technik', 'spell_cast .5 1.1; shuffle .3 1.4', kulisse({ art: 'buch', q: 24 }), kreis({ n: 8, zeichen: 'rune3' }), aura({ n: 26 }));
  K('Exploding Skull', 'orange', 'burn .4 1.5; explosion_big .22 1.7 @320', huelle({ art: 'kugel', r: 'schwarz', platzt: 300 }), knall({ ab: 300, r: 'feuer', q: 26 }), wurf({ spr: 'schaedel', r: 'knochen', n: 7, ab: 300 }));
  K('Explosive Drone', 'blut', 'laser .2 1.7; ping .35 1.6', ziel({ d: 620 }), scan({ mal: 1, d: 620 }), steig({ spr: 'dynamit', n: 5, hoch: 22 }), knall({ ab: 540, q: 14, r: 'feuer' }));
  K('Festive Werz', 'blut', 'pull_sparkle .4 1.4; elem_holy .25 1.6', huelle({ art: 'paket', platzt: 330, spr: ['geschenk', 'kugelrot', 'stock'], n: 12 }), sink({ spr: 'flocke', r: 'eis', n: 16 }), glitzer({ n: 12, bunt: true }));
  K('Field Cannon', 'schwarz', 'explosion_big .4 1; heavy_impact .4 .8', landung({ r: 'erde', stark: 3 }), rauch({ n: 14, v: [30, 90], ab: 160 }), knall({ ab: 220, r: 'feuer', q: 24 }), wurf({ spr: 'kugel', n: 5, ab: 220, breit: 130 }));
  K('Foresta, the Guard', 'moos', 'heavy_impact .55 .6 @170; elem_biomancy .4 .6', landung({ stark: 3, r: 'erde' }), ranken({ n: 10, dick: 3, blatt: 'blatt', hoch: 52, r: 'laub' }), schweb({ spr: ['fels', 'erz'], n: 10, r: 'stein' }), wurf({ spr: 'splitter', n: 8, r: 'moos' }));
  K('Frolake', 'frost', 'elem_ice .4 .7; elem_wind .4 .6', pfuetze({ q: 38, r: 'eis' }), nebel({ n: 14 }), schweb({ spr: ['knochen', 'zapfen'], n: 10, ende: 'weg' }), wind({ n: 10 }));
  K('Front Soldier', 'stein', 'footstep .7 .8; footstep .7 .8 @130; attack_ram .35 1 @230', kulisse({ art: 'schild', r: 'stahl', auf: true, q: 20 }), sturz({ spr: 'speer', r: 'stahl', n: 7, steck: true, streu: 180 }), landung({ t0: 230, stark: 1 }));
  K('Fruit Bat, Nosferapple', 'rose', 'elem_dark .4 1.2; booster_card_whoosh .4 1.2', kreisen({ spr: ['fledermaus', 'apfel'], n: 6, um: 1.5, hoch: 0.7, r: 'schatten' }), wurf({ spr: 'tropfen', r: 'blut', n: 16 }), kulisse({ art: 'sichel', r: 'koralle', dy: -8 }));
  K('Gangster Angel', 'rosa', 'sunglasses_drop .4 1.1; elem_holy .3 1.3', kulisse({ art: 'fluegel', r: 'gold' }), wurf({ spr: ['muenze', 'geldsack'], n: 13 }), licht({ r: 'rosa' }), kopf({ spr: 'halo', r: 'gold', faellt: true }));
  K('Gerrymander', 'moos', 'booster_slide .4 1; elem_water .3 1.4 @140', schach({ a: 1, b: 4, r: 'wald' }), wirbel({ m: 1, dick: 3, um: 1.4, lang: 2.4, hoch: 16 }), kopf({ spr: 'fragezeichen', r: 'laub' }));
  K('Ghoul Guard', 'knochen', 'creature_destroyed .3 1; elem_dark .35 .8', graben({ r: 'erde' }), steig({ spr: 'ghosthand', n: 7, hoch: 16, sw: 1 }), dunkel({ r: 'blut' }), wurf({ spr: 'knochen', n: 7, ab: 120 }));
  K('Giant Exploding Skull', 'gold', 'burn .5 1.1; explosion_big .4 .9 @420; heavy_impact .4 .7 @170', landung({ stark: 3, r: 'stein' }), kulisse({ art: 'schaedel', r: 'stein', q: 32 }), steig({ spr: 'funke', r: 'feuer', n: 20 }), knall({ ab: 420, r: 'feuer', q: 40 }), wurf({ spr: 'bombe', r: 'schwarz', n: 6, ab: 420 }));
  K('Glasowt', 'rose', 'pull_shatter .3 1.4; burn .35 .9', huelle({ art: 'kokon', r: 'koralle', platzt: 320 }), wurf({ spr: 'diamant', r: 'eis', n: 14, ab: 320 }), augen({ n: 4, spr: 'auge', dunkel: false, r: 'rose' }), flammen({ n: 8, hoch: 10 }));
  K('Golden Exploding Skull', 'gold', 'gold_gain .5 1.2; burn .3 1.6', huelle({ art: 'kugel', platzt: 280 }), wurf({ spr: ['muenze', 'schaedel'], n: 24, ab: 280, hoch: 240 }), knall({ ab: 280, q: 22, rauch: false }), strahlen({ n: 8 }));
  K('Golden Ladybug', 'gold', 'pull_sparkle .45 1.5; booster_card_whoosh .3 1.7', kreisen({ spr: 'kaefer', n: 5, um: 1.6, hoch: 0.5 }), glitzer({ n: 18 }), kulisse({ art: 'blume', r: 'gold', q: 18, dy: 2 }));
  K('Golden Vermin', 'gold', 'gold_gain .35 1.5; footstep .4 1.8; footstep .4 1.9 @70', spuren({ spr: 'pfote', n: 14, r: 'gold' }), kreisen({ spr: 'ratte', n: 4, hoch: 0, um: 1.8, r: 'honig' }), wurf({ spr: 'muenze', n: 11 }));
  K('Grave Worm', 'knochen', 'pull_crack .4 .7; heavy_impact .35 .8 @80', graben({ n: 34 }), kulisse({ art: 'grab', r: 'stein', auf: true, q: 20 }), wurf({ spr: ['knochen', 'schaedel'], n: 10, ab: 80 }));
  K('Gravedigger', 'erde', 'pull_crack .4 1; footstep .6 .6; pull_crack .4 1.1 @220', sturz({ spr: 'spaten', r: 'stahl', n: 5, steck: true }), graben({ n: 20, ab: 120 }), kulisse({ art: 'sarg', r: 'holz', auf: true, q: 22 }), nebel({ n: 6, r: 'schwarz' }));
  K('Great Immortal Hydra', 'wald', 'phoenix_cry .3 .4; heavy_impact .55 .6 @190; elem_acid .35 .7', landung({ stark: 3, t0: 190, r: 'laub' }), tentakel({ n: 9, hoch: 52, dick: 7, r: 'wald' }), nebel({ n: 14, r: 'gift' }), kulisse({ art: 'maul', r: 'wald', q: 24, d: 820 }));
  K('Great Vanguard Demon', 'hoelle', 'elem_dark .55 .6; heavy_impact .5 .7 @200', kulisse({ art: 'schild', r: 'blut', q: 32 }), risse({ n: 10, r: 'feuer' }), flammen({ n: 14, hoch: 26, r: 'glut' }), landung({ t0: 200, stark: 3 }));
  K('Hammer Horse', 'stahl', 'heavy_impact .5 1; footstep .7 1 @90; footstep .7 1 @190', sturz({ spr: 'hammer', n: 7, hoch: 70 }), spuren({ spr: 'huf', n: 9, r: 'schwarz' }), funken({ r: 'gold', n: 30, ab: 220 }), schock({ ab: 220 }));
  K('Haressassin', 'nacht', 'slash .5 1.4; slash .5 1.6 @90; booster_card_whoosh .4 1.4', rauch({ n: 14, r: 'schwarz', auf: 26 }), hieb({ n: 4, r: 'stahl', takt: 70, ab: 80 }), kreisen({ spr: 'shuriken', r: 'stahl', n: 4, um: 2.4, hoch: 0.5 }));
  K('Hell Fox', 'glut', 'elem_fire .5 1.2; booster_card_whoosh .3 1', wirbel({ m: 1, dick: 4, flackern: true, um: 2.6, hoch: 14 }), spuren({ spr: 'pfote', n: 10, r: 'feuer' }), steig({ spr: 'flamme', r: 'feuer', n: 9 }));
  K('Hockey Genie', 'meer', 'pull_sparkle .35 .9; attack_ram .4 1.4 @160', wirbel({ form: 'trichter', m: 3, dick: 3, hoch: 44, r: 'meer' }), kreisen({ spr: 'puck', n: 4, um: 2, hoch: 0 }), pfuetze({ r: 'eis' }), glitzer({ n: 10, r: 'gold' }));
  K('Hook-Up Haunting', 'rosa', 'pull_note .35 1.2; elem_dark .25 1.6', kulisse({ art: 'herz', q: 20, dy: -4 }), steig({ spr: ['seele', 'herz'], n: 13 }), echo({ n: 2 }));
  K('Horned Demon', 'glut', 'elem_dark .45 .9; elem_fire .3 .8', kreis({ n: 5, r: 'blut' }), flammen({ n: 10, hoch: 14 }), kopf({ spr: 'pentakel', r: 'blut' }));
  K('Hot Skull Potato', 'erde', 'burn .45 1.7; booster_umpf .4 1.3', wurf({ spr: ['schaedel', 'kiesel'], n: 9, hoch: 170 }), dampf({ n: 2, r: 'weiss' }), kreisen({ spr: 'flamme', n: 4, r: 'feuer', hoch: 0.2, um: 2 }), kopf({ spr: 'ausruf', r: 'orange' }));
  K('Ifrit', 'feuer', 'elem_fire .55 .8; burn .5 .9; phoenix_cry .15 .5 @100', wirbel({ m: 2, dick: 6, flackern: true, hoch: 62, form: 'trichter', um: 1.7, d: 1150 }), flammen({ n: 16, hoch: 16 }), risse({ n: 7 }), schock({ ab: 180, q: 38, th: 7 }));
  K('Inconspicuous Lawn Gnome', 'laub', 'ui_click .4 .7; elem_biomancy .3 1.5', sturz({ spr: 'pilz', r: 'blut', n: 7, steck: true, hoch: 14 }), ranken({ n: 6, hoch: 10, dick: 1, blatt: 'kraut' }), kopf({ spr: 'fragezeichen', r: 'weiss', ab: 260 }), glitzer({ n: 6, r: 'gold' }));
  K('Infallible Oracle Pythia', 'wald', 'pull_reveal .35 1.1; elem_holy .3 1', nebel({ n: 16, r: 'wald' }), kulisse({ art: 'auge', r: 'wald', q: 17, dy: -10 }), kreisen({ spr: 'schlange', n: 3, um: 1, hoch: 0.2 }), steig({ spr: ['rune1', 'rune3'], n: 9, r: 'gold' }));
  K('Informant', 'schwarz', 'booster_slide .4 .8; reveal .2 1.8', licht({ n: 1, r: 'mond' }), sink({ spr: 'blattpapier', n: 9 }), kopf({ spr: 'lupe', r: 'stahl' }), dunkel({ d: 700 }));
  K('Inverted Centaur', 'erde', 'footstep .7 1.1; elem_dark .3 1.7; footstep .7 1 @130', reifen({ n: 5, runter: true, r: 'lila' }), sink({ spr: 'brokenherz', r: 'wald', n: 8 }), spuren({ spr: 'huf', n: 8 }));
  K('Kai, the Rowdy', 'orange', 'heavy_impact .4 1.3; damage .35 1.2 @130', knall({ q: 24, r: 'gold', rauch: false }), knall({ q: 16, r: 'orange', ab: 200, rauch: true }), landung({ t0: 120, stark: 2 }), kopf({ spr: 'blitz', r: 'gold' }));
  K("Klaus' Mom", 'blut', 'doom_tick .5 .9; elem_dark .35 .9', kreisen({ spr: ['kerze', 'teller'], n: 8, um: 0.6, hoch: 0.05 }), kulisse({ art: 'spalt', r: 'blut', q: 20 }), steig({ spr: 'herz', n: 6, r: 'blut' }));
  K('Lamenting Knight', 'nacht', 'slash .35 .7; elem_holy .35 .6', niederschlag({ n: 38 }), sturz({ spr: 'schwertrunter', r: 'eis', n: 5, steck: true, hoch: 80 }), kopf({ spr: 'grabkreuz', r: 'gold' }), aura({ r: 'nacht', n: 16 }));
  K('Land Sharks', 'erde', 'pull_crack .45 1; attack_ram .4 .8', graben({ n: 40 }), kulisse({ art: 'maul', r: 'stein', q: 22, d: 700 }), wurf({ spr: ['brocken', 'fisch'], n: 14, r: 'erde' }), wind({ n: 8, hoch: 8 }));
  K('Leafagami Snake', 'laub', 'shuffle .45 1; booster_slide .35 1.2', sink({ spr: 'karte', r: 'laub', n: 9 }), wirbel({ m: 2, dick: 2, um: 1.6, hoch: 40 }), wind({ n: 12, spr: 'blatt' }));
  K('Leprochaun Token', 'gift', 'poison .3 1.6', steig({ spr: 'schaedel', n: 6 }), nebel({ n: 9, r: 'gift' }), wurf({ spr: 'muenze', n: 5 }));
  K('Longclaw', 'purpur', 'slash .45 1.2; gold_gain .35 1.2 @140', hieb({ n: 3, w: 0.8, r: 'rosa', takt: 50 }), wurf({ spr: ['muenze', 'schluessel', 'diamant'], n: 13, ab: 140 }), rauch({ n: 6, r: 'purpur' }));
  K('Lovely Teddy', 'honig', 'heal .4 1.2; pull_note .35 1.4', kulisse({ art: 'herz', r: 'rosa', q: 19, dy: -2 }), steig({ spr: 'herz', r: 'rose', n: 14 }), sink({ spr: 'wolke', n: 4, r: 'weiss' }));
  K('Luna Kiai', 'mond', 'elem_holy .4 .7; elem_dark .3 .9', kulisse({ art: 'mond', q: 27, dy: -4, d: 1200, r: 'mond' }), steig({ spr: 'mondsichel', n: 7 }), form({ r: 'mond', d: 700 }), nebel({ n: 8, r: 'purpur' }));
  K('Man-Eater Birds', 'schwarz', 'phoenix_cry .3 1.4; booster_card_whoosh .4 1; booster_card_whoosh .4 1.2 @140', wind({ n: 18, spr: 'vogel', hoch: 44 }), sink({ spr: 'feder', n: 14 }), kulisse({ art: 'maul', r: 'blut', q: 15, d: 620 }));
  K('Mausoleum Worm', 'schwarz', 'heavy_impact .45 .7 @110; pull_crack .4 .6', kulisse({ art: 'sarg', r: 'stein', q: 26 }), graben({ n: 24, r: 'stein' }), wurf({ spr: ['ziegel', 'knochen'], r: 'knochen', n: 14, ab: 100 }));
  K('Mimic', 'holz', 'gold_gain .4 .9; jumpscare .2 1.3 @310', huelle({ art: 'kiste', r: 'holz', platzt: 300, spr: 'muenze', n: 18 }), kulisse({ art: 'maul', r: 'blut', q: 18, ab: 280, d: 620 }), glitzer({ n: 8, r: 'gold' }));
  K('Monster Nest', 'blut', 'elem_acid .35 .8; pull_crack .3 1.2 @200', schweb({ spr: 'ei', r: 'knochen', n: 7, hoch: 12, ende: 'fall' }), pfuetze({ r: 'rose' }), augen({ n: 6, r: 'blut' }), krone({ hoch: 12, r: 'rose', ab: 240 }));
  K('Moonlight Butterfly', 'eis', 'booster_glitter .4 1.4; elem_holy .25 1.5', kulisse({ art: 'mond', q: 20, r: 'mond', dy: -8 }), kreisen({ spr: 'schmetterling', n: 6, um: 1.1, hoch: 0.6 }), glitzer({ n: 18 }));
  K('Mountain Boars', 'erde', 'attack_ram .5 .8; footstep .8 .8; footstep .8 .8 @110; footstep .8 .8 @210', landung({ stark: 3, t0: 130 }), sturz({ spr: ['fels', 'brocken'], r: 'stein', n: 13, streu: 420 }), spuren({ spr: 'huf', n: 10 }), wind({ n: 9, r: 'sand', hoch: 10 }));
  K('Mr. Jiggles', 'weiss', 'jumpscare .15 1.5 @120; pull_note .4 .6', echo({ n: 2, hoch: true }), kreisen({ spr: 'ball', n: 6, bunt: true, um: 1, hoch: 0.5 }), form({ art: 'netz', r: 'blut', i: 2, d: 500 }), kopf({ spr: 'ballon', r: 'blut' }));
  K('Mummy Token', 'knochen', 'elem_wind .4 .8; pull_crack .3 .9 @300', huelle({ art: 'kokon', r: 'knochen', platzt: 330 }), wind({ n: 11, r: 'sand' }), kopf({ spr: 'ankh', r: 'gold', ab: 330, d: 800 }));
  K('Night Mare', 'feuer', 'footstep .8 .9; footstep .8 .9 @100; elem_fire .5 .9; elem_dark .35 .8', dunkel({ r: 'nacht' }), flammen({ n: 14, hoch: 20 }), spuren({ spr: 'huf', r: 'feuer', n: 10 }), steig({ spr: 'zzz', r: 'nacht', n: 6 }));
  K('Piggyfied Hero', 'rose', 'booster_umpf .5 1.2; buff .25 1.4', rauch({ n: 16, r: 'rosa', auf: 30 }), form({ r: 'rosa', art: 'netz' }), sturz({ spr: ['helm', 'schwert'], r: 'gold', n: 4, hoch: 60 }), pfuetze({ r: 'erde' }));
  K('Pinaxolotl', 'tuerkis', 'elem_water .4 1.5; booster_burst .25 1.4 @120', wurf({ spr: ['konfetti', 'lolli'], n: 22, bunt: true }), krone({ hoch: 13, r: 'tuerkis' }), steig({ spr: 'blase', n: 8 }));
  K('Plant Golem', 'laub', 'elem_biomancy .5 .7; heavy_impact .35 .9 @160', ranken({ n: 10, blatt: 'blatt', knospe: 'bluete', br: 'rose', hoch: 48 }), sink({ spr: 'rosenblatt', r: 'rose', n: 16 }), graben({ n: 18 }));
  K('Populated Island Turtle', 'meer', 'elem_water .5 .7; heavy_impact .4 .7 @180', pfuetze({ q: 48 }), krone({ hoch: 20, r: 'wasser' }), sturz({ spr: ['tanne', 'ziegel'], r: 'stein', n: 9, steck: true, hoch: 40 }), steig({ spr: 'wolke', r: 'weiss', n: 5 }));
  K('Potion Juggler', 'bunt', 'pull_note .4 1.3; elem_water .3 1.7 @200', kreisen({ spr: 'trank', n: 6, um: 1.6, hoch: 0.9, bunt: true }), wurf({ spr: 'blase', n: 14, bunt: true }), licht({ r: 'gold', n: 1 }));
  K('Powder Keg', 'holz', 'burn .45 1.4; explosion_big .3 1.2 @480', huelle({ art: 'fass', platzt: 470, still: false }), knall({ ab: 470, r: 'feuer', q: 30 }), steig({ spr: 'funke', r: 'feuer', n: 10, hoch: 26 }), wurf({ spr: 'holzscheit', n: 9, ab: 470 }));
  K('Psychic Scout', 'tuerkis', 'pull_reveal .35 1.6; ping .3 .9', puls({ n: 5, takt: 100, r: 'rosa' }), schweb({ spr: ['kiesel', 'karte'], n: 8, ende: 'weg', staub: false }), kulisse({ art: 'auge', q: 14, r: 'rosa', dy: -12 }));
  K('Pyraga', 'koralle', 'elem_fire .5 .8; burn .35 .8', wirbel({ m: 2, flackern: true, dick: 4, form: 'kegel', r: 'feuer', hoch: 38 }), fontaene({ r: 'glut', hoch: 200 }), spuren({ spr: 'pfote', r: 'glut', n: 8 }));
  K('Realmniversal Emperor', 'schatten', 'ddg_manifest .45 .7; elem_dark .5 .6; heavy_impact .4 .7 @240', kulisse({ art: 'spalt', q: 40, r: 'kosmos', d: 1250 }), kreis({ n: 8, zeichen: 'krone', r: 'lila', q: 40 }), blitz({ r: 'lila', n: 4 }), landung({ t0: 240, stark: 3, r: 'purpur' }));
  K('Robird', 'gold', 'laser .2 1.8; elem_lightning .3 1.3', scan({ mal: 2, d: 800 }), wurf({ spr: ['schraube', 'mutter', 'feder'], r: 'stahl', n: 12 }), blitz({ n: 2, r: 'gold', hoch: 40, dick: [3, 2, 1] }));
  K('Rosie, the School Idol', 'rosa', 'match_found .35 1.3; pull_note .4 1.2', licht({ r: 'rosa', n: 3 }), kulisse({ art: 'buehne', r: 'gold', dy: 4 }), steig({ spr: ['note1', 'note2', 'herz'], n: 15, bunt: true }), glitzer({ n: 14 }));
  K('Ritual Animal', 'blut', 'elem_dark .4 .9; footstep .5 .9 @180; ping .3 .6 @260', kreis({ n: 5, r: 'blut', zeichen: 'kerze', q: 24 }), steig({ spr: 'tropfen', r: 'blut', n: 7, hoch: 18 }), kopf({ spr: 'pentakel', r: 'blut' }), spuren({ spr: 'huf', n: 5, r: 'schwarz' }));
  K('Sacred Cattle', 'weiss', 'elem_holy .45 .9; footstep .5 .7', kulisse({ art: 'sonne', r: 'gold', q: 22, dy: -4 }), kopf({ spr: 'halo', r: 'gold', faellt: true }), sink({ spr: 'bluete', r: 'rose', n: 12 }), saeule({ r: 'mond', w: 0.6 }));
  K('Sarcophagus of Sealed Magic', 'gold', 'heavy_impact .4 .7 @400; pull_reveal .35 .8', huelle({ art: 'sarg', r: 'gold', platzt: 400 }), ladung({ r: 'lila', n: 40, d: 380 }), kreis({ zeichen: ['rune1', 'rune2'], n: 6, r: 'lila' }), wind({ n: 8, r: 'sand' }));
  K('Scavenging Crane', 'weiss', 'booster_card_whoosh .45 .9; shuffle .3 1.1', sink({ spr: 'feder', n: 14, r: 'weiss' }), kreisen({ spr: 'karte', n: 5, rein: true, um: 0.9 }), pfuetze({ r: 'meer' }), wurf({ spr: 'fisch', n: 4 }));
  K('Sentient Bomb Golems', 'rost', 'burn .4 1.2; heavy_impact .4 1 @140; heavy_impact .4 1.1 @260', sturz({ spr: 'bombe', r: 'schwarz', n: 9, hoch: 70, streu: 320 }), landung({ t0: 140, r: 'erde' }), steig({ spr: 'funke', r: 'feuer', n: 14 }), risse({ n: 6, r: 'orange' }));
  K('Shroomasaur', 'bonbon', 'elem_biomancy .4 1; heavy_impact .4 .9 @170', landung({ t0: 170, r: 'purpur' }), sturz({ spr: 'pilz', r: 'rosa', n: 10, steck: true, hoch: 12, streu: 340 }), steig({ spr: 'sporen', r: 'meer', n: 18 }), nebel({ n: 8, r: 'purpur' }));
  K('Sky Archeologist', 'sand', 'pull_crack .4 1.2; pull_crack .4 1.3 @160; pull_sparkle .3 1 @320', graben({ r: 'sand', n: 18 }), sturz({ spr: 'spitzhacke', r: 'stahl', n: 4, hoch: 50 }), wurf({ spr: ['muenze', 'knochen', 'maske'], r: 'gold', n: 10, ab: 260 }), sink({ spr: 'wolke', r: 'weiss', n: 4 }));
  K('Sky Shaman', 'erde', 'elem_wind .5 .9; elem_lightning .25 .8 @260', wirbel({ m: 3, r: 'weiss', dick: 2, hoch: 50, form: 'trichter' }), kreisen({ spr: ['maske', 'feder'], r: 'orange', n: 6, hoch: 0.6 }), blitz({ n: 2, ab: 260, r: 'gold' }));
  K('Slave Trader', 'rost', 'chain_add .6 .7; chain_add .6 .8 @120; chain_add .6 .6 @240', ketten({ n: 4, r: 'stahl' }), wurf({ spr: 'muenze', n: 9, ab: 300 }), wind({ n: 7, r: 'sand' }));
  K('Sleeping Beauty', 'rose', 'elem_holy .35 1.2; pull_note .35 .8', ranken({ n: 8, blatt: 'dorn', knospe: 'bluete', br: 'rose', r: 'laub' }), steig({ spr: 'zzz', r: 'eis', n: 7 }), sink({ spr: 'rosenblatt', n: 14 }), strahlen({ r: 'gold', n: 8 }));
  K('Spearman', 'tuerkis', 'slash .4 1; attack_ram .35 1.3 @140', sturz({ spr: 'speer', r: 'meer', n: 11, steck: true, streu: 200 }), hieb({ n: 1, w: -1.57, ab: 180, r: 'meer' }), schock({ ab: 220, r: 'meer' }));
  K('Spirit of the Barbarian Sword', 'feuer', 'slash .5 .7; elem_fire .45 1', kulisse({ art: 'spalt', q: 22, r: 'glut' }), sturz({ spr: 'schwertrunter', r: 'orange', n: 9, steck: true }), hieb({ n: 2, r: 'feuer', ab: 200 }), aura({ r: 'feuer' }));
  K('Spirit of the Forbidden Grimoire', 'purpur', 'elem_dark .5 .8; shuffle .4 .8', kulisse({ art: 'buch', r: 'purpur', q: 27, dy: -4 }), wirbel({ m: 2, r: 'schatten', hoch: 46 }), wind({ n: 12, spr: 'blattpapier', r: 'purpur' }), steig({ spr: ['rune1', 'rune2', 'rune3'], n: 10, r: 'lila' }));
  K('Spirit of the Heart Bow', 'rosa', 'projectile .45 1.3; heal .3 1.3', sturz({ spr: 'pfeilrunter', r: 'rosa', n: 9, steck: true }), kulisse({ art: 'herz', q: 21, dy: -4, r: 'rosa' }), steig({ spr: 'herz', n: 12 }), kulisse({ art: 'fluegel', q: 17, r: 'rosa' }));
  K('Spirit of the Relic Hammer', 'meer', 'heavy_impact .55 .9 @230; elem_lightning .3 .9 @230', sturz({ spr: 'hammer', r: 'meer', n: 6, streu: 120 }), risse({ n: 9, ab: 220, r: 'meer' }), schweb({ spr: 'brocken', n: 9, ab: 200, d: 900, r: 'rost' }), schock({ ab: 230, q: 34, th: 8 }));
  K('Spirit of the Shattered Trident', 'rosa', 'pull_shatter .3 1.3; elem_water .35 1.2', kreisen({ spr: 'dreizack', n: 5, um: 1, hoch: 0.6 }), wurf({ spr: 'splitter', n: 18 }), krone({ hoch: 16, r: 'purpur' }), glitzer({ n: 14 }));
  K('Spirit of the Super-Killing Knife', 'gold', 'slash .5 1.7; slash .5 1.9 @60; slash .5 1.5 @130', hieb({ n: 6, takt: 50, r: 'gold' }), sturz({ spr: 'dolch', r: 'stahl', n: 9 }), dunkel({ r: 'schwarz', d: 600 }));
  K('Spirit of the Ultimate Gun', 'stahl', 'orbital_laser .25 1.4; laser .25 1', scan({ d: 700, mal: 1, r: 'lila' }), ziel({ r: 'lila', d: 620 }), saeule({ r: 'lila', ab: 380, d: 460, w: 0.9 }), kreisen({ spr: 'zahnrad', n: 6, um: 0.9 }));
  K('Stowaway', 'purpur', 'elem_water .4 .6; pull_crack .3 .8 @200', huelle({ art: 'kiste', r: 'holz', platzt: 300 }), tentakel({ n: 5, hoch: 32, r: 'rose' }), augen({ n: 4, r: 'blut' }));
  K('Super Fan', 'gold', 'match_found .4 1.2; attack_ram .25 1.6', puls({ n: 5, takt: 100 }), wurf({ spr: ['konfetti', 'popcorn'], n: 24, bunt: true }), sturz({ spr: 'fahne', r: 'wasser', n: 5, steck: true }), kopf({ spr: 'ausruf', r: 'gold' }));
  K('Suspicious Monster', 'erde', 'booster_slide .4 .7; reveal .2 1.5 @300', huelle({ art: 'wolke', r: 'stein', platzt: 320, risse: false }), kopf({ spr: 'fragezeichen', r: 'gold' }), wurf({ spr: 'fisch', r: 'stahl', n: 6, ab: 320 }));
  K('Taunting Elephant', 'stein', 'heavy_impact .5 .7 @190; ping .3 .5; phoenix_cry .15 .5 @300', landung({ stark: 3, t0: 190 }), puls({ n: 4, ab: 260, r: 'gold' }), kopf({ spr: 'krone', r: 'gold', faellt: true }), wind({ n: 7, r: 'sand', hoch: 12 }));
  K('Test Dummy', 'stein', 'booster_umpf .5 1; booster_umpf .5 1.1 @130; booster_umpf .5 1.2 @260', ziel({ r: 'blut', d: 800 }), wurf({ spr: ['schraube', 'mutter'], n: 9, r: 'stahl' }), kulisse({ art: 'ziffern', r: 'blut', q: 24 }), knall({ q: 12, r: 'gold', ab: 260, rauch: false }));
  K('The Creepy Clown of Heaven', 'bunt', 'jumpscare .2 1.1 @300; pull_note .45 .7; elem_holy .3 .6', vorhang({ r: 'blut', d: 850 }), steig({ spr: ['ballon', 'ballon2'], bunt: true, n: 13 }), kulisse({ art: 'sonne', r: 'gold', q: 25 }), konfetti({ ab: 280 }));
  K('The Egg of God', 'gold', 'elem_holy .55 .8; ddg_manifest .3 1.2', saeule({ w: 1.1, d: 800, r: 'gold' }), strahlen({ n: 14, r: 'mond' }), sink({ spr: 'feder', r: 'weiss', n: 14 }), kopf({ spr: 'halo', faellt: true }));
  K('The Golden Abomination', 'gold', 'gold_gain .5 .7; elem_acid .4 .7', pfuetze({ q: 42 }), krone({ hoch: 26 }), tentakel({ n: 5, hoch: 34, naepfe: false }), wurf({ spr: 'muenze', n: 18, ab: 100 }));
  K("The Master's Spy", 'schwarz', 'booster_card_whoosh .4 .8; elem_dark .4 1', rauch({ n: 18, auf: 30, v: [10, 60] }), augen({ n: 5, r: 'blut' }), kreisen({ spr: 'karte', r: 'blut', n: 4, rein: true }), kopf({ spr: 'halo', r: 'blut' }));
  K('The Oracle of Heaven', 'purpur', 'elem_holy .5 1.1; pull_reveal .3 1.2', saeule({ r: 'mond', w: 0.7, d: 620 }), kulisse({ art: 'auge', r: 'gold', q: 18, dy: -12 }), kreisen({ spr: 'karte', r: 'gold', n: 6, um: 0.8, hoch: 0.5 }));
  K('The Root of all Evil', 'schwarz', 'elem_biomancy .4 .5; elem_dark .5 .7', ranken({ n: 10, dick: 4, blatt: 'dorn', r: 'schwarz', hoch: 46 }), augen({ n: 6, r: 'blut' }), risse({ n: 9, r: 'blut' }));
  K('The Root of all Presents', 'blut', 'elem_biomancy .35 .8; pull_sparkle .4 1.2', ranken({ n: 8, dick: 3, blatt: 'kugelrot', knospe: 'stern', br: 'gold', r: 'schwarz' }), wurf({ spr: ['geschenk', 'stock'], n: 11 }), sink({ spr: 'flocke', r: 'eis', n: 14 }), glitzer({ n: 12, bunt: true }));
  K('The Spawn Mother', 'schatten', 'elem_acid .5 .6; elem_dark .5 .6; heavy_impact .4 .6 @220', pfuetze({ q: 50, r: 'schwarz' }), tentakel({ n: 9, hoch: 40, dick: 6, r: 'schwarz' }), wurf({ spr: ['wurm', 'spinne', 'ei'], r: 'rose', n: 14, ab: 180 }), augen({ n: 7, r: 'blut' }));
  K('The Thing in the Ship', 'rose', 'elem_water .4 .5; chain_add .4 .5; elem_dark .4 .7', huelle({ art: 'fass', r: 'holz', platzt: 300 }), tentakel({ n: 8, hoch: 38, r: 'rose' }), pfuetze({ r: 'tief', q: 34 }), dunkel({ r: 'nacht' }));
  K('The Weather Orchestra', 'wasser', 'weather_thunder .25 1.4; pull_note .4 1; pull_note .4 1.3 @180', niederschlag({ n: 26 }), steig({ spr: ['note1', 'note2'], n: 13, bunt: true }), kreisen({ spr: ['wolke', 'sonne', 'blitz', 'flocke'], n: 4, bunt: false, hoch: 1, um: 0.8, r: 'gold' }));
  K('Time Tyrant', 'gold', 'doom_tick .6 1; doom_tick .6 1 @150; doom_tick .6 1 @300; pull_circle .25 1.3', kulisse({ art: 'uhr', r: 'knochen', q: 27, dy: -4, d: 1200 }), kreisen({ spr: 'sanduhr', r: 'gold', n: 5, um: -1, hoch: 0.4 }), kopf({ spr: 'fragezeichen', r: 'weiss' }), wind({ n: 8, r: 'sand' }));
  K('Tobi, the Average Student', 'wald', 'ui_click .5 1; shuffle .3 1.2', sink({ spr: 'blattpapier', n: 6 }), kopf({ spr: 'buch', r: 'wald', faellt: true }), schock({ q: 20, r: 'wald' }), glitzer({ n: 4 }));
  K('Traveler from the Future', 'technik', 'pull_circle .35 1.6; elem_lightning .35 1.4', kulisse({ art: 'uhr', r: 'technik', q: 22 }), kulisse({ art: 'spalt', q: 26, r: 'technik', d: 700 }), blitz({ n: 4, hoch: 46, dick: [3, 2, 1] }), form({ r: 'technik', d: 700 }));
  K('Trident Spirit - Hammer Absorbed', 'rosa', 'heavy_impact .5 1 @230; pull_shatter .3 1; elem_water .3 1', kreisen({ spr: ['dreizack', 'hammer'], n: 6, rein: true, um: 1.2, hoch: 0.6 }), knall({ ab: 780, q: 26, rauch: false }), risse({ n: 8, r: 'rosa' }), helix({ b: 'meer' }));
  K('Undead Guardian Angel', 'purpur', 'elem_holy .4 .6; elem_dark .35 1', kulisse({ art: 'fluegel', r: 'purpur' }), kopf({ spr: 'halo', r: 'lila' }), sink({ spr: 'feder', r: 'schatten', n: 14 }), graben({ n: 14, r: 'schwarz' }));
  K('Undurdle', 'knochen', 'pull_crack .3 1.2; revive .3 1.2 @140', graben({ n: 14 }), kreisen({ spr: 'knochen', n: 6, rein: true, um: 0.9, hoch: 0.2 }), form({ r: 'knochen', d: 600 }));
  K('Vinepire', 'blut', 'elem_biomancy .4 1; elem_dark .3 1.1', ranken({ n: 8, r: 'blut', blatt: 'dorn', knospe: 'tropfen', hoch: 32 }), pfuetze({ r: 'blut' }), kreisen({ spr: 'fledermaus', r: 'blut', n: 3, hoch: 0.8 }));
  K('Waitress', 'wasser', 'gold_gain .2 1.7; pull_note .35 1.4; heal .25 1.3 @200', kreisen({ spr: ['teller', 'krug'], n: 6, um: 1.1, hoch: 0.7, r: 'honig' }), steig({ spr: ['herz', 'blase'], n: 9, r: 'rose' }), schock({ q: 22, r: 'wasser' }));
  K('Water Golem', 'wasser', 'elem_water .6 .7; heavy_impact .3 .8 @200', huelle({ art: 'kugel', platzt: 280, risse: false }), krone({ hoch: 30, ab: 260 }), helix({ b: 'meer', dick: 3 }), pfuetze({ q: 40 }));
  K('Wavilion', 'rose', 'elem_water .5 1.1; ping .25 .7', wind({ n: 14, r: 'wasser', hoch: 18 }), krone({ hoch: 24, r: 'wasser' }), steig({ spr: 'blaseg', r: 'rosa', n: 9 }), fontaene({ hoch: 160, n: 24, r: 'eis' }));
  K('Weapon Collecting Wight', 'technik', 'slash .35 .8; slash .35 1 @140; elem_dark .35 1.2', kreisen({ spr: ['schwert', 'axt', 'dolch', 'schild', 'sense', 'keule'], n: 6, um: 0.9, hoch: 0.5, r: 'stahl' }), nebel({ n: 10, r: 'nacht' }), aura({ r: 'technik', n: 16 }));
  K('Wendy, the Shy Girl', 'rose', 'heal .25 1.6; booster_slide .3 1.4', huelle({ art: 'wolke', r: 'weiss', platzt: 420, risse: false, still: true }), steig({ spr: 'herz', n: 5, hoch: 18 }), kopf({ spr: 'ausruf', r: 'rose', ab: 420, d: 700 }));
  K('White Sacrificial Bull', 'weiss', 'footstep .8 .6; elem_holy .45 .8; footstep .8 .6 @160', landung({ r: 'weiss', t0: 180 }), kulisse({ art: 'krone', r: 'gold', q: 17, dy: -20 }), flammen({ n: 9, r: 'gold', hoch: 12 }), sink({ spr: 'ahorn', r: 'gold', n: 9 }));
  K('Winged Haressassin', 'nacht', 'elem_wind .45 1.4; slash .5 1.5 @140', kulisse({ art: 'fluegel', r: 'eis' }), komet({ spr: 'shuriken', r: 'stahl', t0: 200, von: 1 }), hieb({ n: 3, r: 'eis', ab: 200, takt: 60 }), sink({ spr: 'feder', r: 'weiss', n: 10 }));
  K('Wire Hatchling', 'honig', 'elem_lightning .35 1.6; pull_crack .3 1.6 @260', huelle({ art: 'ei', r: 'stahl', platzt: 260 }), blitz({ n: 3, r: 'gold', hoch: 36, ab: 240, dick: [2, 1, 1] }), wirbel({ m: 2, dick: 1, um: 3, r: 'stahl', hoch: 20 }));
  K('Wise Village Elder', 'knochen', 'elem_holy .35 1; pull_sparkle .3 .8', kreis({ n: 6, zeichen: 'stern', r: 'gold' }), saeule({ r: 'mond', w: 0.45, d: 560 }), kulisse({ art: 'buch', q: 17, dy: -14, r: 'knochen' }), sink({ spr: 'blatt', r: 'laub', n: 7 }));
  K('Zira Racer', 'stein', 'attack_ram .55 1.3; elem_wind .4 1.6', wind({ n: 22, r: 'weiss', hoch: 26 }), echo({ n: 3, weit: 40 }), kreisen({ spr: 'reifen', n: 2, um: 3, hoch: 0, r: 'schwarz' }), rauch({ n: 10, v: [40, 110], auf: 6 }));
  K('Archer', 'stahl', 'projectile .45 1.1; projectile .45 1.2 @110; projectile .45 1 @220', sturz({ spr: 'pfeilrunter', n: 13, steck: true, streu: 330 }), kopf({ spr: 'feder', r: 'wasser' }), ziel({ r: 'gold', d: 520 }));
  K('Doctor Fester', 'blut', 'heal .3 .6; elem_lightning .3 1; damage .25 .8 @200', kreisen({ spr: ['kreuz', 'dolch', 'trank'], n: 6, um: 0.8 }), blitz({ n: 2, r: 'gift', hoch: 50 }), wurf({ spr: 'tropfen', n: 14, ab: 120 }), pfuetze({}));

  // ══ Bomblebees ══
  K('Bomblebee', 'honig', 'burn .3 1.6; explosion_big .3 1.4 @320', kreisen({ spr: 'biene', n: 6, um: 1.5, hoch: 0.6 }), wurf({ spr: 'bombe', r: 'schwarz', n: 7 }), knall({ ab: 320, r: 'feuer', q: 24 }));
  K('Carpet Bomblebee', 'honig', 'explosion_big .25 1.6 @200; explosion_big .25 1.7 @330; explosion_big .25 1.5 @460', sturz({ spr: 'bombe', r: 'schwarz', n: 12, streu: 420 }), flammen({ n: 12, hoch: 14, ab: 240, d: 780, r: 'feuer' }), wind({ n: 9 }));
  K('Dive Bomblebee', 'honig', 'projectile .4 1.4; explosion_big .3 1.6 @240', komet({ spr: 'biene', t0: 240, von: -1 }), ziel({ r: 'blut', d: 380 }), rauch({ n: 9, ab: 240 }));
  K('Time Bomblebee', 'gold', 'doom_tick .6 1.3; doom_tick .6 1.4 @130; doom_tick .6 1.5 @260; explosion_big .28 1.4 @420', kulisse({ art: 'uhr', r: 'knochen', q: 24 }), kreisen({ spr: ['bombe', 'biene'], r: 'honig', n: 6, um: 0.5, hoch: 0.5 }), knall({ ab: 420, r: 'feuer', q: 22 }));

  // ══ Cardinal Beasts: Element und Himmelsrichtung ══
  K('Cardinal Beast Baihu', 'frost', 'ddg_manifest .4 1; slash .5 .8 @180; elem_wind .4 .8', kulisse({ art: 'maul', r: 'frost', q: 27 }), hieb({ n: 5, w: 0.9, r: 'weiss', ab: 180, takt: 45 }), wirbel({ m: 2, r: 'stahl', dick: 2, hoch: 50 }), kreis({ n: 8, zeichen: 'pfote', r: 'eis' }));
  K('Cardinal Beast Qinglong', 'technik', 'ddg_manifest .4 1.1; elem_lightning .5 .9; elem_lightning .4 1.2 @320; weather_rain .2 1', blitz({ n: 6, takt: 80 }), blitz({ n: 2, takt: 260, ab: 180, r: 'gold' }), wirbel({ m: 1, dick: 5, lang: 3, um: 1.6, hoch: 64, r: 'frost' }), sink({ spr: 'wolke', r: 'frost', n: 7 }), niederschlag({ r: 'wasser', n: 30 }), kreis({ n: 8 }));
  K('Cardinal Beast Xuanwu', 'wasser', 'ddg_manifest .4 .8; elem_water .4 .7; elem_wind .35 .6 @120; elem_water .25 1.3 @700', pfuetze({ d: 1800, r: 'tief' }), nebelbank({ r: 'frost' }), morgana({ kul: 'pagode', r: 'meer', rb: 'frost', q: 15 }), steig({ spr: 'tropfen', r: 'wasser', n: 7, ab: 300 }));
  K('Cardinal Beast Zhuque', 'glut', 'ddg_manifest .4 1.2; phoenix_cry .4 1.1; elem_fire .5 1', kulisse({ art: 'fluegel', r: 'orange', q: 34 }), flammen({ n: 18, hoch: 20, r: 'feuer' }), sink({ spr: 'feder', r: 'feuer', n: 18 }), kreis({ n: 5, zeichen: 'flamme', r: 'feuer' }));

  // ══ Chaorcs ══
  K('Chaorc Cannon Fodder', 'schwarz', 'explosion_big .35 1.1 @260; burn .35 1.4', kulisse({ art: 'spalt', r: 'glut', q: 16 }), knall({ ab: 260, r: 'feuer', q: 26 }), wurf({ spr: ['kugel', 'knochen'], n: 9, ab: 260 }));
  K('Chaorc Corpse Cannibal', 'erde', 'pull_crack .4 .9; damage .3 .7 @180', wurf({ spr: ['knochen', 'schaedel', 'rippe'], r: 'knochen', n: 15 }), pfuetze({ r: 'blut' }), kulisse({ art: 'maul', r: 'blut', q: 14, d: 600 }));
  K('Chaorc Friendly Fireballer', 'glut', 'elem_fire .5 1.1; elem_fire .4 1.4 @200', kreisen({ spr: 'flamme', r: 'feuer', n: 7, um: 1.8, hoch: 0.6 }), knall({ r: 'feuer', ab: 220, q: 18, rauch: false }), kopf({ spr: 'herz', r: 'blut' }));
  K('Chaorc Pyre Grill Master', 'feuer', 'burn .55 1; elem_fire .4 .8', flammen({ n: 18, hoch: 26 }), sturz({ spr: 'holzscheit', n: 10, steck: true, hoch: 40 }), dampf({ n: 4, r: 'stein' }), steig({ spr: 'funke', n: 16 }));
  K('Chaorc Rider Warg', 'schwarz', 'attack_ram .5 .9; phoenix_cry .15 .6', wind({ n: 18, r: 'erde', hoch: 16 }), spuren({ spr: 'pfote', r: 'blut', n: 11 }), hieb({ n: 3, w: 0.7, r: 'blut', ab: 160, takt: 50 }), landung({ t0: 150 }));
  K('Chaorc Ruin Mourner', 'purpur', 'elem_dark .35 .7; pull_crack .35 .6', sturz({ spr: ['ziegel', 'fels'], r: 'stein', n: 11, hoch: 60 }), steig({ spr: 'seele', r: 'purpur', n: 8 }), niederschlag({ n: 20, r: 'lila' }), kulisse({ art: 'grab', r: 'stein', auf: true, q: 17 }));

  // ══ Chess: Schachbrett in eigener Farbe, je Figur eine eigene Geste ══
  K('Bishop of Kings [B]', 'schwarz', 'ui_click .6 .7; elem_dark .3 1.1', schach({}), saeule({ r: 'schatten', w: 0.5 }), kreisen({ spr: 'kreuz', r: 'gold', n: 4, um: 0.7, hoch: 0.7 }), hieb({ n: 2, r: 'lila', w: 0.78, takt: 120 }));
  K('Bishop of Kings [W]', 'weiss', 'ui_click .6 1; elem_holy .35 1.1', schach({}), saeule({ r: 'mond', w: 0.5 }), kreisen({ spr: 'kreuz', r: 'gold', n: 4, um: -0.7, hoch: 0.7 }), hieb({ n: 2, r: 'gold', w: -0.78, takt: 120 }));
  K('Knight of Kings [B]', 'schwarz', 'ui_click .6 .7; footstep .8 .9; footstep .8 .9 @120', schach({}), landung({ t0: 190, r: 'stein' }), spuren({ spr: 'huf', r: 'lila', n: 8 }), hieb({ n: 1, w: 0, r: 'stahl', ab: 220 }));
  K('Knight of Kings [W]', 'weiss', 'ui_click .6 1; footstep .8 1.1; footstep .8 1.1 @120', schach({}), landung({ t0: 190, r: 'weiss' }), spuren({ spr: 'huf', r: 'gold', n: 8 }), hieb({ n: 1, w: 0, r: 'gold', ab: 220 }));
  K('Pawn of Kings [B]', 'schwarz', 'ui_click .6 .8; footstep .5 1', schach({ n: 2 }), schock({ q: 20 }), kopf({ spr: 'fahne', r: 'lila' }));
  K('Pawn of Kings [W]', 'weiss', 'ui_click .6 1.1; footstep .5 1.2', schach({ n: 2 }), schock({ q: 20 }), kopf({ spr: 'fahne', r: 'gold' }));
  K('Queen of Kings [B]', 'schwarz', 'ui_click .6 .7; ddg_manifest .3 .9', schach({ n: 4 }), kulisse({ art: 'krone', r: 'lila', q: 20, dy: -14 }), strahlen({ r: 'schatten', n: 8 }), sink({ spr: 'rosenblatt', r: 'purpur', n: 13 }));
  K('Queen of Kings [W]', 'weiss', 'ui_click .6 1; ddg_manifest .3 1.2', schach({ n: 4 }), kulisse({ art: 'krone', r: 'gold', q: 20, dy: -14 }), strahlen({ r: 'gold', n: 8 }), sink({ spr: 'rosenblatt', r: 'weiss', n: 13 }));
  K('Rook of Kings [B]', 'schwarz', 'ui_click .6 .6; heavy_impact .4 .8 @180', schach({}), kulisse({ art: 'schloss', r: 'schwarz', auf: true, q: 19 }), sturz({ spr: 'ziegel', r: 'schwarz', n: 9 }));
  K('Rook of Kings [W]', 'weiss', 'ui_click .6 .9; heavy_impact .4 1 @180', schach({}), kulisse({ art: 'schloss', r: 'stein', auf: true, q: 19 }), sturz({ spr: 'ziegel', r: 'salz', n: 9 }));

  // ══ Cool: nordische Sagen mit Sonnenbrille ══
  K('Hipdall, Protector of Coolness', 'gold', 'sunglasses_drop .45 1; pull_note .4 .8; phoenix_cry .1 .6', puls({ n: 5, r: 'gold' }), kulisse({ art: 'regenbogen', q: 27 }), steig({ spr: 'trompete', n: 6 }));
  K('Phatnir, Prototype of Coolness', 'stahl', 'sunglasses_drop .45 .9; laser .2 1.2', ketten({ n: 4, r: 'gold' }), scan({ d: 700, r: 'gold' }), wurf({ spr: ['schraube', 'muenze'], n: 11, ab: 200 }));
  K('Swagdri, Forger of Coolness', 'orange', 'sunglasses_drop .45 1.1; heavy_impact .45 1.4 @120; heavy_impact .45 1.5 @330', sturz({ spr: ['hammer', 'amboss'], r: 'stahl', n: 6 }), funken({ n: 40, r: 'feuer', ab: 220, v: [60, 190] }), funken({ n: 30, r: 'gold', ab: 440 }), flammen({ n: 8, hoch: 10 }));
  K('The Nornstellar, Foretellers of Coolness', 'gold', 'sunglasses_drop .45 .8; pull_reveal .3 .9', faden({ n: 3 }), kreisen({ spr: ['rune1', 'rune2', 'rune3'], n: 9, um: 0.9, hoch: 0.4 }), helix({ b: 'orange', dick: 1 }), dunkel({ r: 'schwarz', d: 700 }));
  K('Thrysh, Robber of Coolness', 'eis', 'sunglasses_drop .45 .7; elem_ice .45 .8; heavy_impact .3 .8 @170', zacken({ n: 13, hoch: 36, breit: 5 }), landung({ t0: 170, r: 'frost', stark: 3 }), sink({ spr: 'flocke', n: 9 }), kopf({ spr: 'krone', r: 'eis', faellt: true }));
  K('Wildur, the Shining Coolness', 'mond', 'sunglasses_drop .45 1.3; heal .3 1.4', kulisse({ art: 'sonne', r: 'gold', q: 22 }), steig({ spr: ['blase', 'blaseg'], r: 'eis', n: 13 }), glitzer({ n: 14 }));
  K('Wowkyrie, Bringer of Coolness', 'bunt', 'sunglasses_drop .45 1.2; elem_wind .35 1.4; footstep .7 1.3', kulisse({ art: 'regenbogen', q: 30 }), glitzer({ n: 18, bunt: true }), spuren({ spr: 'huf', r: 'rosa', n: 9 }), sink({ spr: 'feder', r: 'weiss', n: 7 }));
  K('Yolomungandr, Ender of Coolness', 'nacht', 'sunglasses_drop .45 .6; elem_water .5 .5; heavy_impact .45 .6 @200', krone({ hoch: 34, q: 38 }), pfuetze({ q: 50 }), wirbel({ m: 1, dick: 7, lang: 2.2, um: 1.2, hoch: 56, r: 'nacht' }), ketten({ n: 2, r: 'gold' }));

  // ══ Cosmic Depths ══
  K('Analyzer from the Cosmic Depths', 'alien', 'ping .35 1.4; laser .18 1.6', scan({ d: 900, mal: 3 }), glitzer({ n: 14, r: 'kosmos' }), kreisen({ spr: 'auge', n: 3, um: 1.2, hoch: 0.7 }));
  K('Gatherer from the Cosmic Depths', 'alien', 'pull_circle .3 1.3; ping .3 1.1', ladung({ n: 46, r: 'kosmos', d: 520 }), kulisse({ art: 'ufostrahl', q: 18, r: 'alien' }), schweb({ spr: ['kiesel', 'karte', 'blatt'], n: 9, ende: 'hoch' }));
  K('Invader from the Cosmic Depths', 'alien', 'pull_circle .4 .7; orbital_laser .25 .8; heavy_impact .3 .7 @240', kulisse({ art: 'planet', r: 'purpur', q: 27, dy: -8, d: 1200 }), saeule({ w: 1.1, d: 640 }), reifen({ n: 5, runter: true, r: 'alien' }), glitzer({ n: 22, r: 'kosmos' }));
  K('Invader Token', 'purpur', 'ping .3 1.7; laser .15 1.9', kulisse({ art: 'ufostrahl', q: 15, r: 'purpur' }), kreisen({ spr: 'ufo', n: 3, um: 1.4, hoch: 1, r: 'lila' }), glitzer({ n: 9, r: 'kosmos' }));
  K('Life-Searcher from the Cosmic Depths', 'rost', 'ping .35 .8; ping .35 .8 @240; ping .35 .8 @480', puls({ n: 4, takt: 220, r: 'alien', fl: 0.4 }), tentakel({ n: 4, dick: 3, hoch: 30, r: 'rost', naepfe: false }), saeule({ r: 'alien', w: 0.4, d: 700 }));

  // ══ Crystals (Gwen) ══
  K('Big Gwen Guard', 'lila', 'pull_shatter .3 1.2; attack_ram .35 .9 @160', zacken({ n: 11, hoch: 26, r: 'lila' }), kulisse({ art: 'schild', r: 'lila', q: 23 }), sturz({ spr: 'axt', r: 'stahl', n: 4, steck: true }));
  K('Chatty Town Guard', 'lila', 'ui_prompt_open .4 1.3; ui_prompt_open .4 1.6 @160; ui_prompt_open .4 1.4 @320', steig({ spr: ['ausruf', 'fragezeichen', 'note1'], n: 11, bunt: true }), puls({ n: 3, r: 'rosa' }), schweb({ spr: 'kristall', n: 6, ende: 'rein', staub: false }));
  K('Grinning Cat', 'purpur', 'pull_note .4 .7; reveal .2 1.7', kulisse({ art: 'maul', r: 'rosa', q: 18, d: 1000 }), rauch({ n: 14, r: 'purpur', auf: 26 }), echo({ n: 2 }), glitzer({ n: 8, spr: 'kristall', r: 'lila' }));

  // ══ Cute ══
  K('Cute Bird', 'eis', 'heal .35 1.6; booster_card_whoosh .35 1.6', sink({ spr: 'feder', n: 10 }), steig({ spr: ['note1', 'herz'], r: 'wasser', n: 8 }), kreisen({ spr: 'wolke', n: 3, hoch: 0.4, r: 'weiss', um: 0.8 }));
  K('Cute Bunny', 'weiss', 'heal .35 1.5; booster_umpf .5 1.6; booster_umpf .5 1.8 @170', spuren({ spr: 'pfote', r: 'rose', n: 9 }), wurf({ spr: ['bluete', 'herz'], r: 'rose', n: 14 }), kreisen({ spr: 'fledermaus', n: 3, r: 'purpur', hoch: 0.8 }));
  K('Cute Cat', 'rosa', 'heal .35 1.7; pull_note .3 1.6', kulisse({ art: 'herz', q: 17, r: 'rosa' }), spuren({ spr: 'pfote', n: 8 }), glitzer({ n: 10 }));
  K('Cute Dog', 'honig', 'heal .35 1.4; booster_umpf .4 1.4', wurf({ spr: ['knochen', 'herz'], r: 'knochen', n: 11 }), spuren({ spr: 'pfote', r: 'erde', n: 9 }), kopf({ spr: 'herz', r: 'rose' }));
  K('Cute Familiar', 'rosa', 'heal .3 1.6; spell_cast .4 1.4', kreis({ n: 5, r: 'rosa' }), steig({ spr: ['stern', 'herz'], n: 11 }), form({ r: 'rose', d: 500 }));
  K('Cute Hydra', 'lila', 'heal .3 1.1; heavy_impact .3 1.1 @180', steig({ spr: 'herz', n: 15, r: 'lila' }), tentakel({ n: 6, hoch: 32, r: 'purpur' }), kulisse({ art: 'fluegel', r: 'purpur', q: 24 }), landung({ t0: 180, r: 'rosa' }));
  K('Cute Phoenix', 'feuer', 'heal .3 1.3; phoenix_cry .3 1.4; elem_fire .3 1.4', kulisse({ art: 'herz', r: 'orange', q: 24 }), flammen({ n: 12, hoch: 15 }), sink({ spr: ['feder', 'herz'], r: 'orange', n: 12 }));
  K('Mean Cute Cat', 'schwarz', 'heal .25 .7; slash .4 1.6 @140', kulisse({ art: 'herz', q: 17, r: 'schatten' }), hieb({ n: 3, w: 0.8, r: 'blut', ab: 140, takt: 45 }), augen({ n: 3, r: 'blut' }));

  // ══ Cybugs ══
  K('Cybug ANTS', 'stahl', 'laser .15 1.8; footstep .4 2; footstep .4 2 @60; footstep .4 2 @120', wind({ n: 12, spr: 'ameise', hoch: 6, r: 'stahl' }), scan({ d: 700, mal: 1, r: 'blut' }), graben({ n: 10 }));
  K('Cybug BEE', 'wald', 'laser .15 1.6; elem_lightning .3 1.6', kulisse({ art: 'ziffern', q: 28 }), kreisen({ spr: ['platine', 'biene'], n: 6, um: 1.3 }), blitz({ n: 2, r: 'wald', hoch: 50, dick: [3, 1, 1] }));
  K('Cybug CENTIPEDE', 'rost', 'chain_add .5 1.2; attack_ram .35 1.3', kreisen({ spr: 'zahnrad', n: 9, um: 1.3, hoch: 0.05, r: 'rost' }), dampf({ n: 4, r: 'stein' }), graben({ n: 18 }));
  K('Cybug LADYBUG', 'stahl', 'laser .15 2; buff .2 1.6', scan({ d: 850, mal: 2, r: 'eis' }), steig({ spr: 'propeller', n: 9 }), funken({ n: 18, r: 'eis' }));
  K('Cybug LOCUST', 'stahl', 'booster_umpf .5 1.5; laser .15 1.7 @120', komet({ spr: 'heuschrecke', r: 'stahl', t0: 230 }), wurf({ spr: 'schraube', n: 9, ab: 230 }), wind({ n: 9, spr: 'heuschrecke', v: -1 }));
  K('Cybug RHINOCEROS', 'stahl', 'attack_ram .55 .8; heavy_impact .4 .9 @170', landung({ t0: 170, stark: 3 }), wurf({ spr: ['mutter', 'schraube', 'brocken'], n: 13, ab: 160 }), wind({ n: 14, hoch: 12, r: 'rost' }), risse({ n: 5, dunkel: true }));
  K('Cybug SCARAB', 'gold', 'laser .2 1.3; elem_fire .35 1.4', kopf({ spr: 'ankh', r: 'gold' }), saeule({ r: 'feuer', d: 420, w: 0.8 }), kreisen({ spr: 'skarabaeus', n: 5, um: 1, hoch: 0.4 }), dampf({ n: 2 }));

  // ══ Cycling Demons: je ein Element, im Kreis ══
  K('Bouldor Demon', 'erde', 'heavy_impact .45 .9; pull_crack .4 .9', wirbel({ m: 1, dick: 5, um: 2, hoch: 20 }), zacken({ n: 9, hoch: 20, breit: 4.5 }), schweb({ spr: 'brocken', n: 9 }));
  K('Herbithorn Demon', 'laub', 'elem_biomancy .5 1.1; pull_crack .3 1.3', wirbel({ m: 1, dick: 4, um: 2, hoch: 22 }), ranken({ n: 8, blatt: 'dorn', hoch: 28 }), sink({ spr: 'blatt', n: 9 }));
  K('Hydrogen Demon', 'wasser', 'elem_water .5 1.2; ping .2 1.6', wirbel({ m: 2, dick: 4, um: 2, hoch: 30 }), krone({ hoch: 18 }), steig({ spr: ['blase', 'blaseg'], r: 'eis', n: 12 }));
  K('Infernous Demon', 'feuer', 'elem_fire .5 1; burn .35 1.3', wirbel({ m: 2, dick: 4, um: 2, flackern: true, hoch: 34 }), flammen({ n: 11, hoch: 17 }));
  K('Serpentous Demon', 'meer', 'poison .4 1.1; elem_acid .3 1.2', wirbel({ m: 1, dick: 4, lang: 3, um: 2, hoch: 34 }), steig({ spr: 'schlange', n: 6 }), pfuetze({ r: 'gift' }));

  // ══ Debt-O-Trons ══
  K('Debt-O-Tron Model Backup Duplicator', 'gold', 'laser .2 1.1; pull_circle .25 1.6', echo({ n: 3 }), scan({ d: 900, mal: 2 }), kreisen({ spr: 'karte', r: 'gold', n: 5, um: 1 }), licht({ r: 'mond' }));
  K('Debt-O-Tron Model Loan Shredder', 'stahl', 'booster_rip .5 1; booster_rip .5 1.2 @200', wurf({ spr: ['blattpapier', 'konfetti'], n: 26, hoch: 230, r: 'weiss' }), kreisen({ spr: 'zahnrad', n: 5, um: 2, hoch: 0.2 }), scan({ d: 600, mal: 1, r: 'blut' }));
  K('Debt-O-Tron Model Missing Parts', 'rost', 'explosion_big .35 1.2 @200; chain_add .5 .8', knall({ ab: 200, r: 'feuer', q: 28 }), wurf({ spr: ['zahnrad', 'schraube', 'mutter'], r: 'rost', n: 18, ab: 200 }), dampf({ n: 4, r: 'schwarz' }));
  K('Debt-O-Tron Model Money Printer', 'wald', 'gold_gain .45 1.1; shuffle .4 1.6', wurf({ spr: ['karte', 'muenze'], r: 'wald', n: 22, hoch: 220 }), kulisse({ art: 'ziffern', q: 24 }), dampf({ n: 2 }));
  K('Debt-O-Tron Model Scrap Plow', 'schwarz', 'attack_ram .5 .7; heavy_impact .4 .8 @180', wind({ n: 12, spr: ['schraube', 'mutter', 'ziegel'], r: 'rost', hoch: 14 }), landung({ t0: 180, r: 'rost', stark: 3 }), licht({ n: 2, r: 'gold' }));

  // ══ Deepsea: alles steigt aus der Tiefe ══
  K('Dark Deepsea God', 'wald', 'elem_water .55 .5; elem_dark .55 .5; heavy_impact .5 .5 @240', pfuetze({ q: 60, r: 'tief', d: 1250 }), tentakel({ n: 11, hoch: 58, dick: 8, r: 'wald' }), kulisse({ art: 'auge', r: 'blut', q: 24, dy: -16 }), krone({ hoch: 34, r: 'tief', ab: 120 }), dunkel({ r: 'tief' }));
  K('Deepsea Bats', 'tief', 'elem_water .4 1.3; booster_card_whoosh .4 1', steig({ spr: 'blase', r: 'eis', n: 12 }), kreisen({ spr: 'fledermaus', n: 6, um: 1.6, hoch: 0.8, r: 'tief' }), pfuetze({}));
  K('Deepsea Horror Clown', 'tief', 'elem_water .4 .8; pull_note .4 .5', steig({ spr: ['ballon', 'ballon2', 'blaseg'], r: 'wasser', n: 14 }), vorhang({ r: 'nacht', d: 800 }), krone({ hoch: 14, ab: 200 }));
  K("Deepsea Jack O' Lantern", 'tief', 'elem_water .35 1; elem_fire .25 .7', schweb({ spr: 'kuerbis', r: 'lila', n: 6, ende: 'weg' }), flammen({ n: 9, hoch: 12, r: 'lila' }), steig({ spr: 'blase', n: 9, r: 'purpur' }), pfuetze({ r: 'schatten' }));
  K('Deepsea Monstrosity', 'nacht', 'elem_water .45 .6; elem_acid .45 .6', tentakel({ n: 9, hoch: 48, dick: 4, r: 'blut' }), pfuetze({ q: 40, r: 'nacht' }), steig({ spr: 'blaseg', r: 'tief', n: 11 }), augen({ n: 6, r: 'blut', dunkel: false }));
  K('Deepsea Mummy', 'tief', 'elem_water .4 .9; pull_crack .3 .8 @300', huelle({ art: 'kokon', r: 'tief', platzt: 320 }), krone({ ab: 300, hoch: 16 }), steig({ spr: 'blase', n: 10, r: 'eis' }));
  K('Deepsea Pirate', 'tief', 'elem_water .45 .9; chain_add .4 .6', kulisse({ art: 'anker', r: 'stahl', q: 22 }), krone({ hoch: 20 }), wurf({ spr: 'muenze', n: 8, ab: 120 }), steig({ spr: 'blase', n: 8, r: 'eis' }));
  K('Deepsea Poltergeister', 'meer', 'elem_water .35 1.2; elem_dark .3 1.4', kreisen({ spr: 'seele', n: 6, um: 1.4, hoch: 0.7 }), schweb({ spr: ['teller', 'krug', 'kerze'], n: 7, ende: 'fall', staub: false }), pfuetze({ r: 'tief' }));
  K('Deepsea Primordium', 'nacht', 'elem_water .55 .6; elem_acid .35 .8', krone({ hoch: 16, q: 32, r: 'tief' }), pfuetze({ q: 46, r: 'nacht' }), steig({ spr: ['auge', 'blase'], r: 'wasser', n: 13, hoch: 24 }));
  K('Deepsea Reaper', 'tief', 'elem_water .4 .7; slash .45 .7 @180', hieb({ n: 1, w: -0.6, r: 'eis', ab: 180, lang: 38 }), dunkel({ r: 'nacht' }), steig({ spr: ['seele', 'blase'], r: 'meer', n: 11 }), kreisen({ spr: 'sense', r: 'stahl', n: 2, um: 1.2 }));
  K('Deepsea Siren', 'meer', 'elem_water .4 1.4; pull_note .45 1; pull_note .4 1.4 @200', kulisse({ art: 'muschel', r: 'purpur', q: 22 }), steig({ spr: ['note1', 'note2', 'blase'], n: 14, bunt: true }), puls({ n: 3 }));
  K('Deepsea Skeleton', 'tief', 'elem_water .4 1.1; pull_crack .3 1.3', wurf({ spr: ['knochen', 'fisch'], r: 'meer', n: 12 }), krone({ hoch: 14 }), steig({ spr: 'blase', r: 'eis', n: 9 }), kulisse({ art: 'anker', r: 'rost', q: 16 }));
  K('Deepsea Stein', 'tief', 'elem_water .35 .8; elem_lightning .4 1', blitz({ n: 4, r: 'technik' }), krone({ hoch: 15 }), wurf({ spr: 'schraube', r: 'stahl', n: 8 }), steig({ spr: 'blase', r: 'eis', n: 8 }));
  K('Deepsea Succubus', 'meer', 'elem_water .5 1; elem_water .3 1.4 @420; heal .3 .8 @160', wellen({ r: 'wasser' }), kreisen({ spr: 'herz', r: 'rosa', n: 5, um: 0.9, hoch: 0.75, ab: 120 }), steig({ spr: 'herz', r: 'rosa', n: 12, hoch: 40, ab: 160 }));
  K('Deepsea Werewolf', 'tief', 'elem_water .4 .9; phoenix_cry .2 .7', kulisse({ art: 'mond', r: 'frost', q: 22, dy: -6 }), hieb({ n: 3, w: 0.75, r: 'eis', ab: 200, takt: 50 }), krone({ hoch: 16 }), steig({ spr: 'blase', n: 7, r: 'eis' }));
  K('Deepsea Witch', 'tief', 'elem_water .35 1.1; spell_cast .45 .9', kreis({ n: 6, r: 'purpur', zeichen: 'pentakel' }), steig({ spr: ['trank', 'blase', 'blaseg'], r: 'rosa', n: 12 }), kopf({ spr: 'besen' }), pfuetze({}));
  K('Deepsea Zombie', 'tief', 'elem_water .4 .7; pull_crack .3 .6', steig({ spr: ['ghosthand', 'blase'], r: 'meer', n: 10, hoch: 18 }), graben({ r: 'tief', n: 18 }), nebel({ n: 8, r: 'tief' }));
  K('Infected Squirrel', 'rost', 'elem_acid .35 1.4; elem_water .3 1.5', wurf({ spr: ['samen', 'apfel'], r: 'laub', n: 8 }), tentakel({ n: 4, hoch: 18, dick: 3, r: 'blut' }), steig({ spr: 'blase', r: 'tief', n: 9 }));

  // ══ Doom Clock (Teocuilatl) ══
  K('Archer of Teocuilatl', 'sand', 'projectile .4 1; doom_tick .5 1', kulisse({ art: 'pyramide', q: 20, auf: true }), sturz({ spr: 'pfeilrunter', r: 'gold', n: 8, steck: true }), kreisen({ spr: 'feder', r: 'wald', n: 5 }));
  K('Ferocious Jaguar Warrior', 'orange', 'phoenix_cry .2 .6; slash .45 1; doom_tick .5 .9', kulisse({ art: 'maul', r: 'orange', q: 20, d: 760 }), spuren({ spr: 'pfote', r: 'gold', n: 10 }), hieb({ n: 4, w: 0.7, r: 'gold', ab: 180, takt: 50 }), flammen({ n: 8, hoch: 11 }));
  K('Guardian of Teocuilatl', 'gold', 'heavy_impact .4 .9 @180; doom_tick .5 .8', kulisse({ art: 'pyramide', q: 22, auf: true, r: 'stein' }), kreisen({ spr: 'schild', r: 'blut', n: 5, um: 0.8 }), landung({ t0: 180, r: 'sand' }));
  K('Swift Eagle Warrior', 'erde', 'phoenix_cry .3 1.2; elem_wind .4 1.3; doom_tick .5 1.1', kulisse({ art: 'fluegel', r: 'erde', q: 22 }), wind({ n: 13, r: 'weiss' }), sink({ spr: 'feder', r: 'orange', n: 13 }), kulisse({ art: 'sonne', r: 'gold', q: 16, dy: -8 }));
  K('Warrior of Teocuilatl', 'gold', 'attack_ram .4 1; doom_tick .5 1', kulisse({ art: 'pyramide', q: 20, auf: true, r: 'gold' }), sturz({ spr: 'speer', r: 'stein', n: 7, steck: true }), aura({ r: 'orange' }), schock({}));

  // ══ Drago ══
  K('Black-Thorn Dragon', 'schwarz', 'phoenix_cry .35 .5; elem_dark .4 .8; heavy_impact .4 .7 @190', kulisse({ art: 'drachen', r: 'schwarz', q: 22 }), ranken({ n: 9, blatt: 'dorn', r: 'schwarz', hoch: 38, dick: 3 }), landung({ t0: 190, r: 'purpur', stark: 3 }));
  K('Blue-Ice Dragon', 'eis', 'phoenix_cry .35 .7; elem_ice .5 1', kulisse({ art: 'drachen', r: 'eis', q: 22 }), zacken({ n: 12, hoch: 30, breit: 4 }), wind({ n: 13, spr: 'flocke' }));
  K('Dragolfin', 'wasser', 'elem_water .5 1.1; phoenix_cry .2 1.3', fontaene({ hoch: 230 }), kulisse({ art: 'regenbogen', q: 25 }), krone({ hoch: 22, ab: 80 }));
  K('Flaming Dragonegg', 'glut', 'elem_fire .4 .9; pull_crack .25 1.4 @200', flammen({ n: 13, hoch: 18, r: 'feuer' }), pfuetze({ r: 'glut' }), wurf({ spr: 'splitter', r: 'feuer', n: 9 }), nebel({ n: 5, r: 'orange' }));
  K('Green Dragoneer', 'wald', 'phoenix_cry .25 .9; elem_acid .4 1.1', kulisse({ art: 'drachen', r: 'wald', q: 16 }), nebel({ n: 12, r: 'gift' }), wirbel({ m: 2, r: 'gift', dick: 3, hoch: 28 }));
  K('Icy Dragonegg', 'eis', 'elem_ice .4 1.1; pull_crack .25 1.5 @200', zacken({ n: 13, hoch: 15 }), pfuetze({ r: 'eis' }), sink({ spr: 'flocke', n: 12 }), dampf({ n: 2, r: 'eis' }));
  K('Red Dragoneer', 'glut', 'phoenix_cry .25 1; elem_fire .45 1', kulisse({ art: 'drachen', r: 'glut', q: 16 }), flammen({ n: 12, hoch: 15, r: 'feuer' }), knall({ r: 'feuer', q: 16, ab: 160 }));
  K('Shimmering Dragonegg', 'gold', 'pull_sparkle .45 1; pull_crack .25 1.6 @200', strahlen({ n: 12, r: 'mond' }), glitzer({ n: 20 }), pfuetze({ r: 'gold' }), sturz({ spr: 'muenze', n: 9, hoch: 40 }));
  K('Sorbereus, the Adapting Dragon', 'tuerkis', 'phoenix_cry .3 1.1; pull_reveal .3 1.4', helix({ b: 'weiss', dick: 3 }), form({ art: 'netz', r: 'tuerkis', d: 850 }), wind({ n: 10, r: 'weiss' }), reifen({ n: 4, r: 'wald' }));
  K('White Dragoneer', 'stein', 'phoenix_cry .25 1.2; elem_wind .4 1', kulisse({ art: 'drachen', r: 'weiss', q: 16 }), wirbel({ m: 3, r: 'weiss', dick: 2, hoch: 34, form: 'trichter' }), schweb({ spr: 'splitter', r: 'salz', n: 10 }));

  // ══ Dream Landers: vertauschte Zwillinge aus dem Traum ══
  K('Clausss, the No-Nonsense Cultist', 'wald', 'pull_circle .3 1; doom_tick .5 .7', kreis({ n: 4, zeichen: 'rune2', r: 'wald' }), wind({ n: 9, spr: 'zzz', r: 'purpur' }), kreisen({ spr: 'buch', r: 'stein', n: 4, um: 0.6 }));
  K('Dragsparov, the King of Dragons', 'gold', 'pull_circle .3 .8; phoenix_cry .3 .6; heavy_impact .35 .8 @180', schach({ r: 'purpur', n: 4 }), kulisse({ art: 'drachen', r: 'blut', q: 20 }), kopf({ spr: 'krone', r: 'gold', faellt: true }), landung({ t0: 180, r: 'purpur' }));
  K('Goff, the Burnbringer', 'feuer', 'pull_circle .3 1.2; elem_fire .5 1.2', flammen({ n: 14, hoch: 18 }), steig({ spr: 'flocke', r: 'feuer', n: 12 }), nebel({ n: 7, r: 'purpur' }));
  K('Smug Mastermind Antonia', 'blut', 'pull_circle .3 1.1; sunglasses_drop .35 .9', faden({ n: 4 }), kulisse({ art: 'spalt', r: 'gold', q: 19 }), kreisen({ spr: 'karte', r: 'blut', n: 6, um: 0.9 }), kopf({ spr: 'krone', r: 'gold' }));
  K('Smugbeth, the Rebel of no Rules', 'purpur', 'pull_circle .3 1.3; slash .4 1.1 @120', hieb({ n: 5, r: 'lila', takt: 60 }), ketten({ n: 2, r: 'purpur' }), steig({ spr: 'ghosthand', r: 'lila', n: 7 }));
  K('Stellin, the Calm Dictator', 'gold', 'pull_circle .3 .9; elem_holy .35 .8', kulisse({ art: 'stern', r: 'gold', q: 23 }), sturz({ spr: 'fahne', r: 'blut', n: 6, steck: true }), wind({ n: 5, r: 'purpur' }));
  K('Unsettling Opportunist Vullary', 'schatten', 'pull_circle .3 .7; booster_card_whoosh .4 .7', kulisse({ art: 'fluegel', r: 'schwarz', q: 21 }), sink({ spr: ['feder', 'knochen'], r: 'schwarz', n: 13 }), augen({ n: 4, r: 'blut', dunkel: false }));
  K('Wolflesia, the Canine Flower', 'rose', 'pull_circle .3 1; elem_biomancy .4 .9', kulisse({ art: 'blume', r: 'rose', q: 25 }), nebel({ n: 9, r: 'gift' }), kulisse({ art: 'maul', r: 'rose', q: 12, ab: 120, d: 640 }), steig({ spr: 'sporen', r: 'gift', n: 12 }));

  // ══ Elven ══
  K('Elven Archer', 'laub', 'projectile .45 1.4; elem_biomancy .3 1.4', sturz({ spr: 'pfeilrunter', r: 'laub', n: 9, steck: true }), wind({ n: 12, spr: 'blatt' }), schock({ r: 'wald', q: 24 }));
  K('Elven Druid', 'wald', 'elem_biomancy .5 .9; elem_holy .25 1.4', kreis({ n: 6, zeichen: 'blatt' }), ranken({ n: 6, blatt: 'blatt', knospe: 'bluete', br: 'weiss', r: 'laub' }), kreisen({ spr: 'sporen', r: 'tuerkis', n: 8, hoch: 0.8 }));
  K('Elven Forager', 'laub', 'elem_biomancy .35 1.3; booster_slide .3 1.3', wurf({ spr: ['pilz', 'apfel', 'kraut'], r: 'rost', n: 13 }), ranken({ n: 5, hoch: 12, dick: 1, blatt: 'kraut' }), sink({ spr: 'blatt', n: 6 }));
  K('Elven Leader', 'gift', 'match_found .3 1; elem_biomancy .4 1.2', kopf({ spr: 'krone', r: 'laub', faellt: true }), saeule({ r: 'wald', w: 0.7 }), kulisse({ art: 'blume', r: 'wald', q: 20 }), kreisen({ spr: 'blatt', n: 9, um: 1 }));
  K('Elven Rider', 'nacht', 'footstep .8 1.2; footstep .8 1.3 @90; footstep .8 1.2 @180; elem_wind .4 1.4', wind({ n: 15, r: 'wald', spr: 'blatt', hoch: 24 }), spuren({ spr: 'huf', r: 'tuerkis', n: 11 }), echo({ n: 2, weit: 30 }));

  // ══ Fun-Fun Circus ══
  K('Fun-Fun Circus Clown', 'bunt', 'pull_note .45 1.6; booster_burst .3 1.3', kreisen({ spr: 'ball', n: 7, bunt: true, um: 1.4, hoch: 1 }), konfetti({ n: 40 }), licht({ r: 'gold' }));
  K('Fun-Fun Circus Director', 'blut', 'match_found .4 .9; booster_slide .4 .7', vorhang({ r: 'blut' }), kopf({ spr: 'zylinder', r: 'blut', faellt: true, ab: 300, d: 800 }), licht({ r: 'mond', n: 2 }), kulisse({ art: 'buehne', r: 'gold', dy: 3 }));
  K('Fun-Fun Circus Elephant', 'bunt', 'heavy_impact .5 .8 @200; booster_burst .3 1; phoenix_cry .1 .4', steig({ spr: ['ballon', 'ballon2'], n: 18, bunt: true, hoch: 74 }), landung({ t0: 200, stark: 3, r: 'gold' }), wurf({ spr: 'popcorn', n: 14, ab: 200 }));
  K('Fun-Fun Circus Strongman', 'orange', 'heavy_impact .45 1.1 @160; heavy_impact .45 1.3 @340', sturz({ spr: 'kugel', r: 'schwarz', n: 7, hoch: 80 }), strahlen({ n: 10, r: 'gold' }), risse({ n: 6, dunkel: true, ab: 160 }), konfetti({ n: 14, ab: 300 }));

  // ══ Future Tech ══
  K('Future Tech Drone', 'orange', 'laser .2 1.8; elem_fire .25 1.8', dampf({ n: 2, r: 'feuer' }), scan({ d: 700, mal: 2, r: 'orange' }), kreisen({ spr: 'drohne', r: 'stahl', n: 3, um: 1.6, hoch: 1 }));
  K('Future Tech Mech', 'stahl', 'heavy_impact .45 1 @180; laser .25 1.3; chain_add .4 1', schweb({ spr: ['zahnrad', 'mutter', 'schraube', 'platine'], n: 13, ende: 'rein', staub: false }), scan({ d: 900, mal: 2, r: 'technik' }), blitz({ n: 2, ab: 420, hoch: 40, r: 'technik', dick: [3, 2, 1] }), landung({ t0: 180 }));

  // ══ Gigantisaurs: schwer, laut, jede Art anders ══
  K('Gigantisaur Ankylos', 'erde', 'heavy_impact .55 .7 @180; pull_crack .4 .8', landung({ t0: 180, stark: 3 }), zacken({ n: 12, hoch: 18, breit: 4, r: 'rost' }), kreisen({ spr: 'keule', n: 3, um: 1, hoch: 0.2 }));
  K('Gigantisaur Brachion', 'stein', 'heavy_impact .6 .5 @220; phoenix_cry .2 .4', landung({ t0: 220, stark: 4, r: 'sand' }), sturz({ spr: 'blatt', r: 'laub', n: 16, staub: false, hoch: 60 }), risse({ n: 10, dunkel: true, ab: 220 }), puls({ n: 3, ab: 220, r: 'sand', fl: 0.4 }));
  K('Gigantisaur Chimera', 'orange', 'heavy_impact .5 .7 @200; elem_dark .3 .7', helix({ b: 'moos', dick: 4 }), landung({ t0: 200, stark: 3, r: 'erde' }), wurf({ spr: ['knochen', 'dorn', 'schaedel'], r: 'knochen', n: 14, ab: 180 }), kulisse({ art: 'spalt', r: 'glut', q: 28 }));
  K('Gigantisaur King Trex', 'gold', 'phoenix_cry .4 .45; heavy_impact .6 .6 @190', kulisse({ art: 'maul', r: 'gold', q: 34, d: 820 }), landung({ t0: 190, stark: 4, r: 'erde' }), kopf({ spr: 'krone', r: 'glut', faellt: true }), puls({ n: 4, ab: 200, r: 'orange' }));
  K('Gigantisaur Pteranos', 'rost', 'phoenix_cry .35 .8; elem_wind .5 .8', kulisse({ art: 'flughaut', r: 'rost', q: 30 }), wirbel({ m: 3, r: 'sand', dick: 2, form: 'trichter', hoch: 46 }), wind({ n: 12, r: 'weiss', v: -1 }));
  K('Gigantisaur Raptoren', 'moos', 'phoenix_cry .25 1.3; footstep .7 1.1; footstep .7 1.2 @70; slash .4 1.2 @170', spuren({ spr: 'pfote', r: 'erde', n: 15 }), hieb({ n: 6, w: 0.8, takt: 45, ab: 150, r: 'weiss' }), wind({ n: 13, spr: 'blatt', r: 'laub', hoch: 20 }));
  K('Gigantisaur Spinor', 'orange', 'elem_water .45 .7; heavy_impact .45 .7 @190', kulisse({ art: 'muschel', r: 'orange', q: 32, dy: -4 }), krone({ hoch: 22, r: 'wasser', ab: 160 }), landung({ t0: 190, stark: 3, r: 'sand' }), wurf({ spr: 'fisch', r: 'wasser', n: 7, ab: 190 }));
  K('Gigantisaur Stegon', 'laub', 'heavy_impact .5 .65 @200; elem_biomancy .3 .6', zacken({ n: 9, hoch: 34, breit: 6, schraeg: 0.2, r: 'rost' }), landung({ t0: 200, stark: 3, r: 'erde' }), ranken({ n: 6, hoch: 18, blatt: 'ahorn', br: 'herbst' }));
  K('Gigantisaur Triceras', 'erde', 'attack_ram .55 .6; heavy_impact .5 .7 @170', kulisse({ art: 'schild', r: 'knochen', q: 28 }), hieb({ n: 3, w: -0.8, r: 'knochen', ab: 160, takt: 40 }), landung({ t0: 170, stark: 3 }), sturz({ spr: 'fels', r: 'stein', n: 9, ab: 160 }));

  // ══ Greatmaw ══
  K('Greatmaw Remora', 'nacht', 'elem_water .5 1; damage .3 .8 @200', kulisse({ art: 'maul', r: 'nacht', q: 22, d: 760 }), kreisen({ spr: 'fisch', r: 'stahl', n: 6, um: 1.6, hoch: 0.3 }), krone({ hoch: 18, r: 'wasser' }));
  K('Greatmaw Shark', 'stahl', 'elem_water .5 .8; damage .35 .7 @240', wind({ n: 12, r: 'wasser', hoch: 10 }), kulisse({ art: 'maul', r: 'blut', q: 28, d: 800 }), pfuetze({ q: 44, r: 'blut' }), krone({ hoch: 26, r: 'wasser' }));
  K('Greatmaw Siren', 'wasser', 'elem_water .45 1.1; pull_note .45 .9; pull_note .4 1.2 @220', kulisse({ art: 'muschel', r: 'rosa', q: 25 }), puls({ n: 4, r: 'rosa' }), krone({ hoch: 22 }), steig({ spr: ['note2', 'blase'], n: 12, r: 'gold' }));
  K('Infected Greatmaw', 'tief', 'elem_acid .45 .7; elem_water .45 .7', tentakel({ n: 9, hoch: 44, dick: 5, r: 'meer' }), kulisse({ art: 'maul', r: 'tief', q: 24, d: 780 }), pfuetze({ q: 44, r: 'schatten' }), steig({ spr: 'blaseg', r: 'blut', n: 8 }));

  // ══ Guardian Beasts: Tierkreis — Siegel mit je eigenem Zeichen, eigene Waffe ══
  K('Guardian Beast Gou', 'nacht', 'elem_holy .3 .9; attack_ram .35 1.2 @160', kreis({ n: 12, r: 'nacht', zeichen: 'pfote' }), kulisse({ art: 'schild', r: 'nacht', q: 19 }), schock({ ab: 160 }));
  K('Guardian Beast Hou', 'blut', 'elem_holy .3 1.2; attack_ram .35 1.5 @140', kreis({ n: 12, r: 'gold', zeichen: 'apfel' }), wirbel({ m: 1, dick: 3, um: 3.4, lang: 0.9, hoch: 20, r: 'blut' }), kreisen({ spr: 'wolke', r: 'gold', n: 4, hoch: 0.05 }));
  K('Guardian Beast Hu', 'orange', 'elem_holy .3 .7; slash .45 .9 @170', kreis({ n: 12, r: 'orange', zeichen: 'krone' }), hieb({ n: 4, w: 0.85, r: 'gold', ab: 170, takt: 45 }), aura({ r: 'blut' }));
  K('Guardian Beast Ji', 'gold', 'elem_holy .3 1.4; phoenix_cry .25 1.5 @120', kreis({ n: 12, r: 'orange', zeichen: 'feder' }), kulisse({ art: 'sonne', r: 'orange', q: 19, dy: -8 }), sink({ spr: 'feder', r: 'gold', n: 9 }));
  K('Guardian Beast Long', 'feuer', 'elem_holy .3 .6; phoenix_cry .3 .6; elem_fire .5 .9', kreis({ n: 12, r: 'glut', zeichen: 'flamme' }), fontaene({ r: 'feuer', hoch: 200 }), wirbel({ m: 1, dick: 5, lang: 2.6, flackern: true, hoch: 58, r: 'feuer' }));
  K('Guardian Beast Ma', 'schatten', 'elem_holy .3 .8; footstep .8 .9; footstep .8 .9 @120', kreis({ n: 12, r: 'lila', zeichen: 'huf' }), wind({ n: 15, r: 'weiss', hoch: 32 }), schock({ ab: 160, r: 'weiss', q: 30 }));
  K('Guardian Beast Niu', 'rost', 'elem_holy .3 .5; heavy_impact .45 .8 @170', kreis({ n: 12, r: 'gold', zeichen: 'axt' }), landung({ t0: 170, stark: 2 }), saeule({ r: 'purpur', w: 0.9, d: 400 }), risse({ n: 6, r: 'gold', ab: 170 }));
  K('Guardian Beast She', 'purpur', 'elem_holy .3 1; poison .35 1.1', kreis({ n: 12, r: 'purpur', zeichen: 'schlange' }), wirbel({ m: 1, dick: 4, lang: 2.8, um: 1.5, hoch: 40, r: 'stahl' }), nebel({ n: 7, r: 'gift' }));
  K('Guardian Beast Shu', 'stein', 'elem_holy .3 1.6; footstep .4 1.8; footstep .4 1.8 @80', kreis({ n: 12, r: 'stein', zeichen: 'ratte' }), graben({ n: 10 }), glitzer({ n: 8, r: 'gold' }));
  K('Guardian Beast Tu', 'rose', 'elem_holy .3 1.5; booster_umpf .5 1.6', kreis({ n: 12, r: 'rose', zeichen: 'mondsichel' }), kulisse({ art: 'mond', q: 18, dy: -10 }), wurf({ spr: 'ohr', r: 'weiss', n: 7 }));
  K('Guardian Beast Yang', 'purpur', 'elem_holy .3 1.1; projectile .4 .9 @120; projectile .4 1 @220', kreis({ n: 12, r: 'purpur', zeichen: 'pfeil' }), sturz({ spr: 'pfeilrunter', r: 'lila', n: 11, steck: true }), sink({ spr: 'wolke', r: 'weiss', n: 5 }));
  K('Guardian Beast Zhu', 'erde', 'elem_holy .3 .6; heavy_impact .35 1 @150', kreis({ n: 12, r: 'sand', zeichen: 'zzz' }), graben({ n: 24 }), steig({ spr: 'zzz', r: 'weiss', n: 7 }));

  // ══ Harpyformers: jede Musikrichtung ihre Bühne ══
  K('Ballad Harpyformer', 'gold', 'pull_note .45 1; elem_holy .3 1.2', licht({ n: 1, r: 'mond' }), steig({ spr: ['note1', 'herz'], n: 12, r: 'gold' }), faden({ n: 6, d: 900 }), glitzer({ n: 12 }));
  K('Classical Harpyformer', 'honig', 'pull_note .45 .8; pull_note .4 1 @140; pull_note .4 1.2 @280', vorhang({ r: 'purpur' }), kreisen({ spr: ['note1', 'note2'], n: 8, um: 0.8, hoch: 0.6, r: 'gold' }), sink({ spr: 'blattpapier', n: 9 }));
  K('Country Harpyformer', 'sand', 'pull_note .45 1.2; footstep .6 1; footstep .6 1 @160', wind({ n: 13, r: 'sand' }), sturz({ spr: 'keule', r: 'gold', n: 1, staub: true, hoch: 30 }), steig({ spr: 'note1', n: 9, r: 'orange' }), kopf({ spr: 'hut', r: 'erde', faellt: true }));
  K('Grunge Harpyformer', 'rost', 'pull_note .5 .5; damage .25 .6 @160', puls({ n: 5, r: 'rost', takt: 90 }), rauch({ n: 14, r: 'stein', auf: 30 }), wurf({ spr: ['note1', 'splitter'], n: 13, r: 'rost' }));
  K('Harpyformer Choir', 'purpur', 'elem_holy .45 1.1; pull_note .35 1.2; pull_note .35 1.5 @60', strahlen({ r: 'mond', n: 12 }), steig({ spr: ['note1', 'note2'], n: 17, r: 'purpur' }), kreisen({ spr: 'halo', r: 'gold', n: 3, um: 0.5, hoch: 1 }), sink({ spr: 'feder', r: 'weiss', n: 8 }));
  K('Metal Harpyformer', 'glut', 'pull_note .5 .4; elem_fire .5 1.1; elem_lightning .35 .8 @200', flammen({ n: 14, hoch: 26, r: 'feuer' }), blitz({ n: 4, r: 'blut', ab: 120 }), puls({ n: 4, r: 'glut' }), wurf({ spr: ['schaedel', 'note2'], r: 'stahl', n: 9 }));
  K('Rap Harpyformer', 'blut', 'pull_note .45 .7; booster_umpf .6 .7; booster_umpf .6 .7 @180; booster_umpf .6 .7 @360', puls({ n: 4, takt: 180, r: 'gold', fl: 0.4 }), wurf({ spr: 'muenze', n: 12 }), kulisse({ art: 'stern', r: 'blut', q: 19 }));
  K('Shanty Harpyformer', 'wasser', 'pull_note .45 .9; elem_water .4 1', krone({ hoch: 18 }), kulisse({ art: 'anker', r: 'gold', q: 21 }), steig({ spr: ['note1', 'note2', 'blase'], n: 12, bunt: true }));
  K('Ska Harpyformer', 'orange', 'pull_note .45 1.4; pull_note .4 1.6 @120; phoenix_cry .1 1.4', schach({ r: 'weiss', b: 5 }), steig({ spr: ['trompete', 'note1'], n: 12, bunt: true }), puls({ n: 3, r: 'gold' }));
  K('Techno Harpyformer', 'technik', 'laser .2 1.4; booster_umpf .6 .8; booster_umpf .6 .8 @130; booster_umpf .6 .8 @260; booster_umpf .6 .8 @390', reifen({ n: 6, takt: 130, r: 'technik' }), licht({ n: 4, r: 'rosa' }), kulisse({ art: 'ziffern', q: 26 }), steig({ spr: 'note2', n: 9, bunt: true }));

  // ══ Loyals: Hunde — Pfoten, und was den einen vom anderen unterscheidet ══
  K('Loyal Beagle', 'erde', 'booster_umpf .4 1.4; gold_gain .35 1.2', spuren({ spr: 'pfote', r: 'gold' }), wurf({ spr: 'muenze', n: 12 }), schock({ q: 22, r: 'gold' }));
  K('Loyal Bone Dog', 'knochen', 'booster_umpf .4 1; pull_crack .3 1.2', spuren({ spr: 'pfote', r: 'knochen' }), graben({ n: 16 }), wurf({ spr: ['knochen', 'knochen', 'schaedel'], n: 12 }));
  K('Loyal Hountriever', 'orange', 'booster_umpf .4 1.2; shuffle .3 1.3', spuren({ spr: 'pfote', r: 'orange' }), wind({ n: 9, spr: ['karte', 'ball'], r: 'gold', hoch: 22 }), kopf({ spr: 'karte', r: 'gold' }));
  K('Loyal Labradoodle', 'schwarz', 'booster_umpf .4 1.1; buff .25 1.2', spuren({ spr: 'pfote', r: 'schwarz' }), kulisse({ art: 'schild', r: 'gold', q: 18 }), sink({ spr: 'wolke', r: 'schwarz', n: 6 }));
  K('Loyal Pinpom', 'rosa', 'booster_umpf .4 1.8; match_found .25 1.6', spuren({ spr: 'pfote', r: 'rosa' }), wurf({ spr: ['herz', 'konfetti'], bunt: true, n: 16 }), kopf({ spr: 'krone', r: 'rosa', faellt: true }));
  K('Loyal Rottweiler', 'blut', 'attack_ram .4 1.1; heavy_impact .3 1.1 @150', spuren({ spr: 'pfote', r: 'blut' }), ketten({ n: 2, r: 'stahl' }), landung({ t0: 150, r: 'erde' }));
  K('Loyal Shepherd', 'laub', 'booster_umpf .4 1.1; ping .25 1.2', spuren({ spr: 'pfote', r: 'laub' }), kreisen({ spr: 'wolke', r: 'weiss', n: 6, um: 1, hoch: 0.02 }), ranken({ n: 5, hoch: 9, dick: 1, blatt: 'kraut' }));
  K('Loyal Terrier', 'rost', 'booster_umpf .4 1.5; damage .25 1.4 @130', spuren({ spr: 'pfote', r: 'rost' }), hieb({ n: 2, r: 'weiss', w: 0.6, takt: 60, ab: 120 }), graben({ n: 20, r: 'sand' }));

  // ══ Lunatic ══
  K('Lunatic Golem', 'gold', 'elem_holy .4 .7; heavy_impact .4 .8 @180', kulisse({ art: 'finsternis', q: 25, r: 'gold', d: 1200 }), schweb({ spr: ['fels', 'erz'], n: 11, ende: 'rein', r: 'gold' }), landung({ t0: 180, r: 'gold' }));
  K('Lunatic Hawk', 'mond', 'elem_holy .4 1.2; phoenix_cry .3 1.2', kulisse({ art: 'finsternis', q: 27, r: 'mond', d: 1200 }), sink({ spr: 'feder', r: 'gold', n: 16 }), wind({ n: 11, r: 'mond' }), glitzer({ n: 12 }));

  // ══ Mischief Militia: Schnee-Unfug ══
  K('Mischief Militia - Banner Bearer', 'frost', 'elem_ice .4 1.4; attack_ram .25 1.4', sturz({ spr: 'fahne', r: 'eis', n: 7, steck: true }), wurf({ spr: 'schnee', n: 20 }), schock({}));
  K('Mischief Militia - Bear Rider', 'stahl', 'elem_ice .4 1; heavy_impact .45 1 @180', landung({ t0: 180, stark: 3, r: 'frost' }), zacken({ n: 9, hoch: 18, r: 'eis' }), dampf({ n: 2 }), spuren({ spr: 'pfote', r: 'frost', n: 8 }));
  K('Mischief Militia - Chilly Dog', 'eis', 'elem_ice .4 1.6; booster_umpf .4 1.5', spuren({ spr: 'pfote', r: 'eis', n: 11 }), sink({ spr: 'flocke', n: 12 }), wind({ n: 8, r: 'orange', hoch: 14 }));
  K('Mischief Militia - Chilly Wizard', 'eis', 'elem_ice .4 1.2; spell_cast .45 1.2', kreis({ n: 6, zeichen: 'flocke' }), kreisen({ spr: 'stern', r: 'gold', n: 5, hoch: 0.9 }), sink({ spr: 'flocke', n: 9 }));
  K('Mischief Militia - Colored Snow', 'honig', 'elem_ice .4 1.3; booster_umpf .5 1.2 @120', wurf({ spr: 'schnee', bunt: true, n: 28, hoch: 220 }), pfuetze({ r: 'honig' }), sink({ spr: 'flocke', r: 'bunt', n: 9 }));
  K('Mischief Militia - Heli Troopers', 'frost', 'elem_ice .35 1.5; elem_wind .45 1.6', wirbel({ m: 4, r: 'frost', dick: 1, um: 4, hoch: 12, form: 'kegel' }), steig({ spr: 'propeller', r: 'stahl', n: 7 }), wind({ n: 11, spr: 'schnee', r: 'weiss' }));
  K('Mischief Militia - SnowItAll', 'frost', 'elem_ice .4 1.4; shuffle .3 1.4', kulisse({ art: 'buch', q: 17, r: 'frost', dy: -8 }), sink({ spr: ['flocke', 'blattpapier'], n: 13 }), kopf({ spr: 'ausruf', r: 'gold' }));
  K('Mischief Militia - Thaw Blader', 'orange', 'elem_ice .35 1.1; elem_fire .4 1.4 @140; slash .4 1.1 @200', huelle({ art: 'block', r: 'eis', platzt: 260 }), hieb({ n: 3, r: 'feuer', ab: 220 }), flammen({ n: 9, hoch: 12, r: 'feuer', ab: 200, d: 800 }), dampf({ n: 2, r: 'weiss' }));

  // ══ Monkees ══
  K('Cheeky Monkee', 'gold', 'booster_umpf .5 1.5; gold_gain .4 1.4', kreisen({ spr: 'mondsichel', r: 'gold', n: 6, um: 1.6 }), wurf({ spr: 'muenze', n: 8 }), kopf({ spr: 'ausruf', r: 'orange' }));
  K('Criminal Monkee', 'schwarz', 'booster_umpf .5 1.3; gold_gain .4 1.1', rauch({ n: 13, r: 'schwarz', auf: 24 }), wurf({ spr: ['geldsack', 'muenze', 'schluessel'], n: 11 }), licht({ n: 2, r: 'blut' }));
  K('Nimble Monkee', 'honig', 'booster_umpf .5 1.7; booster_card_whoosh .4 1.6 @120', echo({ n: 3, weit: 26 }), ranken({ n: 3, r: 'laub', hoch: 44, dick: 2 }), wurf({ spr: 'mondsichel', n: 7 }));
  K('Resilient Monkee', 'rost', 'booster_umpf .5 1.2; buff .3 1.3', aura({ r: 'gold', n: 20 }), landung({ t0: 140, r: 'sand' }), wurf({ spr: 'mondsichel', r: 'gold', n: 9 }));

  K('Motharch Squire', 'rost', 'elem_wind .35 1.1; pull_sparkle .3 .8', kulisse({ art: 'mond', r: 'mond', q: 22, dy: -8 }), kreisen({ spr: 'motte', n: 7, um: 1.2, hoch: 0.7 }), steig({ spr: 'funke', r: 'orange', n: 13 }));

  // ══ PACMAN: Wüste ══
  K('Afflicted Pests', 'schwarz', 'poison .4 .9; elem_dark .3 1.3', wind({ n: 20, spr: ['kaefer', 'heuschrecke'], r: 'blut', hoch: 40 }), wirbel({ m: 5, dick: 2, r: 'schwarz', hoch: 36, um: 1.8 }), wind({ n: 8, r: 'sand', v: -1 }));
  K('Afflicted Vermin', 'gold', 'poison .4 1.3; pull_crack .3 1.2 @280', huelle({ art: 'fass', r: 'gold', platzt: 280 }), wurf({ spr: 'ratte', r: 'stein', n: 12, ab: 260 }), nebel({ n: 7, r: 'purpur' }));
  K('Cactus Creature', 'laub', 'elem_biomancy .4 1.2; projectile .35 1.6 @160', sturz({ spr: 'kaktus', r: 'wald', n: 6, steck: true, hoch: 10 }), funken({ r: 'knochen', n: 44, v: [80, 200], auf: 10, g: 60, z: [1, 1], ab: 160 }), wind({ n: 8, r: 'sand' }), wurf({ spr: 'bluete', r: 'rosa', n: 6 }));
  K('Mummy Maker Machine', 'stahl', 'chain_add .5 .7; laser .2 .8; heavy_impact .3 .9 @200', kreisen({ spr: 'zahnrad', n: 6, um: 0.8, hoch: 0.6 }), wirbel({ m: 2, dick: 2, r: 'knochen', hoch: 40, um: 1.6 }), dampf({ n: 4, r: 'sand' }));
  K('Noble Mummy Guards', 'gold', 'pull_crack .35 .8; attack_ram .35 .9 @300', huelle({ art: 'sarg', r: 'wasser', platzt: 340 }), sturz({ spr: 'ankh', r: 'gold', n: 6, steck: true }), wind({ n: 9, r: 'sand' }));
  K('Pure Advantage Camel', 'sand', 'footstep .7 .8; footstep .7 .8 @180; elem_wind .35 1', wind({ n: 18, r: 'sand' }), kulisse({ art: 'sonne', r: 'orange', q: 23, dy: -6 }), wurf({ spr: ['karte', 'geldsack'], r: 'gold', n: 9 }), spuren({ spr: 'huf', r: 'sand', n: 8 }));

  K('Paraseed', 'rose', 'elem_biomancy .4 1.4; poison .3 1.4', huelle({ art: 'knospe', r: 'wald', platzt: 280, risse: false }), steig({ spr: 'samen', n: 13 }), ranken({ n: 4, hoch: 14, r: 'blut', blatt: 'dorn' }));
  K('Pet Snake', 'laub', 'poison .35 1.5; booster_slide .35 1.5', kreisen({ spr: 'schlange', n: 4, um: 1.2, hoch: 0.1, r: 'laub' }), steig({ spr: 'herz', r: 'gift', n: 8 }), pfuetze({ r: 'gift', q: 20 }));

  // ══ Pollution ══
  K('Pollution Piranha', 'moos', 'elem_acid .45 1; elem_water .3 .9', krone({ hoch: 20, r: 'gift' }), wurf({ spr: ['piranha', 'knochen'], r: 'meer', n: 10 }), pfuetze({ r: 'moos' }), steig({ spr: 'schaedel', r: 'gift', n: 5 }));
  K('Pollution Spewer', 'rost', 'elem_acid .45 .7; elem_water .35 .7', fontaene({ r: 'gift', hoch: 230 }), dampf({ n: 4, r: 'moos' }), wurf({ spr: ['fass', 'schraube'], n: 7, r: 'rost' }));
  K('Royal Corgi', 'gold', 'match_found .35 1.4; booster_umpf .4 1.6', kopf({ spr: 'krone', r: 'gold', faellt: true }), spuren({ spr: 'pfote', r: 'gold', n: 8 }), sink({ spr: 'rosenblatt', r: 'purpur', n: 10 }), kreisen({ spr: 'karte', r: 'gold', n: 3 }));

  // ══ Priests ══
  K('Priest of Luna', 'blut', 'elem_holy .45 .8; pull_sparkle .3 .9', kulisse({ art: 'sichel', r: 'mond', q: 23, dy: -6 }), saeule({ r: 'mond', w: 0.6, d: 640 }), kreisen({ spr: 'mondsichel', r: 'mond', n: 5, um: 0.7 }), sink({ spr: 'rosenblatt', r: 'blut', n: 8 }));
  K('Priest of Tempeste', 'nacht', 'elem_holy .35 1; weather_rain .3 1.1; elem_lightning .3 1.1 @260', niederschlag({ n: 48 }), kulisse({ art: 'sichel', r: 'wasser', q: 20, dy: -8 }), blitz({ n: 2, ab: 260, r: 'gold' }), pfuetze({ r: 'wasser' }));

  // ══ Race Boats ══
  K('Eager Oarsman', 'wasser', 'elem_water .45 1.4; elem_water .45 1.5 @180', sturz({ spr: 'ruder', r: 'holz', n: 6, hoch: 40 }), krone({ hoch: 16 }), wind({ n: 13, hoch: 9 }));
  K('Race Boat Captain', 'weiss', 'elem_water .45 1.2; ping .3 .6; phoenix_cry .08 .5', kulisse({ art: 'anker', r: 'wasser', q: 20 }), wind({ n: 12, r: 'wasser', hoch: 12 }), sturz({ spr: 'fahne', r: 'schwarz', n: 4, steck: true }), kopf({ spr: 'ausruf', r: 'gold' }));

  // ══ Rebelliokai: Geister mit Fuchsfeuer ══
  K('Rebelliokai Backup Bakus', 'purpur', 'elem_dark .35 1.5; pull_note .3 .6', steig({ spr: 'zzz', r: 'moos', n: 9 }), nebel({ n: 11, r: 'purpur' }), kreisen({ spr: 'seele', r: 'tuerkis', n: 4, um: -1 }));
  K('Rebelliokai Camouflaged Kappa', 'tuerkis', 'elem_water .4 1.4; booster_slide .3 1.2', form({ art: 'netz', r: 'wald', d: 900 }), krone({ hoch: 13, r: 'tuerkis' }), kreisen({ spr: 'kraut', r: 'laub', n: 7, hoch: 0.1 }));
  K('Rebelliokai Courtly Kirin', 'tuerkis', 'elem_holy .4 1.3; elem_lightning .25 1.4', kulisse({ art: 'blume', r: 'tuerkis', q: 22 }), blitz({ n: 2, r: 'tuerkis', hoch: 70 }), sink({ spr: 'bluete', r: 'weiss', n: 11 }), spuren({ spr: 'huf', r: 'gold', n: 8 }));
  K('Rebelliokai Kind Kitsune', 'glut', 'elem_fire .4 1.4; heal .25 1.2', kreisen({ spr: 'flamme', r: 'feuer', n: 9, um: 0.9, hoch: 0.6 }), steig({ spr: 'herz', r: 'rose', n: 7 }), echo({ n: 2 }), kopf({ spr: 'maske', r: 'weiss' }));
  K('Rebelliokai Oblivious Oni', 'nacht', 'heavy_impact .45 .9 @170; pull_note .25 .5', landung({ t0: 170, stark: 3 }), kreisen({ spr: 'fragezeichen', r: 'weiss', n: 5, hoch: 1.1, um: 0.6 }), sturz({ spr: 'keule', r: 'rost', n: 6 }));
  K('Rebelliokai Terror Tengu', 'schwarz', 'phoenix_cry .3 .7; elem_wind .5 1.1', wirbel({ m: 3, r: 'schwarz', dick: 2, hoch: 42, form: 'trichter' }), sink({ spr: 'feder', r: 'schwarz', n: 14 }), kopf({ spr: 'maske', r: 'blut' }), steig({ spr: 'flamme', r: 'lila', n: 6 }));
  K('Rebelliokai Timid Tanuki', 'erde', 'booster_umpf .4 1.1; booster_slide .3 1', rauch({ n: 20, r: 'weiss', auf: 28 }), sink({ spr: ['blatt', 'ahorn'], r: 'herbst', n: 12 }), form({ r: 'erde', art: 'ab', d: 620 }));

  // ══ Salt ══
  K('Salt Grappler', 'salz', 'pull_shatter .3 .8; pull_crack .4 .8', zacken({ n: 11, hoch: 30, r: 'salz' }), steig({ spr: 'ghosthand', r: 'salz', n: 6, hoch: 26 }), graben({ r: 'salz', n: 18 }));
  K('Salt Ray', 'salz', 'elem_wind .4 .9; pull_shatter .25 1.3', wirbel({ m: 3, r: 'salz', dick: 2, hoch: 30, um: 1.6 }), schweb({ spr: 'salz', n: 13, ende: 'fall' }), pfuetze({ r: 'salz' }));
  K('Salt Shark', 'salz', 'elem_wind .4 1.1; attack_ram .4 .9', wind({ n: 18, r: 'salz', hoch: 10 }), graben({ r: 'salz', n: 30 }), wurf({ spr: ['salz', 'splitter'], n: 14 }), kulisse({ art: 'maul', r: 'salz', q: 18, d: 640 }));
  K('Salt Worm', 'salz', 'heavy_impact .5 .6 @120; pull_crack .4 .6', graben({ r: 'salz', n: 44 }), augen({ n: 6, r: 'blut', dunkel: false }), sturz({ spr: 'salz', n: 16, streu: 420, hoch: 100 }), risse({ n: 9, r: 'stein', dunkel: true }));

  // ══ Skeletons ══
  K('Burning Skeleton', 'feuer', 'pull_crack .3 1.2; elem_fire .45 1.2', flammen({ n: 13, hoch: 19 }), wurf({ spr: 'knochen', r: 'asche', n: 9 }), steig({ spr: 'flamme', n: 8, r: 'glut' }));
  K('Cosmic Skeleton', 'kosmos', 'pull_crack .3 1.4; pull_circle .3 1.5', kulisse({ art: 'planet', r: 'lila', q: 20, dy: -8 }), glitzer({ n: 20, r: 'gold' }), kreisen({ spr: 'knochen', r: 'purpur', n: 5, um: 1 }));
  K('Hammer Skeleton', 'stahl', 'heavy_impact .5 1.1 @220; pull_crack .35 1', sturz({ spr: 'hammer', n: 5, streu: 60 }), risse({ n: 7, dunkel: true, ab: 220 }), wurf({ spr: 'knochen', r: 'knochen', n: 10, ab: 220 }));
  K('Skeleton Archer', 'knochen', 'projectile .45 1.2; pull_crack .3 1.3', sturz({ spr: 'pfeilrunter', r: 'knochen', n: 9, steck: true }), graben({ n: 14 }), kopf({ spr: 'zielkreuz', r: 'blut' }));
  K('Skeleton Bard', 'wasser', 'pull_note .45 1.1; pull_note .4 1.4 @160; pull_crack .25 1.6', steig({ spr: ['note1', 'note2'], n: 13, r: 'wasser' }), kreisen({ spr: 'knochen', r: 'knochen', n: 6, um: 1.3, hoch: 0.2 }), licht({ n: 1, r: 'eis' }));
  K('Skeleton Death Knight', 'schwarz', 'elem_dark .45 .7; slash .4 .7 @180', sturz({ spr: 'schwertrunter', r: 'schwarz', n: 9, steck: true }), nebel({ n: 14, r: 'schwarz' }), aura({ r: 'nacht', n: 14 }), kulisse({ art: 'schaedel', r: 'stein', q: 18, dy: -8 }));
  K('Skeleton Demon', 'blut', 'elem_dark .4 1; elem_fire .3 .7', kreis({ n: 5, r: 'blut', zeichen: 'schaedel' }), kulisse({ art: 'schwinge', r: 'hoelle' }), risse({ n: 7, r: 'glut' }));
  K('Skeleton Healer', 'wald', 'heal .4 1; pull_crack .25 1.4', steig({ spr: 'kreuz', r: 'wald', n: 13 }), kreisen({ spr: 'trank', r: 'gift', n: 4, um: 0.9 }), saeule({ r: 'wald', w: 0.5, d: 420 }), wurf({ spr: 'knochen', r: 'knochen', n: 5 }));
  K('Skeleton King Skullmael', 'gold', 'ddg_manifest .35 .9; pull_crack .35 .8; match_found .3 .8', kulisse({ art: 'schaedel', r: 'gold', q: 25, dy: -4 }), kopf({ spr: 'krone', r: 'gold', faellt: true }), steig({ spr: ['ghosthand', 'knochen'], r: 'knochen', n: 11 }), sturz({ spr: 'schwertrunter', r: 'gold', n: 6, steck: true }));
  K('Skeleton Mage', 'purpur', 'spell_cast .45 1; pull_crack .25 1.2', kreis({ n: 6, r: 'purpur' }), kreisen({ spr: ['karte', 'schaedel'], r: 'purpur', n: 6, um: 1.1, hoch: 0.6 }), ladung({ r: 'lila', n: 26 }));
  K('Skeleton Necromancer', 'schatten', 'revive .4 .7; elem_dark .4 .9', graben({ n: 18, r: 'schwarz' }), kulisse({ art: 'grab', r: 'purpur', auf: true, q: 19 }), steig({ spr: ['seele', 'ghosthand'], r: 'lila', n: 10 }), kreis({ n: 7, r: 'schatten' }));
  K('Skeleton Priest', 'gold', 'elem_holy .4 .9; pull_crack .25 1.1', kulisse({ art: 'sonne', r: 'mond', q: 18, dy: -10 }), sturz({ spr: 'grabkreuz', r: 'gold', n: 7, steck: true, hoch: 50 }), sink({ spr: 'blattpapier', n: 6, r: 'gold' }), nebel({ n: 5, r: 'gold' }));
  K('Skeleton Reaper', 'schwarz', 'slash .5 .6 @140; elem_dark .4 .8', dunkel({ r: 'schwarz' }), hieb({ n: 1, w: -0.45, lang: 40, ab: 160, r: 'stahl' }), kreisen({ spr: 'sense', r: 'stahl', n: 3, um: 1.4 }), sink({ spr: 'feder', r: 'schwarz', n: 6 }));
  K('Skeleton Skull Bat', 'schwarz', 'booster_card_whoosh .45 1.3; elem_dark .3 1.6', kreisen({ spr: ['fledermaus', 'schaedel'], n: 6, um: 1.9, hoch: 0.8 }), kulisse({ art: 'sichel', r: 'gold', q: 16, dy: -8 }), wurf({ spr: 'karte', r: 'schwarz', n: 6 }));
  K('Skeleton Wizard', 'wasser', 'spell_cast .5 1.2; pull_sparkle .3 1.3', kreis({ n: 7, zeichen: 'stern', r: 'wasser' }), glitzer({ n: 15, r: 'gold' }), wurf({ spr: 'knochen', r: 'knochen', n: 6 }), puls({ n: 2, r: 'technik' }));
  K('Treasure Skeleton', 'gold', 'gold_gain .55 1; gold_gain .4 1.2 @200', sturz({ spr: ['muenze', 'diamant', 'krone'], n: 18, streu: 420 }), strahlen({ n: 9 }), wurf({ spr: 'knochen', r: 'gold', n: 6 }));
  K('Winged Skeleton', 'knochen', 'elem_wind .4 1.2; pull_crack .3 1.1', kulisse({ art: 'schwinge', r: 'knochen', q: 23 }), schweb({ spr: ['rippe', 'knochen'], n: 9, ende: 'rein', staub: false }), sink({ spr: 'feder', r: 'knochen', n: 9 }));

  // ══ Slimes ohne „Slime" am Namensende (die übrigen: app-fx-138) ══
  K('Sandy Blob', 'sand', 'elem_wind .4 1; elem_acid .25 1.3', wirbel({ m: 3, dick: 3, form: 'kegel', hoch: 26 }), krone({ hoch: 14, r: 'sand' }), saeule({ w: 0.8, d: 480 }), wurf({ spr: 'kiesel', n: 8, r: 'sand' }));
  K('Slime Rancher', 'erde', 'elem_acid .3 1.4; booster_umpf .5 1.1', sturz({ spr: 'tropfen', r: 'gift', n: 14, staub: true, streu: 380 }), kreisen({ spr: 'kugel', bunt: true, n: 7, um: 1, hoch: 0.05 }), pfuetze({ r: 'wald' }), kopf({ spr: 'hut', r: 'erde', faellt: true }));

  // ══ Slippery: alles rutscht ══
  K('Slippery Narw', 'nacht', 'elem_ice .35 1.2; elem_water .4 1.1', pfuetze({ q: 32, r: 'eis' }), krone({ hoch: 20, r: 'wasser' }), hieb({ n: 1, w: 1.57, r: 'eis', ab: 120 }), zacken({ n: 6, hoch: 12, r: 'frost' }));
  K('Slippery Pengu', 'schwarz', 'elem_ice .35 1.5; booster_slide .5 1.3', pfuetze({ q: 34, r: 'eis' }), wind({ n: 13, r: 'eis', hoch: 8 }), wurf({ spr: 'fisch', r: 'wasser', n: 7 }));
  K('Slippery Polar', 'weiss', 'elem_ice .35 1; heavy_impact .3 1.2 @150', pfuetze({ q: 38, r: 'eis' }), spuren({ spr: 'pfote', r: 'frost', n: 10 }), wurf({ spr: 'schnee', n: 16 }), landung({ t0: 150, r: 'weiss' }));
  K('Slippery Snobbit', 'purpur', 'elem_ice .35 1.6; pull_note .25 1.4', pfuetze({ q: 26, r: 'eis' }), kopf({ spr: 'zylinder', r: 'purpur', faellt: true }), glitzer({ n: 12, r: 'eis' }), dampf({ n: 2, r: 'weiss' }));
  K('Slippery Snowman', 'weiss', 'elem_ice .35 1.3; booster_umpf .5 1; booster_umpf .5 1.2 @110; booster_umpf .5 1.4 @220', huelle({ art: 'kugel', r: 'frost', platzt: 300 }), sink({ spr: 'flocke', r: 'eis', n: 14 }), pfuetze({ q: 28, r: 'eis' }));
  K('Slippery Spikeblock', 'frost', 'elem_ice .4 .9; pull_crack .35 1.2', huelle({ art: 'block', r: 'eis', platzt: 250 }), zacken({ n: 14, hoch: 17, ab: 230, r: 'eis' }), pfuetze({ q: 32, r: 'eis' }));
  K('Slippery Whoolmoth', 'erde', 'elem_ice .35 .7; heavy_impact .55 .6 @210', landung({ t0: 210, stark: 4, r: 'frost' }), wind({ n: 18, spr: 'flocke', r: 'eis' }), pfuetze({ q: 50, r: 'eis' }), sturz({ spr: 'zapfen', r: 'eis', n: 9, ab: 200, d: 950 }));

  K('Dirty Smuggler', 'holz', 'booster_slide .4 .9; gold_gain .35 1', huelle({ art: 'kiste', platzt: 260 }), wurf({ spr: ['karte', 'geldsack', 'flasche', 'muenze'], n: 13, ab: 260, r: 'gold' }), rauch({ n: 8, r: 'schwarz' }));

  // ══ Soul Shards: ägyptische Seelenteile ══
  K('Soul Shard Ba', 'schwarz', 'elem_dark .4 1; pull_reveal .25 .8', wirbel({ m: 1, dick: 5, lang: 2.6, um: 1.4, hoch: 40, r: 'schwarz' }), kreisen({ spr: 'ankh', r: 'blut', n: 5, um: -0.7 }), steig({ spr: 'seele', r: 'blut', n: 6 }));
  K('Soul Shard Ib', 'wald', 'elem_holy .35 1; heal .25 .8', kulisse({ art: 'herz', r: 'gold', q: 18, dy: -2 }), sink({ spr: 'feder', r: 'weiss', n: 10 }), kreisen({ spr: 'ankh', r: 'wald', n: 5, um: 0.7 }));
  K('Soul Shard Ka', 'blut', 'elem_dark .35 1.4; pull_reveal .25 1.2', echo({ n: 3 }), kreisen({ spr: ['ankh', 'kaefer'], r: 'blut', n: 6, um: 1 }), steig({ spr: 'ghosthand', r: 'koralle', n: 6 }));
  K('Soul Shard Khet', 'nacht', 'elem_dark .35 .8; pull_crack .3 .9 @320', huelle({ art: 'kokon', r: 'knochen', platzt: 330 }), kreisen({ spr: 'ankh', r: 'wasser', n: 5, um: 0.7, hoch: 0.8 }), wurf({ spr: 'knochen', n: 7, ab: 330, r: 'knochen' }));
  K('Soul Shard Ren', 'gold', 'elem_holy .45 .7; ddg_manifest .25 1.1', strahlen({ n: 16, r: 'wasser' }), kreisen({ spr: ['horus', 'rune1', 'rune2', 'ankh'], r: 'gold', n: 8, um: 0.6 }), saeule({ w: 0.8, r: 'gold', d: 520 }));
  K('Soul Shard Sah', 'tief', 'elem_dark .35 1.1; pull_circle .25 1', form({ r: 'meer', d: 850 }), nebel({ n: 11, r: 'tief' }), kreisen({ spr: 'ankh', r: 'orange', n: 5, um: 0.5, hoch: 0.2 }), steig({ spr: 'seele', r: 'meer', n: 8 }));
  K('Soul Shard Sekhem', 'glut', 'elem_fire .45 .8; phoenix_cry .2 .7', kulisse({ art: 'sonne', r: 'glut', q: 23, dy: -12 }), aura({ r: 'feuer', n: 24 }), kreisen({ spr: 'ankh', r: 'gold', n: 5, um: 1.2 }), schock({ q: 34, r: 'glut' }));
  K('Soul Shard Shut', 'schwarz', 'elem_dark .45 .7; booster_slide .3 .7', pfuetze({ q: 34, r: 'schwarz' }), form({ r: 'schwarz', i: 5, d: 800, art: 'ab' }), kreisen({ spr: 'ankh', r: 'stein', n: 5, um: -1 }), augen({ n: 3, r: 'gift' }));

  // ══ Sparkflies ══
  K('Sparkfly Architect', 'honig', 'elem_lightning .3 1.7; pull_crack .25 1.6', kulisse({ art: 'zahnrad', r: 'honig', q: 19 }), schweb({ spr: 'ziegel', r: 'honig', n: 9, ende: 'rein', staub: false }), blitz({ n: 2, r: 'gold', hoch: 36, dick: [2, 1, 1] }));
  K('Sparkfly Attendant', 'honig', 'elem_lightning .3 1.8; buff .2 1.7', kreisen({ spr: 'biene', n: 4, um: 1.4, hoch: 0.8 }), kulisse({ art: 'schild', r: 'blut', q: 17 }), glitzer({ n: 14, r: 'gold' }));
  K('Sparkfly Queen', 'gold', 'elem_lightning .45 1.2; match_found .3 1; ddg_manifest .25 1.3', kopf({ spr: 'krone', r: 'gold', faellt: true }), blitz({ n: 5, r: 'gold', takt: 80 }), kreisen({ spr: 'biene', r: 'honig', n: 9, um: 1.2, hoch: 0.4 }), strahlen({ n: 10, r: 'honig' }));
  K('Sparkfly Worker', 'honig', 'elem_lightning .3 1.9; booster_card_whoosh .3 1.8', steig({ spr: 'funke', r: 'gold', n: 14 }), krone({ hoch: 11, r: 'honig' }), blitz({ n: 1, r: 'gold', hoch: 30, dick: [2, 1, 1] }));

  // ══ Spiders ══
  K('Baby Spider', 'weiss', 'booster_slide .3 1.8', faden({}), spuren({ spr: 'spinne', r: 'blut', n: 8 }), kulisse({ art: 'netz', q: 14, r: 'weiss' }));
  K('Box Spider', 'holz', 'booster_slide .3 1.2; pull_crack .35 1.3 @300', huelle({ art: 'kiste', platzt: 300 }), wurf({ spr: 'spinne', r: 'schwarz', n: 9, ab: 300 }), schach({ n: 2, r: 'weiss', b: 5 }));
  K('Brain Spider', 'rosa', 'booster_slide .3 1.4; pull_reveal .25 1.5', faden({ d: 600 }), puls({ n: 4, r: 'rosa' }), kreisen({ spr: 'karte', r: 'rosa', n: 4, um: 1.1 }), kulisse({ art: 'netz', q: 19, r: 'rose' }));
  K('Crimson Skull Spider', 'blut', 'booster_slide .3 1; elem_dark .35 1.1', faden({ d: 700 }), kulisse({ art: 'netz', q: 24, r: 'blut' }), wurf({ spr: ['schaedel', 'tropfen'], n: 13, r: 'blut' }), kulisse({ art: 'schaedel', q: 13, dy: -14, r: 'koralle' }));
  K('Cute Spider', 'rosa', 'heal .3 1.5; booster_slide .25 1.6', kulisse({ art: 'netz', q: 20, r: 'rosa' }), steig({ spr: 'herz', r: 'rosa', n: 9 }), kulisse({ art: 'fluegel', q: 14, r: 'eis' }));

  // ══ Mut-Ants ══
  K("Mut-Ant King's Egg", 'gold', 'heavy_impact .4 .55 @160; heavy_impact .3 .6 @400; pull_sparkle .35 .9', huelle({ art: 'ei', r: 'gold', platzt: 900 }), puls({ n: 3, takt: 200 }), steig({ spr: 'funke', r: 'gold', n: 9 }));
  K('Mut-Ant Amber Fossil', 'honig', 'elem_water .4 .6; pull_crack .35 .8 @320', huelle({ art: 'fels', r: 'honig', platzt: 340 }), steig({ spr: 'ameise', r: 'honig', n: 7 }), glitzer({ n: 12 }));
  K('Mut-Ant Caregiver', 'rosa', 'heal .35 1.2; elem_water .3 1.5 @150', kopf({ spr: 'herz', r: 'honig' }), sink({ spr: 'tropfen', r: 'honig', n: 11 }), spuren({ spr: 'pfote', r: 'honig', n: 6 }));
  K('Mut-Ant Larva', 'wald', 'elem_biomancy .4 1.3; pull_crack .3 1.1 @330', huelle({ art: 'kokon', r: 'wald', platzt: 330 }), wurf({ spr: 'wurm', r: 'gift', n: 7, ab: 330, hoch: 110 }), steig({ spr: 'sporen', r: 'gift', n: 8 }));
  K('Mut-Ant Royal Guard', 'gold', 'attack_ram .4 1.1; heavy_impact .4 .9 @260; slash .3 1.1 @300', kulisse({ art: 'schild', r: 'gold' }), hieb({ n: 2, r: 'stahl', ab: 260 }), steig({ spr: 'ameise', r: 'gold', n: 6 }), schock({ ab: 260, q: 24 }));
  K('Mut-Ant Soldier', 'erde', 'footstep .6 1.4; footstep .6 1.4 @80; footstep .6 1.4 @160; slash .35 1.2 @300', wind({ n: 12, spr: 'ameise', hoch: 8, r: 'erde' }), hieb({ n: 2, r: 'stahl', ab: 280 }), landung({ t0: 120 }));
  K('Neurotoxic Mut-Ant', 'gift', 'elem_acid .45 1; poison .35 1.1 @260', pfuetze({ r: 'gift', q: 42 }), wurf({ spr: 'tropfen', r: 'gift', n: 15, ab: 120, hoch: 150 }), nebel({ n: 6, r: 'gift' }));
  K('Diamond Spider', 'eis', 'booster_slide .3 1.5; pull_shatter .25 1.5 @240', huelle({ art: 'block', r: 'eis', platzt: 240, spr: 'diamant', n: 12 }), kulisse({ art: 'netz', q: 18, r: 'eis' }), glitzer({ n: 18 }));
  K('Jumper Spider', 'schwarz', 'booster_umpf .5 1.5; booster_card_whoosh .35 1.5', komet({ spr: 'spinne', r: 'schwarz', t0: 200, von: 1 }), faden({ n: 2, d: 500 }), kopf({ spr: 'ausruf', r: 'blut', ab: 200 }));

  // ══ Steam Dwarfs ══
  K('Steam Dwarf Brewer', 'honig', 'elem_water .35 1.3; elem_wind .4 1.3', dampf({ n: 4 }), wurf({ spr: ['krug', 'fass'], n: 9, r: 'honig' }), steig({ spr: 'blase', r: 'honig', n: 10 }));
  K('Steam Dwarf Diver', 'gold', 'elem_water .45 1; elem_wind .35 1.4', dampf({ n: 2 }), krone({ hoch: 20, r: 'wasser' }), steig({ spr: ['blase', 'blaseg'], r: 'eis', n: 13 }), pfuetze({ r: 'meer' }));
  K('Steam Dwarf Dragon Pilot', 'gold', 'heavy_impact .5 .8 @200; elem_wind .45 .9; phoenix_cry .2 .5', dampf({ n: 4, d: 700 }), kulisse({ art: 'zahnrad', r: 'gold', q: 28 }), landung({ t0: 200, stark: 3, r: 'stein' }), saeule({ r: 'feuer', w: 0.9, d: 420 }));
  K('Steam Dwarf Engineer', 'rost', 'chain_add .5 1.1; elem_wind .4 1.5', dampf({ n: 2 }), kulisse({ art: 'zahnrad', r: 'rost', q: 19 }), wurf({ spr: ['mutter', 'schraube', 'zahnrad'], r: 'stahl', n: 13 }));
  K('Steam Dwarf Exterminator', 'feuer', 'elem_fire .5 1.3; elem_wind .35 1.1', dampf({ n: 2, r: 'schwarz' }), flammen({ n: 12, hoch: 20 }), wurf({ spr: ['kaefer', 'wurm'], r: 'asche', n: 9 }), saeule({ r: 'feuer', d: 380, w: 0.6 }));
  K('Steam Dwarf Miner', 'stein', 'pull_crack .45 1; heavy_impact .3 1.3 @120; elem_wind .35 1.2', graben({ n: 24, r: 'stein' }), wurf({ spr: ['erz', 'diamant'], r: 'gold', n: 9 }), sturz({ spr: 'spitzhacke', r: 'stahl', n: 4 }), dampf({ n: 2 }));

  // ══ Tamed ══
  K('Tamed Hell Fox', 'rose', 'elem_fire .4 1.4; heal .25 1.4', spuren({ spr: 'pfote', r: 'glut', n: 10 }), kreisen({ spr: ['flamme', 'herz'], r: 'feuer', n: 8, um: 1.3, hoch: 0.4 }), kopf({ spr: 'herz', r: 'rose' }));
  K('Tamed Primordium', 'wasser', 'elem_water .45 .9; chain_add .35 1.2', pfuetze({ q: 40, r: 'nacht' }), krone({ hoch: 18, r: 'tief' }), ketten({ n: 2, r: 'gold' }), steig({ spr: ['auge', 'herz'], r: 'wasser', n: 10 }));

  // ══ Tuscan: Elefanten ══
  K('Tuscan Aristocrat', 'gold', 'footstep .8 .6; match_found .3 .8; footstep .8 .6 @180', kopf({ spr: 'krone', r: 'gold', faellt: true }), wurf({ spr: 'muenze', n: 13 }), kulisse({ art: 'schild', r: 'blut', q: 19 }), landung({ t0: 170, r: 'gold', stark: 1 }));
  K('Tuscan Artist', 'bunt', 'footstep .8 .7; booster_slide .35 1.1; booster_slide .35 1.3 @140', wurf({ spr: 'tropfen', bunt: true, n: 26 }), kreisen({ spr: ['pinsel', 'palette'], r: 'orange', n: 6, um: 0.9 }), kulisse({ art: 'regenbogen', q: 20 }));
  K('Tuscan Mystic', 'purpur', 'footstep .8 .6; elem_dark .35 1; pull_reveal .25 .9', kreis({ n: 7, r: 'purpur', zeichen: 'schaedel' }), kreisen({ spr: 'trank', r: 'lila', n: 4, um: -0.8, hoch: 0.7 }), nebel({ n: 9, r: 'purpur' }));
  K('Tuscan Prisoner', 'stahl', 'footstep .8 .6; chain_add .6 .6; chain_add .6 .7 @200; pull_shatter .2 1.4 @600', ketten({ n: 6 }), kulisse({ art: 'tor', r: 'schwarz', q: 22, d: 760 }), sturz({ spr: 'kugel', r: 'schwarz', n: 3, hoch: 50 }));

  // ══ War Counselors: griechische Stadtstaaten ══
  K('Censpartan War Counselor', 'blut', 'attack_ram .4 .9; slash .35 .9 @160', kulisse({ art: 'schild', r: 'blut', q: 22 }), sturz({ spr: 'speer', r: 'gold', n: 11, steck: true, streu: 160 }), aura({ r: 'blut', n: 16 }));
  K('Cykyran War Counselor', 'stahl', 'pull_crack .4 .9; heavy_impact .35 1 @170', landung({ t0: 170, r: 'stahl' }), wurf({ spr: ['kugel', 'splitter'], r: 'stahl', n: 13 }), kulisse({ art: 'auge', r: 'wald', q: 15, dy: -12 }));
  K('Gorinthian War Counselor', 'wald', 'poison .35 1; pull_crack .35 .7 @200', huelle({ art: 'fels', r: 'stein', platzt: 300 }), tentakel({ n: 7, hoch: 26, dick: 3, r: 'wald' }), kulisse({ art: 'auge', r: 'gift', q: 17, dy: -8, ab: 200 }));
  K('Harpthenean War Counselor', 'eis', 'elem_wind .4 1.3; gold_gain .3 1.2', kulisse({ art: 'fluegel', r: 'eis', q: 20 }), wurf({ spr: 'muenze', n: 10 }), kreisen({ spr: 'feder', r: 'weiss', n: 8, um: 0.9 }), kopf({ spr: 'helm', r: 'gold', faellt: true }));
  K('Minocrete War Counselor', 'rost', 'heavy_impact .5 .8 @180; attack_ram .4 .7', landung({ t0: 180, stark: 3, r: 'erde' }), sturz({ spr: 'axt', r: 'stahl', n: 6, steck: true }), wind({ n: 8, r: 'sand', hoch: 10 }), spuren({ spr: 'huf', r: 'blut', n: 8 }));
  K('Thebinxan War Counselor', 'sand', 'pull_reveal .3 .9; elem_wind .35 .9', kulisse({ art: 'pyramide', q: 21, auf: true }), kreisen({ spr: 'fragezeichen', r: 'gold', n: 6, um: 0.7, hoch: 0.8 }), kulisse({ art: 'fluegel', r: 'weiss', q: 16 }), wind({ n: 7, r: 'sand' }));

  // ══ Karten, die erst auf dem Brett zur Creature werden (Name der Karte bzw. `auftritt` der Engine) ══
  K('Boulder in a Bottle', 'stein', 'heavy_impact .5 .8 @190; pull_shatter .3 1.2 @190', huelle({ art: 'fels', r: 'stein', platzt: 420 }), landung({ t0: 190, stark: 3, r: 'stein' }), wurf({ spr: 'splitter', r: 'eis', n: 12, ab: 190 }));
  K('Potion', 'lila', 'elem_water .4 1.3; pull_reveal .3 1.2', wurf({ spr: 'trank', bunt: true, n: 7 }), pfuetze({ r: 'lila' }), krone({ hoch: 14, r: 'lila' }), steig({ spr: ['blase', 'blaseg'], r: 'rosa', n: 12 }));

  const LAEUFT = new Map();   // Zone → Zeitpunkt: dieselbe Beschwörung kann zweimal gemeldet werden (Aufdecken + Betreten)
  /** Spielt die Szene der Creature `name` in ihrer Zone; `true` = läuft (oder lief gerade eben schon an). */
  root.ppFx142Auftritt = function (o) {
    try {
      const e = o && o.zoneEl && (KREATUR[o.auftritt] || KREATUR[o.name]); if (!e) return false;
      const jetzt = performance.now(), vor = LAEUFT.get(o.zoneEl); if (vor && vor[0] === o.name && jetzt - vor[1] < 700) return true;
      const s = root.ppFilmBuehne(o.zoneEl, e.dauer, FELD); if (!s) return false;
      const P = L.platz(s, o.zoneEl, o.name); L.spiele(s, P, e.r, e.m); for (const [ab, n, v, q] of e.ton) s.ton(ab, n, v, q);
      LAEUFT.set(o.zoneEl, [o.name, jetzt]); return s.los();
    } catch (err) { return false; }
  };
  /** Spielt diese Creature eine eigene Szene (hier oder als Slime in app-fx-138)? Dann bleibt der allgemeine Beschwörungskreis samt Lichtsäule weg (`spawnZoneLandFx`, app-fx-69 `leise`). */
  root.ppFx142Hat = (name) => !!(name && (KREATUR[name] || / Slime$/.test(name)) && root.ppFilmErlaubt && root.ppFilmErlaubt());
  root.ppFx142 = { KREATUR };
})(window);
