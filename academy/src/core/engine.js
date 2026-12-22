// Caldera Key map engine: walk the island's maps, enter buildings, read signs, talk to people.
// One call: CalderaMap.create({ stage, base, ... }) -> Promise<api>. Everything it draws lives inside `stage`.
//
// options
//   stage      element the map fills (position it yourself; the engine adds a canvas and small overlays)
//   base       url prefix of world.json, ground.png and the object sheets obj_*.png (default '')
//   sheetBudget  pixels of object sheets kept in memory before the least recently used are dropped (default 12 million)
//   hero       url of the hero sheet (36x22: two 18x22 frames) or a canvas  (default base + 'hero.png')
//   start      { map, x, y } in pixels, or null for the world's own start
//   minimap    true to offer the world map with fast travel (key M)        (default false)
//   german     true for German interface texts                              (default false)
//   look       [[RegExp, text], …] more things to look at, matched against the sprite name (before the built-in list)
//   world      the parsed world.json, if the host has loaded (and changed) it itself
//   texts      (kind, info) => string | null | undefined: override what an object says; undefined = built-in text
//   onPlace    (place | null, area) => void     the nearest named place changed (place: { id, name, text })
//   onArea     (area, via) => void              another map was entered; via = { edge: 'N'|'S'|'W'|'E', from: map id } when the player
//                                               walked over the map's edge, otherwise null (door, jump, start)
//   onTalk     (npc) => void                    the player spoke to a person; the engine shows nothing itself
//   onRead     ({ kind, title, text }) => bool  return true to show the text yourself instead of the built-in box
//   canAct     () => bool                       false while the host wants the map frozen (dialogue, menus)
//   canEnter   (toMapId, fromMapId) => bool     false keeps a door (or the way out of a room) shut
//   phase      0..4 time of day to start with (morning, midday, afternoon, evening, night); api.setTime(p) changes it:
//              each phase has its own version of the object sheets (shadows) and palette (day, dusk, night) — see the block above enter()
//   minutes    () => number   minutes of the day in the game; the clocks on the map show it (map-anim.js). Default: the real time.
//   roomLit    (mapId, phase) => bool   in the evening and at night: is the light on in this room? false shows the
//              room dark (own sheets); default: always lit. Call api.relight() when the answer may have changed.
// api
//   setPeople(list)   list of { id, name, sprite (canvas 18x22, or a charset like setHero's: turns to the player when spoken to), place (place id) | near: [map, tx, ty] (a free cell at or close to that cell) | map + x + y (pixels) | map alone (a free spot in that room) }
//   goPlace(id), goTo(map, tx, ty), where() -> { map, x, y, place, inside }, say(title, text), pause(bool),
//   shrink(image, sx, sy, sw, sh) -> canvas 18x22 (a small outlined figure from a portrait), destroy(), D, P, area(id)
//   hasPlace(id), placeOf(id) -> map id, setHero(canvas; Charset: canvas.ppDirs Ansichten à canvas.ppFW px nebeneinander, Reihenfolge S SE E NE N NW W SW; canvas.ppRows = 3: Zeilen Stand, linker Fuß vor, rechter Fuß vor), setGerman(bool) (switch the interface language later),
//   addMap(id, map) registers a map made at runtime (doors work inside rooms too: area(id).doors.push([x, y, toMapId, 0, -1]) on the
//   floor cell below a wall opens a door in that wall; the room behind it names its way back in `out`),
//   setFollowers(list of { id, name, sprite }) figures that trail the player; route(map, tx, ty) -> { dist, step, maps } the walking
//   distance in cells to a spot anywhere in the world and a cell to point at,
//   picture(mapId) -> canvas with the whole room drawn (no figures); it needs the room's object sheets in memory and throws until
//   pictureReady(mapId) (a Promise) has resolved; sheetsReady(mapId) / sheetsLoad(mapId): the sheets a map needs right now;
//   inner(placeId) -> map id of the room behind the door at that place or null; a person with `indoors: true` stands in that
//   room instead of at the door, and goPlace(id, true) puts the player into it; people -> the placed list ({ id, name, map, x, y })
// cutscene (Zwischenszene: der Spieler steuert nichts; Takt 30 Hz, ganze Pixel; Zellen [tx, ty]; Figur 'rowan' = der Held):
//   cutscene({ actors: [{ id, name, sprite, at: [tx, ty] | [map, tx, ty] }], inset }) beginnt (inset: unterer Anteil, den die Textbox
//   verdeckt; die Kamera zentriert darüber), cutscene(null) endet. cutAdd(list), cutRemove(ids), cutPlace([{ id, at, face, over }]) sofort (over: vor allem gezeichnet),
//   face überall: ±1 (rechts/links; beim Helden schräg zur Kamera) oder eine Richtung 'S' 'SE' 'E' 'NE' 'N' 'NW' 'W' 'SW' (Helden-Charset: genau diese Ansicht)
//   cutWalk([{ id, to, face }], { stagger, speed }) und cutGroup(ids, to, { around, instant, map }) gehen (ids[0] führt, die anderen
//   verteilen sich um `around`) -> Promise bei Ankunft; cutCam([tx, ty] | id, { snap, max }) fährt die Kamera (Id = ihr folgen) -> Promise;
//   cutArea(map, { ids, from: 'N'|'S'|'W'|'E', toward, at, cam, dark }) Gebietswechsel mit Bayer-Blende, die Gruppe steht am Eingang;
//   cutLook(map, from, to) zeigt ein anderes Gebiet ohne Helden (Kamerafahrt from -> to), cutLookBack() kehrt zurück; cutFade(bool);
//   cutAnchor(id) Figur, der die Kamera standardmäßig folgt (sonst Rowan; spricht jemand außerhalb des Bildes, fährt sie zu ihm);
//   cutSpeaker(id) Pfeil über der sprechenden Figur; cutFace(id, ±1); cutWhere(id) -> [map, tx, ty]; cutSeen(id) -> noch im Bild?; cutHurry() vierfaches Tempo;
//   cutFinish() alles sofort ans Ziel; cutActive, cutBusy.
(function () {
  'use strict';
  const CSS = `
.cm-root{position:absolute;inset:0;overflow:hidden;background:#1b2a5c;touch-action:none;user-select:none;-webkit-user-select:none}
.cm-root canvas.cm-view{image-rendering:pixelated;display:block;position:absolute;left:0;top:0}
.cm-fade{position:absolute;inset:0;background:#0d0b14;pointer-events:none}
.cm-area{position:absolute;left:50%;top:18%;transform:translateX(-50%);font-family:"Pixelify Sans","Courier New",monospace;font-size:24px;color:#e8c170;background:#08060d;border:2px solid #e8c170;box-shadow:4px 4px 0 #000;padding:4px 18px;white-space:nowrap;pointer-events:none;max-width:calc(100% - 32px);overflow:hidden;text-overflow:ellipsis}
.cm-say{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);width:min(760px,calc(100% - 24px));background:#1a1626;border:3px solid #e8c170;box-shadow:0 0 0 3px #000,6px 6px 0 3px #000;padding:8px 14px 10px;font-family:"VT323","Courier New",monospace;font-size:27px;line-height:1.15;color:#ece6f5;cursor:pointer}
.cm-say b{display:block;font-family:"Pixelify Sans","Courier New",monospace;font-size:18px;color:#e8c170;font-weight:600;margin-bottom:2px}
.cm-say i{display:block;font-style:normal;color:#a79fc0;font-size:19px;text-align:right;margin-top:2px}
.cm-tip{position:absolute;font-family:"Pixelify Sans","Courier New",monospace;font-size:13px;color:#141020;background:#e8c170;border:2px solid #141020;padding:0 6px;pointer-events:none;white-space:nowrap;transform:translate(-50%,-100%)}
.cm-mapbtn{position:absolute;right:12px;top:12px;font-family:"Pixelify Sans","Courier New",monospace;font-size:14px;color:#ece6f5;background:#262038;border:2px solid #4a3f6b;padding:4px 10px;cursor:pointer;box-shadow:0 3px 0 #000}
.cm-map{position:absolute;inset:0;background:#000c;display:grid;place-items:center;padding:16px}
.cm-mapbox{background:#1a1626;border:3px solid #e8c170;box-shadow:0 0 0 3px #000,8px 8px 0 3px #000;max-width:100%;max-height:100%;display:flex;flex-direction:column;min-height:0}
.cm-maphead{display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:2px solid #4a3f6b;font-family:"Pixelify Sans","Courier New",monospace;color:#e8c170}
.cm-maphead span{flex:1}
.cm-maphead button,.cm-list button{font-family:"VT323","Courier New",monospace;font-size:18px;color:#ece6f5;background:#262038;border:2px solid #4a3f6b;padding:1px 8px;cursor:pointer;text-align:left}
.cm-list button.seen{color:#e8c170}
.cm-mapbody{display:flex;gap:10px;padding:10px;min-height:0;flex-wrap:wrap;overflow:auto}
.cm-mini{width:min(576px,100%);height:auto;image-rendering:pixelated;border:2px solid #4a3f6b;cursor:crosshair;flex:0 0 auto}
.cm-list{flex:1 1 220px;min-width:200px;max-height:360px;overflow-y:auto;display:grid;gap:2px;align-content:start}
.cm-list h3{font-family:"Pixelify Sans","Courier New",monospace;font-size:13px;letter-spacing:.08em;color:#a79fc0;margin:6px 0 2px;font-weight:normal}
.cm-root [hidden]{display:none!important}`;

  // what things say when looked at (by sprite name without its direction; first match wins)
  // Anschlagbretter im Freien (Objekt „notice“), je nach nächstem Ort
  const NOTICES = {
    '': 'A notice board: club sign-ups, a lost deck box and a timetable nobody has updated.',
    great_arena: 'Fixtures for the Arena: exhibition nights, the Battle Team\'s tryout dates, and a sign-up sheet for line judges with one name on it.',
    quad: 'Ladder notices, club sign-ups, a lost deck box ("REWARD: gratitude") and a campus map with YOU ARE HERE rubbed off by fingers.',
    design_lab: 'A call for playtesters, the print room schedule, a copy of Chuck\'s sheet about the community set (working title, he hates it), and a sketch of a card nobody has claimed.',
    commons_beach: 'The Commons board: a chore rota in Mama\'s handwriting, one lost sandal, and a reminder in red that supper is at six.',
    job_board: 'Club posters, and an arrow pointing inside: JOB BOARD. Slips on the cork wall.',
    w_bandstand: 'Concert dates for the bandstand, mostly in the past, and a poster for a choir that badly wants basses.',
    old_observatory: 'Notices about the observatory\'s opening hours, curled with damp. The newest is eleven years old.',
    w_ranger_lodge: 'Trail notices from the ranger: two paths closed, the fire-risk arrow on "moderate", and a drawing of a goat marked DO NOT FEED.',
    w_townhall: 'Lost cats, a choir rota and tear-off slips for odd jobs.'
  };
  const LOOK = [
    // Sal's Barbershop (room town_north__4, sprites from tools/mapgen/w5_salon.py). The cell of the barber chair i_salon_chair
    // is named by the room itself in world.json (spot `salon_chair`); the hairstyle menu (salon.js) reads it there and hangs on
    // that cell as a spot provider, the way cards-ui.js does it for the shop counters. This text is only the fallback.
    // A spot on an object goes before its look text (see targets()).
    [/^i_salon_chair/, 'A barber chair of red leather on a chrome foot, turned to the room, a cape folded over its arm. The seat is still warm.'],
    [/^i_salon_seat/, 'A barber chair, pumped up high and waiting for its next customer.'],
    [/^i_salon_station/, 'A tall mirror with a row of bulbs, and under it combs, scissors, a shaving brush and a mug of lather.'],
    [/^i_salon_wash/, 'A wash basin with a reclining chair. The towel on the rim is folded in thirds.'],
    [/^i_salon_dryer/, 'A hood dryer on a stand. It hums even when it is switched off.'],
    [/^i_salon_shelf/, 'Bottles of tonic and pomade, and tubes of hair color sorted from fair to jet black.'],
    [/^i_salon_counter/, 'The counter: a till, a brass bell and an appointment book in pencil.'],
    [/^i_salon_bench|^i_salon_mags/, 'The waiting bench, with a stack of magazines read soft at the corners.'],
    [/^i_salon_trolley/, 'A trolley of clippers, clips and combs, everything in its tray.'],
    [/^i_salon_broom|^i_salon_hair/, 'Hair clippings, and a broom that is never far from them.'],
    [/^i_salon_stool/, 'A round stool on a chrome column. It spins a little too easily.'],
    [/^i_salon_bin/, 'A wire basket of paper strips and yesterday\'s newspaper.'],
    [/^i_salon_umbrellas/, 'A brass stand with two umbrellas and a walking stick nobody has come back for.'],
    [/^i_salon_towels/, 'A hamper of rolled towels, still warm.'],
    [/^i_hang_salon_shelf/, 'Three cups for the best shave in town, and a radio turned down low.'],
    [/^i_hang_salon_prices/, 'The price board, in chalk: cuts on the left, colors on the right.'],
    [/^i_hang_salon_holder/, 'A hair dryer hanging in its ring by the socket.'],
    [/^i_hang_salon_styles/, 'A poster of hairstyles, numbered. Somebody has circled number four.'],
    [/^i_hang_salon_colors/, 'A color chart: little squares of every shade the shop can mix.'],
    [/^i_win_salon/, 'The shop window. Outside, Main Street goes about its day.'],
    [/^p5_barberpole/, 'A barber pole, red, white and blue. The stripes climb and never arrive.'],
    [/^i_x(loom|spinning|sewing)/, 'Thread, treadle and a half-finished length of cloth. Somebody works here every day.'],
    [/^i_x(forge|anvil|bellows|grindstone)/, 'Soot, scale and the smell of hot iron.'],
    [/^i_x(bench|lathe|sawhorse|toolchest)/, 'Shavings on the floor and every tool hung back in its place.'],
    [/^i_x(smoker|netframe)/, 'It smells of salt, tar and fish, and probably always will.'],
    [/^i_xcounter/, 'A shop counter, worn smooth where the coins slide across.'],
    [/^i_xgoods|^i_xpantry|^i_xapo/, 'Shelves packed to the ceiling. Everything has a handwritten price.'],
    [/^i_x(sack|barrel|crate|basket)/, 'Stores for the week. The label is in pencil.'],
    [/^i_x(harp|cello|guitar|drum|gramophone|organ)/, 'Well used and well cared for. Better not to touch it.'],
    [/^i_xkachel|^i_xpotbelly/, 'A stove for the three cold weeks of the year. Somebody polishes it anyway.'],
    [/^i_x(tub|washstand|toilet|towels)/, 'Clean towels, a cracked bar of soap, a window left open.'],
    [/^i_x(horse|blocks|dollhouse|teddy|train|cradle)/, 'Somebody small lives here, and has left in a hurry.'],
    [/^i_x(aquarium|birdcage|catbed)/, 'Whoever lives in there is watching you back.'],
    [/^i_x(easel)/, 'A painting, half done. The sea again.'],
    [/^i_x(globe|shipmodel|bust|armor)/, 'Dusted every week by the look of it.'],
    [/^i_x(pulpit|font|confess)/, 'Old wood, cool stone, and a silence that minds its own business.'],
    [/^i_x(schooldesk|teacher|abacus)/, 'Initials carved under the lid, generations of them.'],
    [/^i_x(typing|filing|safe)/, 'Forms in triplicate. None of them yours.'],
    [/^i_x(clock)/, 'A tall clock with a slow, patient tick.'],
    [/^i_xplant|^i_xflowers/, 'Watered this morning.'],
    [/^rim_(car|van|truck)/, 'Parked, locked, and going nowhere today.'],
    [/^rim_sign|^rim_gate|^rim_wall_private/, 'No way through here.'],
    [/^st_pillarbox/, 'A pillar box. Collection twice a day, weather permitting.'],
    [/^st_column/, 'An advertising column, three layers of posters deep.'],
    [/^p4_hull/, 'A hull on the stocks, ribs open at the bow, planked aft. It smells of fresh-cut wood and pitch.'],
    [/^p4_gantry/, 'The yard crane. The hook hangs still, and nobody stands under it.'],
    [/^p4_(trolley|timber)/, 'Sawn timber, stacked with sticks between the layers so the air gets through.'],
    [/^p4_drums/, 'Drums of tar and paint, lids hammered down.'],
    [/^p4_sentry/, 'A striped sentry box. Empty, but the stool inside is still warm.'],
    [/^p4_boat_up/, 'A boat turned keel up, waiting for a fresh coat of paint.'],
    [/^p4_boat_mast/, 'A fishing boat pulled up above the tide line, its sail furled tight.'],
    [/^p4_nets/, 'Nets hung out to dry. Somebody has mended them with three colors of twine.'],
    [/^p4_fishcrates/, 'Crates of the morning catch, packed in salt.'],
    [/^p4_buoys/, 'Floats and marker buoys, the paint bleached by the sun.'],
    [/^p4_monument/, 'A column on stone steps. The figure on top looks out toward the harbor.'],
    [/^p4_kiosk/, 'A kiosk: newspapers, postcards and boiled sweets.'],
    [/^p4_cafe/, 'A cafe table under a striped parasol. The cups are still warm.'],
    [/^p4_(tomb|cross)/, 'Old stone, the letters worn soft by the salt wind.'],
    [/^p4_lemon/, 'A lemon tree in a clay tub, heavy with fruit.'],
    [/^p4_lifeguard/, 'The lifeguard\'s chair. A red ring hangs from its side.'],
    [/^p4_wagon/, 'A wagon loaded with barrels, the shafts resting on the cobbles.'],
    [/^i_books|^i_lowshelf/, 'Rule digests, set guides and binders of old tournament reports, shelved by year.'],
    [/^i_boosters/, 'Booster packs and deck boxes, faced out in neat rows. The newest set is behind the counter.'],
    [/^i_cardcase|^i_display/, 'Single cards under glass, each with a small handwritten price.'],
    [/^i_cardrack/, 'A spinner rack of sleeves, dice and bulk commons. It squeaks.'],
    [/^i_goods/, 'Shelves of everyday things: sleeves, snacks, soap, playmats.'],
    [/^i_duel/, 'A duel table. The felt is worn pale where ten thousand decks have been cut.'],
    [/^i_dais/, 'The duel stage. The inlaid lines mark both players\' zones.'],
    [/^i_bed|^i_bunk|^i_hbed/, 'A bed, made with corners someone was taught at home.'],
    [/^i_desk/, 'A desk. Pencil shavings, a half-built decklist and a cold cup.'],
    [/^i_board/, 'Chalk diagrams of a board state, three turns deep. Somebody has written "why?" beside turn two.'],
    [/^i_notice|^noticeboard/, 'Club posters, lost cards, trade offers in six kinds of handwriting.'],
    [/^i_map/, 'A map of Caldera Key. A red pin marks the Academy.'],
    [/^i_starchart/, 'A star chart. Someone has drawn card symbols between the constellations.'],
    [/^i_pairscreen/, 'A screen on the back wall. Rows of small square letters crawl slowly up it, too blurred to read from here: names, by the look of it, two to a line.'],
    [/^i_scoreboard/, 'The duel board. Three Heroes a side, every one of them standing, waiting.'],
    [/^i_vending/, 'It sells soda and, for reasons nobody questions, boosters.'],
    [/^i_cab_/, 'An old arcade cabinet. The high-score table is all the same three initials.'],
    [/^i_jukebox/, 'A jukebox. Half the labels have been rewritten by hand.'],
    [/^i_pooltable/, 'A billiard table. One ball is missing and has been for years.'],
    [/^i_piano/, 'An upright piano, a little out of tune in the salt air.'],
    [/^i_fridge/, 'Somebody has labeled every shelf. Nobody respects the labels.'],
    [/^i_kitchen|^i_stove|^i_sink/, 'Clean enough. It smells of coffee and dish soap.'],
    [/^i_fire/, 'A fireplace. On an island this warm it is mostly for looking at.'],
    [/^i_trophy/, 'Cups and plates, engraved with names and years.'],
    [/^i_mail/, 'Pigeonholes for post. Yours is empty.'],
    [/^i_lockers/, 'Lockers. One has a combination lock with a tiny card sticker on it.'],
    [/^i_medcab|^i_iv|^i_screen/, 'Clean, labeled, and not yours to touch.'],
    [/^i_telescope/, 'The telescope is trained on a patch of sky above the crater.'],
    [/^i_orrery/, 'A brass orrery. One small moon has been added later, in a different metal.'],
    [/^i_press/, 'An old printing press. A sheet of cards lies half out of the rollers.'],
    [/^i_console|^i_radio/, 'Dials, switches and a low electric hum.'],
    [/^i_lens/, 'The lamp of the lighthouse. Even unlit it catches every bit of light in the room.'],
    [/^i_gears/, 'The works of the clock, turning with a slow tick you feel in your teeth.'],
    [/^i_altar/, 'A stone pedestal. The air above it is a little colder than the rest of the room.'],
    [/^i_mural/, 'A relief of figures holding up flat rectangles to the sky.'],
    [/^i_sarc|^i_chest/, 'It is shut, and looks as if it has been for a long time.'],
    [/^i_tier|^i_seats|^i_pew/, 'Seats. From here you would see every card that hits the table.'],
    [/^i_stairs/, 'Stairs up. Not today.'],
    [/^i_wardrobe|^i_drawers|^i_cupboard/, 'Clothes and the smell of the sea.'],
    [/^i_tv/, 'A screen showing an arena feed with the sound off.'],
    [/^i_mirror/, 'You, a little more sunburnt than last week.'],
    [/^i_easel|^i_cardtable/, 'A card design in progress: a frame, a name box, a great deal of eraser dust.'],
    [/^i_backdrop|^i_tripod|^i_spot/, 'Studio gear, taped down and labeled.'],
    [/^i_weights|^i_benchpress|^i_treadmill|^i_bag|^i_horse/, 'Gym equipment. Somebody has left a towel on it.'],
    [/^i_barshelf|^i_keg/, 'Bottles with island labels you do not know yet.'],
    [/^i_fishice/, 'Today\'s catch on ice. The price is chalked on a slate.'],
    [/^i_curio/, 'Things people parted with: a clock, a lamp, a guitar with five strings.'],
    [/^i_clothrack|^i_mannequin/, 'Island fashion: light cloth, loud colors.'],
    [/^well$/, 'A well. A coin glints far down.'],
    // things along the roads of the wider island (tools/mapgen/w2_sprites.py)
    [/^milestone$/, 'A milestone. The number has weathered to a guess.'],
    [/^grave\d$/, 'A headstone. Lichen has taken most of the name.'],
    [/^scope$/, 'A coin telescope. The slot is jammed with a coin from some other country.'],
    [/^cairn$/, 'A cairn. Walkers add a stone as they pass; it is taller than last year.'],
    [/^shrine$/, 'A stone lantern, green with moss. Somebody has left a shell on its ledge.'],
    [/^wreck$/, 'A wrecked boat. Barnacles up to the rail, and a crab at home in the bilge.'],
    [/^crane$/, 'A hand crane. The crank still turns, with complaint.'],
    [/^bollard$/, 'A mooring bollard, polished by a century of rope.'],
    [/^fishrack$/, 'Fish drying on a rack. The gulls know exactly how long they have to wait.'],
    [/^picnic$/, 'A picnic table. Initials are carved in every plank.'],
    [/^beehive$/, 'A straw hive, humming. Best admired from here.'],
    [/^scarecrow$/, 'A scarecrow in a better hat than most people own.'],
    [/^trough$/, 'A water trough. Something small skates across the surface.'],
    [/^pump$/, 'A hand pump. Three strokes before anything comes, then it will not stop.'],
    [/^hullframe$/, 'The ribs of a boat on the slip. The wood has gone silver waiting for its planks.'],
    [/^obelisk$/, 'A stone needle with an anchor carved on it and a row of names below.'],
    [/^woodpile$/, 'Split logs, stacked by someone who cares about straight lines.'],
    [/^gazebo$/, 'A round pavilion. The floor is scuffed in a circle where people dance.'],
    [/^windmill$/, 'The mill. The sails are tied off, but the whole tower creaks as if thinking about it.'],
    [/^watchtower$/, 'An old stone tower. Jackdaws have the top floor.'],
    [/^flagpole$/, 'A flagpole. The halyard taps against it in the wind.'],
    [/^statue/, 'A statue of the founder, card in hand. Pigeons have opinions about him.'],
    [/^fountain/, 'The fountain on the Quad. Someone always throws in a common for luck.'],
    // Runde 5, Paket C (tools/mapgen/c5_marks.py, c5_holo.py): der Brunnen des Quad in Scheiben, was anderswo an seine Stelle trat,
    // die Gartenstücke anstelle der kleinen Brunnen, ein Wahrzeichen je Wegekarte, die Holo-Tische der Trial Domes
    [/^fount_s/, 'The founder in bronze on the Quad fountain, a fan of cards in his raised hand. Someone always throws in a common for luck.'],
    [/^c5_armillary/, 'An armillary sphere of brass rings on a stone column. The rings still turn if you push them, and squeak about it.'],
    [/^c5_lilybasin/, 'A low stone basin full of water lilies. A frog on the rim pretends to be part of the stonework.'],
    [/^c5_fishfount/, 'The market fountain: a bronze fish on a column, spitting a thin arc of water into the basin below.'],
    [/^i_c5_prismfount/, 'A glass prism in a marble bowl. Water runs down its faces and throws small rainbows on the floor.'],
    [/^c5_birdbath/, 'A stone bird bath. A small blue bird is taking its time.'],
    [/^c5_sundial/, 'A sundial. The shadow is close enough to the right hour to be polite.'],
    [/^c5_planters/, 'Terracotta pots, three sizes, all in flower. Someone waters them faithfully.'],
    [/^c5_urn/, 'A stone urn on a foot, spilling over with flowers.'],
    [/^c5_tubs/, 'Two half barrels planted with flowers. A watering can stands ready.'],
    [/^c5_windharp/, 'A wind harp: a tall frame of taut wires. It hums one low note when the sea breeze finds it.'],
    [/^c5_waycross/, 'A weathered stone cross where the roads meet. Travelers have left a few flowers at its foot.'],
    [/^c5_tollbox/, 'A sentry box with a striped barrier, and a strongbox chained to the post. Nobody has asked for a toll in years.'],
    [/^c5_boatwreck/, 'A fishing boat, keel up and long past mending. Something small lives underneath.'],
    [/^c5_buoys/, 'Three channel buoys hauled out for painting: red, yellow, green. They are taller than you are.'],
    [/^c5_saltheaps/, 'Raked heaps of sea salt drying in the sun, with a wooden rake and a barrow beside them.'],
    [/^c5_weatherstation/, 'A white louvered box on stilts with a wind gauge on top. The cups spin whether anyone reads them or not.'],
    [/^c5_whalebone/, 'Two great jawbones set up as an arch. They were here before the town was.'],
    [/^c5_lookout/, 'A bench and a brass telescope bolted to a post. The lens points at the horizon and nothing else.'],
    [/^c5_stormbell/, 'The storm bell in its frame. A notice says: RING ONLY FOR WEATHER.'],
    [/^c5_beehives/, 'Straw hives in a row under a thatched roof. The air around them hums.'],
    [/^c5_shrinepost/, 'A small wayside shrine on a post. Behind the glass, someone has propped a card where a picture would go.'],
    [/^c5_stonecircle/, 'A ring of standing stones, older than any map of the island. The grass inside grows shorter.'],
    [/^c5_millwheel/, 'An old mill wheel, propped against its stone cradle. Moss has taken the lower half.'],
    [/^c5_honeycart/, 'A handcart loaded with honey jars and a price slate. The cash tin trusts you.'],
    [/^c5_handcar/, 'A pump handcar on a short stretch of rail. The rails stop a few steps either way.'],
    [/^c5_semaphore/, 'A semaphore mast with two red arms. It is still signaling something to nobody.'],
    [/^c5_ropewinch/, 'A rope winch under a little roof, with a bucket on the line. The rope goes down a long way.'],
    [/^c5_ashtree/, 'A dead tree, burned black. Someone has tied bright ribbons to its branches.'],
    [/^c5_lavabomb/, 'A lava bomb the size of a cart, split in two. The inside glitters with dark crystals.'],
    [/^c5_derrick/, 'A quarry derrick with a cut block hanging from its hook. The block has hung there for a while.'],
    [/^c5_totem/, 'A carved post, three weathered faces one above the other. All three look out to sea.'],
    [/^c5_figurehead/, 'A ship\u2019s figurehead set up on a rock, paint flaking. She still leans into the wind.'],
    [/^c5_lightningrod/, 'A tall iron rod guyed to a cairn. The stones around its foot are scorched.'],
    [/^c5_gauge/, 'A surveyor\u2019s tripod with a brass gauge over a vent, and a logbook in a tin. The needle trembles.'],
    [/^c5_dryrack/, 'Drying racks: leaves and peppers spread out on woven trays in the sun.'],
    [/^c5_scarecrow/, 'A scarecrow in an old Academy jacket, holding a hand of cards. The crows are not impressed.'],
    [/^i_holo_p/, 'Two students from the upper years at a holo table. Light figures face each other over the glass; neither player looks up.'],
    [/^i_holo/, 'A holo duel table: metal and dark glass, the zones drawn in light. The projectors hum.'],
    [/^bench/, null], [/^lamp$/, null],
    [/^stall_/, 'A market stall. The owner is somewhere near; the prices are on a card.'],
    [/^boat_/, 'A small boat, pulled up above the tide line.'],
    [/^mailbox/, 'A mailbox.'],
    [/^duel_table_p/, 'Two students in the middle of a duel. Neither of them looks up.'],
    [/^duel_fan/, 'A student watching the game at the next table.'],
    [/^duel_table/, 'An outdoor duel table, bolted down against the wind.'],
  ];
  const LOOK_DE = 'Leertaste / Enter: ansehen, ansprechen';
  const DIRS = /_(sw|w|nw|n|ne|e|se)$/;

  function loadImg(src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('could not load ' + src)); i.src = src; }); }

  // a small outlined figure (18x22) from a region of a portrait: averaged down, snapped to opaque pixels, dark outline
  function shrink(image, sx, sy, sw, sh) {
    const W = 16, H = 20, src = document.createElement('canvas'); src.width = sw; src.height = sh;
    const sg = src.getContext('2d', { willReadFrequently: true }); sg.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
    const d = sg.getImageData(0, 0, sw, sh).data, out = document.createElement('canvas'); out.width = 18; out.height = 22;
    const og = out.getContext('2d'), im = og.createImageData(18, 22), o = im.data, op = new Uint8Array(18 * 22);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const x0 = Math.floor(x * sw / W), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sw / W)), y0 = Math.floor(y * sh / H), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sh / H));
      let r = 0, g = 0, b = 0, a = 0, n = 0, m = 0;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const i = (yy * sw + xx) * 4; m++; if (d[i + 3] > 127) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } a += d[i + 3]; }
      if (n && a / m >= 120) { const k = ((y + 1) * 18 + x + 1) * 4; o[k] = r / n & 0xf8; o[k + 1] = g / n & 0xf8; o[k + 2] = b / n & 0xf8; o[k + 3] = 255; op[(y + 1) * 18 + x + 1] = 1; }
    }
    for (let y = 0; y < 22; y++) for (let x = 0; x < 18; x++) if (!op[y * 18 + x] && ((x > 0 && op[y * 18 + x - 1]) || (x < 17 && op[y * 18 + x + 1]) || (y > 0 && op[y * 18 + x - 18]) || (y < 21 && op[y * 18 + x + 18]))) { const k = (y * 18 + x) * 4; o[k] = 20; o[k + 1] = 16; o[k + 2] = 32; o[k + 3] = 255; }
    og.putImageData(im, 0, 0); return out;
  }

  // Welche Blätter ein Sprite mit Blattnummer braucht: [Fassung der Tageszeit, Nachmittagsfassung]. Hat es für eine Tageszeit keine eigene Zeile (Stücke, die der Wirt aus
  // einem Blatt schneidet, z. B. die Front des Deckshauses der Fähre), zeichnet drawObj es vom Nachmittagsblatt. Nachgesehen wird je Sprite, nie an der Länge der Tabellen:
  // die wächst, sobald irgendein Modul eine Zeile für ein eigenes Sprite anhängt (Spielgestalter 22.12.2026: morgens fehlten Frontwand und Rettungsboote).
  function sheetKinds(D, i) {
    if (!D.ometaP) return [true, false];
    const own = [0, 1, 2, 3, 4].filter(p => D.ometaP[p] && D.ometaP[p][i]).length;
    return [own > 0, own < 5];
  }
  async function create(opt) {
    opt = opt || {};
    const base = opt.base || '', stage = opt.stage; let de = !!opt.german;
    const LOOKS = (opt.look || []).concat(LOOK);        // look: [[RegExp, text], …] — what further things say (asked before the built-in list)
    if (!document.getElementById('cm-style')) { const st = document.createElement('style'); st.id = 'cm-style'; st.textContent = CSS; document.head.append(st); }
    const root = document.createElement('div'); root.className = 'cm-root';
    root.innerHTML = '<canvas class="cm-view"></canvas><div class="cm-tip" hidden></div><div class="cm-area" hidden></div><div class="cm-say" hidden></div><div class="cm-fade" hidden></div>';
    stage.append(root);
    const cv = root.querySelector('.cm-view'), g = cv.getContext('2d'), elTip = root.querySelector('.cm-tip'), elArea = root.querySelector('.cm-area'), elSay = root.querySelector('.cm-say'), elFade = root.querySelector('.cm-fade');
    const [D, ground, heroImg] = await Promise.all([
      opt.world || fetch(base + 'world.json').then(r => { if (!r.ok) throw new Error('world.json ' + r.status); return r.json(); }),
      loadImg(base + 'ground.png'),
      opt.hero && typeof opt.hero !== 'string' ? opt.hero : loadImg(opt.hero || base + 'hero.png')]);
    let hero = heroImg;
    const T = D.tile, COLS = D.cols, WATER = 2;
    const bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
    const rowsOf = D.terrains.map(n => D.rows[n]);
    const baseName = D.names.map(n => n.replace(DIRS, ''));
    const OLDN = {};   // neuer Grundname -> alte Grundnamen (für die Beschreibungen in LOOK)
    for (const o of Object.keys(D.replace || {})) { const k = D.replace[o].replace(DIRS, ''), v = o.replace(DIRS, ''); if (!OLDN[k]) OLDN[k] = []; if (OLDN[k].indexOf(v) < 0) OLDN[k].push(v); }
    // Lebendige Karte (map-anim.js): Uhrzeiger nach Spielzeit (opt.minutes), Rauch, Dampf, Kielwasser. Fehlt die Datei, bleibt alles still.
    // ── Objektblätter (world.json › sheets, tools/mapgen/sheets.py): Die Sprites liegen nach Gruppen auf mehreren Blättern
    //    (Natur, Campus-, Stadt-, Inselteile, Schiff, Möbel …), jedes in sieben Fassungen: obj_<id>.png (Nachmittag), _p0/_p1/_p3/_p4
    //    (Schatten und Farben der anderen Tageszeiten), _in_dusk/_in_night (Räume ohne Licht). D.ometa[i][11] nennt das Blatt
    //    eines Sprites (Zahl) — oder ist die eigene Leinwand eines Sprites, das der Wirt zur Laufzeit ergänzt hat.
    //    Geladen wird nur, was eine Karte zeigt (shNeed), in der Fassung, die gerade gilt; der Rest bei Bedarf. Im Speicher
    //    bleiben höchstens opt.sheetBudget Pixel; was am längsten nicht gebraucht wurde, wird freigegeben (LRU).
    if (!D.sheets) throw new Error('world.json has no object sheets (sheets) — build the map again: academy/tools/mapgen/build.py');
    const SH = D.sheets, PHV = ['p0', 'p1', '', 'p3', 'p4'], NBASE = D.ometaP && D.ometaP[2] ? D.ometaP[2].length : D.ometa.length;
    const shFile = (s, v) => (SH[s].dir ? SH[s].dir + SH[s].id : 'obj_' + SH[s].id) + (v ? '_' + v : '') + '.png';
    // ── Tilesets je Karte (assets/map/ts/<Karte>.json und .png, gebaut von tools/mapedit/build-tilesets.js bzw. im Karten-Editor):
    //    Statt der Gruppenblätter lädt eine Karte ihr EIGENES Blatt, nur mit ihren Sprites (und deren Begleitbildern). Es zählt Sprite für Sprite:
    //    was im Tileset steht, kommt von dort (Zeilen der jeweiligen Fassung); alles andere – Sprites, die der Wirt zur Laufzeit ergänzt, oder
    //    die ein Tileset nicht kennt – kommt weiter vom Gruppenblatt. Fehlt die Datei einer Karte, gilt alles wie zuvor. Zeilenformat und
    //    Fassungen: public/academy/mapedit/tilepack.js. opt.tilesets: Adresse des Ordners (Standard base + 'ts/'), false schaltet es ab.
    const TSDIR = opt.tilesets === false ? null : (opt.tilesets || base + 'ts/');
    const tsOf = {};                                       // Karte -> undefined | Promise (wird geladen) | null (keins) | { id, sheet, rows, has, cache }
    function tsInfo(id) {                                  // undefined: die Datei wird noch erfragt
      if (!TSDIR || !D.maps[id]) return null;
      const t = tsOf[id];
      if (t instanceof Promise) return undefined;
      if (t !== undefined) return t;
      tsOf[id] = fetch(TSDIR + id + '.json').then(r => r.ok ? r.json() : null).then(j => {
        const vs = j && j.v === 1 && j.rows ? Object.keys(j.rows) : [];
        if (!vs.length) return (tsOf[id] = null);
        const sn = SH.length, rows = {}, has = new Set();
        SH.push({ id, dir: TSDIR, n: Object.keys(j.rows[vs[0]]).length, size: {} });
        for (const v of vs) { rows[v] = {}; for (const k of Object.keys(j.rows[v])) { const r = j.rows[v][k]; r[11] = sn; rows[v][+k] = r; } }
        for (const k of Object.keys(j.rows[vs[0]])) has.add(+k);
        return (tsOf[id] = { id, sheet: sn, rows, has, cache: {} });
      }, () => (tsOf[id] = null));
      return undefined;
    }
    const tsHas = (T, i) => !!(T && !(T instanceof Promise) && i < NBASE && T.has.has(i));
    // die Zeilen einer Tageszeit-Tabelle für eine Karte: die Tabelle der Gruppenblätter, darin die Zeilen des Tilesets ausgetauscht
    function tsTable(id, L) {
      const base = D.ometaP[L.p], T = tsOf[id];
      if (!T || T instanceof Promise) return base;
      const v = L.v === 'in_dusk' || L.v === 'in_night' ? '' : L.v, key = L.p + '|' + v;
      if (T.cache[key]) return T.cache[key];
      const rows = T.rows[v] || T.rows[''], out = base.slice();
      if (rows) for (const k of T.has) if (rows[k]) out[k] = rows[k];
      return (T.cache[key] = out);
    }
    const shStore = new Map(), shBy = {};                 // Datei -> { s, v, img, p (Promise), t, px, bad };  shBy[Fassung][Blatt] = Bild
    const SH_BUDGET = opt.sheetBudget || 12e6; let shClock = 0, shPinned = [];
    function shGet(s, v) {
      const f = shFile(s, v); let e = shStore.get(f);
      if (!e) {
        e = { s, v, f, img: null, bad: false, px: 0, t: ++shClock };
        e.p = loadImg((SH[s].dir ? '' : base) + f).then(i => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => i)).then(i => {
          e.img = i; e.px = i.naturalWidth * i.naturalHeight; if (shStore.get(f) === e) (shBy[v] || (shBy[v] = []))[s] = i;
        }, () => { e.bad = true; console.warn('map sheet missing: ' + f); }).then(() => e);
        shStore.set(f, e);
      }
      return e;
    }
    // die Blätter einer Karte: [mit Fassung der Tageszeit …], [immer in der Nachmittagsfassung …] (Stücke, die der Wirt aus einem
    // Blatt geschnitten hat und die es nur dort gibt, z. B. die Front des Deckshauses). Beide Zustände einer Karte zählen mit.
    const needOf = {};
    function shNeed(id) {
      if (needOf[id]) return needOf[id];
      const m = D.maps[id], a = new Set(), d = new Set(); if (!m) return [[], []];
      const T = tsInfo(id); if (T === undefined) return null;           // das Tileset der Karte wird noch erfragt
      const add = o => { if (tsHas(T, o[0])) { a.add(T.sheet); return; } const r = D.ometa[o[0]], s = r && r[11]; if (typeof s === 'number' && SH[s]) { const [ph, day] = sheetKinds(D, o[0]); if (ph) a.add(s); if (day) d.add(s); } };
      for (const o of m.objs || []) add(o);
      if (m.states) for (const k of Object.keys(m.states)) for (const o of (m.states[k].drop || []).concat(m.states[k].add || [])) add(o);
      return (needOf[id] = [[...a], [...d]]);
    }
    // Zeile eines Sprites auf dem Nachmittagsblatt der Karte, auf der wir stehen (Tileset oder Gruppenblatt) und dieses Blatt
    const rowDay = i => { const T = A && tsOf[A.id]; return (tsHas(T, i) && T.rows[''] && T.rows[''][i]) || D.ometa[i]; };
    const shDay = i => { const r = rowDay(i), s = r && r[11]; if (typeof s !== 'number' || !SH[s]) return null; const e = shGet(s, ''); e.t = ++shClock; return e.img; };
    // Lebendige Karte (map-anim.js): day(i) = das Nachmittagsblatt eines Sprites, sobald es geladen ist (Masken der Flammen und des Wassers)
    const AN = window.ppMapAnim ? window.ppMapAnim.create({ D, T, day: shDay, row: rowDay, tables: () => curTables, minutes: opt.minutes }) : null;
    let animT = 0, roomDark = false, curTables = [];   // curTables: die Zeilentabellen der Karte mit Tileset (für map-anim.js)
    const placeOf = {};                                    // place id -> [map id, place]
    for (const id of Object.keys(D.maps)) for (const p of D.maps[id].places) if (!placeOf[p.id]) placeOf[p.id] = [id, p];
    const ready = {};
    // Runde Bauten (Trommeln) auf elliptischem Grund: die Great Arena (tools/mapgen/big.py arena(): Rand-Ellipse rx 316, ry 188 px,
    // ihr Mittelpunkt 196 px unter der Oberkante des Sprites, Mauer 64 px hoch; Anker = Mitte). Ihre Vorderkante ist eine Ellipse,
    // keine Gerade: wer seitlich vor der Mauer steht, steht vor ihr, auch wenn ihr tiefster Punkt (Mitte unten) weiter unten liegt.
    // Die Kachelsperre ist dort zu grob (eine Kachel zählt, wenn ihre Mitte im Grund liegt), darum sperrt der Grund pixelgenau mit
    // (Befund 8.12.2026: man lief seitlich halb unter die Arena, und sie wurde über den Spieler gezeichnet).
    const DRUM = {}; D.names.forEach((n, i) => { if (/^arena(_live|_crowd)?$/.test(n)) DRUM[i] = [196, 316, 188, 64]; });
    // im Grund der Trommel: zwischen hinterem Rand oben und vorderem Rand am Boden der Mauer
    const inDrum = (d, x, y) => { const u = (x - d.cx) / d.rx; if (u <= -1 || u >= 1) return false; const s = d.ry * Math.sqrt(1 - u * u); return y > d.top - s && y < d.top + d.wall + s; };
    function area(id) {
      if (ready[id]) return ready[id];
      const m = D.maps[id], raw = v => (typeof v === 'string' ? bytes(v) : v), a = { id, name: m.name, w: m.w, h: m.h, terr: raw(m.terr), block: raw(m.block), deco: typeof m.deco === 'string' ? new Uint16Array(bytes(m.deco).buffer) : m.deco, exits: m.exits, places: m.places, grid: m.grid, doors: m.doors || [], inside: !!m.inside, out: m.out, spawn: m.spawn, objs: m.objs, rects: m.rects || [], signs: m.signs, cold: m.cold };
      a.rows = Array.from({ length: a.h + 1 }, () => []);
      // Kleines Ding vor einer schrägen Hauswand oder der Arena-Trommel (z. B. ein Stempelhäuschen davor): Es steht unten tiefer als die
      // Wand an seiner Stelle, aber in einer früheren Zeile als die Grundzeile des Baus — dann gehört es in dessen Zeile, nach ihm gemalt,
      // sonst deckt die Wand es zu (Spielgestalter 8.12.2026).
      const rowOf = o => Math.min(a.h, Math.max(0, Math.floor((o[2] - 1) / T)));
      const wallY = (b, px) => { const mb = D.ometa[b[0]], d = DRUM[b[0]]; if (d) { const u = (px - b[1]) / d[1]; return Math.abs(u) >= 1 ? 1e9 : b[2] - mb[3] + d[0] + d[3] + d[2] * Math.sqrt(1 - u * u); }
        return b[2] - Math.min(mb[10], Math.abs(px - (b[1] + mb[9]))); };
      const walls = m.objs.filter(b => DRUM[b[0]] || D.ometa[b[0]][9] != null);
      const late = new Map();
      if (walls.length) for (const o of m.objs) {
        const mo = D.ometa[o[0]]; if (DRUM[o[0]] || mo[9] != null) continue;
        let r = rowOf(o);
        for (const b of walls) { const mb = D.ometa[b[0]], bx = b[1] - mb[8];
          if (rowOf(b) <= r || o[1] - mo[8] >= bx + mb[2] || o[1] - mo[8] + mo[2] <= bx || o[2] <= b[2] - mb[3]) continue;
          if (o[2] > wallY(b, o[1])) r = rowOf(b); }
        if (r !== rowOf(o)) late.set(o, r);
      }
      for (const o of m.objs) if (!late.has(o)) a.rows[rowOf(o)].push(o);
      for (const [o, r] of late) a.rows[r].push(o);
      a.drums = []; for (const o of m.objs) { const d = DRUM[o[0]]; if (d) a.drums.push({ cx: o[1], top: o[2] - D.ometa[o[0]][3] + d[0], rx: d[1], ry: d[2], wall: d[3] }); }
      return (ready[id] = a);
    }
    const cameBy = {};                                    // Raum -> [Außenkarte, Zelle x, y] der Tür, durch die man ihn zuletzt betrat
    let A = null, people = [], here, alive = true, paused = false, locked = false, followers = [], trail = [], spots = [];   // spots: anklickbare Stellen (Aktionen des Ortes)
    const tv = (x, y) => A.terr[Math.min(A.h - 1, Math.max(0, y)) * A.w + Math.min(A.w - 1, Math.max(0, x))];
    const solidIn = (a, tx, ty) => tx < 0 || ty < 0 || tx >= a.w || ty >= a.h || a.block[ty * a.w + tx] === 1 || a.terr[ty * a.w + tx] < WATER;
    // rects: pixelgenaue Sperrflächen [x, y, w, h] in Kartenpixeln, wo eine Grafik nicht an der Kachelgrenze endet (sonst stünde
    // man eine halbe Kachel vor ihr still). Geprüft wird derselbe Fußkasten wie bei den Kacheln (x ± 3, y − 4 … y).
    const solids = {};   // Kartenkennung -> Sperrflächen, die zur Laufzeit dazukommen (Karten-Ereignisse mit Ebene „gleich“): CMAP.setSolids
    const rectHit = (a, x, y) => { for (const R of [a.rects, solids[a.id]]) { if (!R || !R.length) continue; for (const r of R) if (x + 3 >= r[0] && x - 3 < r[0] + r[2] && y >= r[1] && y - 4 < r[1] + r[3]) return true; } return false; };
    const drumHit = (a, x, y) => { const R = a.drums; if (!R || !R.length) return false; for (const d of R) if (inDrum(d, x - 3, y) || inDrum(d, x + 3, y) || inDrum(d, x - 3, y - 4) || inDrum(d, x + 3, y - 4)) return true; return false; };
    const hitIn = (a, x, y) => rectHit(a, x, y) || drumHit(a, x, y) || solidIn(a, Math.floor((x - 3) / T), Math.floor((y - 4) / T)) || solidIn(a, Math.floor((x + 3) / T), Math.floor((y - 4) / T)) || solidIn(a, Math.floor((x - 3) / T), Math.floor(y / T)) || solidIn(a, Math.floor((x + 3) / T), Math.floor(y / T));
    const hitPerson = (x, y) => people.some(p => p.map === A.id && Math.abs(p.x - x) < 9 && Math.abs(p.y - y) < 7);
    const hit = (x, y) => hitIn(A, x, y) || hitPerson(x, y);

    let scale = 3, VW = 320, VH = 200;
    function resize() {
      const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight;
      scale = Math.max(2, Math.min(5, Math.round(Math.min(w / 400, h / 250))));
      VW = Math.ceil(w / scale); VH = Math.ceil(h / scale);
      cv.width = VW; cv.height = VH; cv.style.width = VW * scale + 'px'; cv.style.height = VH * scale + 'px';
      g.imageSmoothingEnabled = false;
    }
    const ro = new ResizeObserver(resize); ro.observe(root); resize();

    const P = { x: D.start[1] * T + 8, y: D.start[2] * T + 12, face: 1, dir: 0, fx: 0, fy: 1, step: 0, moving: false };
    // Blickrichtung (Charset mit acht Ansichten, Reihenfolge wie im Sheet): 0 S (zur Kamera), 1 SE, 2 E, 3 NE, 4 N, 5 NW, 6 W, 7 SW.
    // dirOf(dx, dy): Bildschirmvektor → Richtung; cur: bisherige Richtung, die erst ab 27° Abweichung wechselt (kein Flackern beim
    // Zeigen mit Maus oder Finger auf der Grenze zweier Ansichten). face (±1, Spiegeln einfacher Sprites) folgt der Richtung.
    const FACE_DIRS = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'];
    const dirOf = (dx, dy, cur) => { if (!dx && !dy) return cur == null ? 0 : cur; const a = Math.atan2(dx, dy) * 180 / Math.PI;
      if (cur != null) { const d = Math.abs(((a - cur * 45) % 360 + 540) % 360 - 180); if (d <= 27) return cur; } return ((Math.round(a / 45) % 8) + 8) % 8; };
    const dirFace = (d, face) => d >= 1 && d <= 3 ? 1 : d >= 5 ? -1 : face;
    // Richtung aus einer Angabe der Szenen: ±1 (wie face: nach rechts/links, schräg zur Kamera), 'N', 'SE' … oder eine Zahl 0–7 als String
    const dirFromFace = (f, cur) => typeof f === 'string' ? (FACE_DIRS.indexOf(f.toUpperCase()) >= 0 ? FACE_DIRS.indexOf(f.toUpperCase()) : cur) : f > 0 ? 1 : f < 0 ? 7 : cur;
    function setFace(o, f) { if (!f) return; o.dir = dirFromFace(f, o.dir || 0); o.face = typeof f === 'number' ? f : dirFace(o.dir, o.face); }
    // Zu einem Ziel drehen (Gespräch, Fundstelle, Ding): Richtung vom Oberkörper aus
    function turnTo(tx, ty) { P.dir = dirOf(tx - P.x, ty - (P.y - 8)); P.face = dirFace(P.dir, P.face); P.fx = Math.sin(P.dir * Math.PI / 4); P.fy = Math.cos(P.dir * Math.PI / 4); }
    let startMap = D.start[0];
    if (opt.start && D.maps[opt.start.map] && !hitIn(area(opt.start.map), opt.start.x, opt.start.y)) { startMap = opt.start.map; P.x = opt.start.x; P.y = opt.start.y; }
    let bannerT = 0;
    // ── Tageszeit: je Phase ein eigenes Objektblatt (0 Morgen, 1 Mittag, 2 Nachmittag, 3 Abend/Dämmerung, 4 Nacht — die
    //    Schatten sind je Phase neu gerechnet und wandern) und je Palette ein Bodenblatt (day, dusk, night). Dämmerung und
    //    Nacht sind die Tagblätter Farbe für Farbe umgefärbt; Lichter behalten ihre Farbe, Fensterglas wird zu erleuchteten
    //    Fenstern. Räume sind beleuchtet: drinnen immer die Nachmittagsblätter. obj_<Blatt>.png / ground.png = Nachmittag / Tag.
    //    Sprites, die der Wirt zur Laufzeit ergänzt (eigene Bilder, m[11]), stehen nur in D.ometa und bleiben, wie sie sind.
    let OMp = null, gCur = ground, oVar = '', oCur = [], oDay = [], phase = opt.phase == null ? 2 : opt.phase, shownPhase = 2, timeFx = null;
    let veil = false, shownMap = null, preT = 0, aheadKey = '';         // veil: die Karte ist betreten, ihre Blätter sind noch nicht da — das Bild bleibt zu
    const OMf = i => (OMp && OMp[i]) || D.ometa[i];
    const sheets = { 'ground.png': ground }, glowIdx = D.names.indexOf('lamp_glow');
    const gndFile = pal => pal === 'day' ? 'ground.png' : 'ground_' + pal + '.png';
    const sheet = file => sheets[file] !== undefined ? sheets[file] : (sheets[file] = loadImg(base + file).then(i => (sheets[file] = i), () => (sheets[file] = null)));
    const litRoom = () => A.inside && !(D.maps[A.id] && D.maps[A.id].ship);
    // Was eine Karte zu einer Tageszeit zeigt. Räume: bei Tageslicht oder brennendem Licht die hellen Blätter; abends und nachts
    // ohne Licht (opt.roomLit gibt false) eigene dunkle Blätter — Lampen aus, in den Fenstern der Himmel draußen (…_in_dusk/night).
    function lookOf(id, ph) {
      const m = D.maps[id] || {}, room = !!m.inside && !m.ship;
      if (!D.ometaP) return { p: 2, dark: false, v: '', g: 'ground.png' };
      const dark = room && ph >= 3 && !!opt.roomLit && !opt.roomLit(id, ph), p = room ? 2 : ph, pal = room && !dark ? 'day' : D.palOf[ph];
      return { p, dark, v: dark ? 'in_' + pal : PHV[p], g: dark ? 'ground_in_' + pal + '.png' : gndFile(pal) };
    }
    // Die Blätter einer Karte für einen Anblick anfordern: { es: Einträge, g: Bodenblatt oder Promise, ok: alles da }
    function shWant(id, L) {
      const nd = shNeed(id), g = sheet(L.g);
      if (!nd) return { es: [], g, ok: false, pend: tsOf[id] };               // das Tileset wird noch erfragt: danach neu fragen
      const [a, d] = nd, es = a.map(s => shGet(s, L.v)).concat(d.map(s => shGet(s, '')));
      for (const e of es) e.t = ++shClock;
      return { es, g, ok: !(g instanceof Promise) && es.every(e => e.img || e.bad) };
    }
    const shWait = w => Promise.all((w.pend ? [w.pend] : []).concat(w.es.map(e => e.p), [w.g]));
    /** Sind die Blätter einer Karte (zur jetzigen Tageszeit) geladen? Fordert sie an, falls nicht. */
    const sheetsReady = id => shWant(id, lookOf(id, timeFx ? timeFx.to : phase)).ok;
    const sheetsLoad = async id => { for (let k = 0; k < 4; k++) { const w = shWant(id, lookOf(id, timeFx ? timeFx.to : phase)); if (w.ok) return; await shWait(w); } };
    function shTrim() {                                    // über dem Budget: am längsten Ungebrauchtes freigeben (nie, was die Karte gerade zeigt)
      let sum = 0; for (const e of shStore.values()) sum += e.px;
      if (sum <= SH_BUDGET) return;
      const old = [...shStore.values()].filter(e => (e.img || e.bad) && shPinned.indexOf(e) < 0).sort((x, y) => x.t - y.t);
      for (const e of old) { if (sum <= SH_BUDGET) break; sum -= e.px; shStore.delete(e.f); if (shBy[e.v] && shBy[e.v][e.s] === e.img) shBy[e.v][e.s] = undefined; e.img = null; }
    }
    // Im Leerlauf: die Blätter der Nachbarkarten und der Räume hinter den Türen holen, damit der Wechsel dorthin nicht wartet
    function shAhead() {
      if (!alive || !A || veil || aheadKey === A.id + '|' + phase) return; aheadKey = A.id + '|' + phase;
      const ids = Object.values(A.exits || {}).concat((A.doors || []).map(d => d[2]), A.out ? [A.out[0]] : []);
      for (const id of ids) if (id && D.maps[id]) shWant(id, lookOf(id, phase));
    }
    function applySheets() {
      if (!A) return;
      const L = lookOf(A.id, phase), w = shWant(A.id, L);
      if (!w.ok) {                                         // erst umschalten, wenn alles geladen ist; eine neue Karte bleibt so lange verdeckt
        veil = shownMap !== A.id; const id = A.id, ph = phase;
        shWait(w).then(() => { if (alive && A && A.id === id && phase === ph) applySheets(); });
        return;
      }
      oVar = L.v; oCur = shBy[L.v] || (shBy[L.v] = []); oDay = shBy[''] || (shBy[''] = []); OMp = D.ometaP ? tsTable(A.id, L) : null; curTables = OMp && tsOf[A.id] && !(tsOf[A.id] instanceof Promise) ? Object.values(tsOf[A.id].cache).concat([OMp]) : []; shownPhase = L.p; roomDark = L.dark; gCur = w.g || gCur;
      veil = false; shownMap = A.id; shPinned = w.es; shTrim();
      if (aheadKey !== A.id + '|' + phase) { clearTimeout(preT); preT = setTimeout(shAhead, 250); }
    }
    /** Tageszeit setzen (0…4). Draußen in harten Stufen abdunkeln, Blätter tauschen, aufhellen; instant = ohne Übergang. */
    function setTime(p, instant) {
      p = Math.max(0, Math.min(4, p | 0)); if (p === (timeFx ? timeFx.to : phase)) return;
      if (!D.ometaP) { phase = p; return; }
      if (A) shWant(A.id, lookOf(A.id, p));                  // schon laden, bevor es dunkel wird
      if (instant || !A || litRoom()) { phase = p; timeFx = null; applySheets(); return; }
      timeFx = { t: 0, to: p, done: false };
    }
    function enter(id, announce, via) {
      A = area(id); here = undefined; trail = []; applySheets(); if (AN) AN.enter(A);
      if (announce !== false) { elArea.textContent = A.name; elArea.hidden = false; bannerT = 2.2; }
      if (opt.onArea) opt.onArea(A, via || null);
    }

    // ── people ──
    // the room behind the door at an outdoor place (map id), or null
    function inner(pid) { const e = placeOf[pid]; if (!e || D.maps[e[0]].inside) return null; const d = (D.maps[e[0]].doors || []).find(d => Math.abs(d[0] - e[1].x) <= 1 && Math.abs(d[1] - e[1].y) <= 1); return d ? d[2] : null; }
    // Where people may stand. A figure must never plug a passage: it stands against a wall or furniture where it can, never in a
    // gap one or two cells wide, never on or right beside a door, and never where it would cut the walkable floor in two.
    // Placements are remembered per person and request, so a list that only changes in looks (an alert blinking) moves nobody.
    const placeMemo = new Map();
    function setPeople(list) {
      // Blickrichtung (Charset) bleibt, solange die Figur an ihrem Platz steht: wer angesprochen wurde, schaut weiter zum Spieler
      const was = new Map(people.map(p => [p.id, p]));
      people = placeList(list);
      for (const p of people) { const o = was.get(p.id); p.dir = o && o.map === p.map && o.x === p.x && o.y === p.y ? o.dir || 0 : 0; }
      // Gehende Leute (Spielgestalter 14.12.2026: „NPCs sollen sich über die Karten bewegen“): list[i].walk = { to: [[tx, ty], …] (Zellen auf der Karte des Platzes),
      // mode: 'loop' | 'ping' | 'once', speed: Pixel je Sekunde (Standard 30; Joggen 62), pause: [min, max] Sekunden an jedem Punkt }. Läuft nur auf der Karte, auf der der
      // Spieler steht, und nur, solange nichts eingefroren ist (Gespräch, Szene). Bleibt die Beschreibung gleich, behält die Figur bei einem neuen setPeople ihren Stand.
      { const src = new Map((list || []).map(q => [q.id, q]));
        for (const p of people) { const q = src.get(p.id); if (!q || !q.walk) continue; const sg = JSON.stringify(q.walk), o = was.get(p.id);
          if (o && o.walk && o.walkSig === sg && o.map === p.map) Object.assign(p, { x: o.x, y: o.y, walk: o.walk, walkSig: sg, wi: o.wi, wd: o.wd, leg: o.leg, pause: o.pause, dir: o.dir, face: o.face, step: o.step, moving: false });
          else Object.assign(p, { walk: q.walk, walkSig: sg, wi: 0, wd: 1, leg: null, pause: 0.5 + Math.random() * 2, moving: false }); } }
      // never stand on the player
      for (const p of people) if (A && p.map === A.id && Math.abs(p.x - P.x) < 9 && Math.abs(p.y - P.y) < 7) { for (const [dx, dy] of [[0, 16], [16, 0], [-16, 0], [0, -16], [16, 16], [-16, 16]]) if (!hitIn(A, P.x + dx, P.y + dy)) { P.x += dx; P.y += dy; break; } }
    }
    // die Plätze für eine Liste ausrechnen (gemerkt je Person und Anfrage, s. o.), ohne jemanden hinzustellen; who: Sprite der Person
    function placeList(list) {
      const taken = new Set(), K = (m, x, y) => m + ':' + x + ':' + y;
      const sig = (p) => p.id + '|' + (p.near ? p.near.join(',') : '') + '|' + (p.place || '') + '|' + (p.map || '') + '|' + (p.indoors ? 1 : 0) + '|' + (p.x != null ? p.x + ',' + p.y : '');
      const listSig = (list || []).map(sig).join(';');
      if (placeMemo.has('__list') && placeMemo.get('__list') !== listSig) placeMemo.clear();
      placeMemo.set('__list', listSig);
      return (list || []).map((p, i) => {
        let map = p.map, x = p.x, y = p.y;
        const spot = p.near && D.maps[p.near[0]] ? p.near : null;                                 // near: [map, tx, ty] — a free cell close to that cell
        const anywhere = !spot && !(p.place && placeOf[p.place]) && p.map && p.x == null && D.maps[p.map];   // { map } alone: somewhere in that room
        if (spot || (p.place && placeOf[p.place]) || anywhere) {
          const memo = placeMemo.get(sig(p));
          if (memo && !taken.has(K(memo[0], memo[1], memo[2]))) { taken.add(K(memo[0], memo[1], memo[2])); return { id: p.id, who: p.who, name: p.name, sprite: p.sprite, map: memo[0], x: memo[1] * T + 8, y: memo[2] * T + 12, face: i % 2 ? -1 : 1 }; }
          let [mid, pl] = spot ? [spot[0], { x: spot[1], y: spot[2] }] : anywhere ? [p.map, null] : placeOf[p.place]; const room = spot ? null : anywhere ? p.map : p.indoors ? inner(p.place) : null;
          if (room) { mid = room; const R = area(room); pl = { x: R.w >> 1, y: (R.h >> 1) - 1 }; }   // inside the building: around the middle of the room
          const B = area(mid); map = mid;
          const free = (tx, ty) => !hitIn(B, tx * T + 8, ty * T + 12) && !taken.has(K(mid, tx, ty));
          const nearDoor = (tx, ty) => (B.doors || []).some(d => Math.abs(d[0] - tx) <= 1 && Math.abs(d[1] - ty) <= 1) || (B.inside && ty >= B.h - 3);
          // would blocking this cell split the free floor? (all free neighbours must stay connected; a cut-off pocket of under 4 cells is fine)
          const cuts = (tx, ty) => {
            const nb = []; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (free(tx + dx, ty + dy)) nb.push([tx + dx, ty + dy]);
            if (nb.length <= 1) return false;
            // split the neighbours into connected groups (around the blocked cell); a cut matters only if two groups are each bigger than a pocket
            const comp = new Map(); let big = 0;
            for (const [sx, sy] of nb) {
              if (comp.has(K(mid, sx, sy))) continue;
              const seen = new Set([K(mid, sx, sy)]), q = [[sx, sy]];
              while (q.length) { const [cx, cy] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, k = K(mid, nx, ny); if ((nx === tx && ny === ty) || seen.has(k) || !free(nx, ny)) continue; seen.add(k); q.push([nx, ny]); } }
              for (const [ax, ay] of nb) if (seen.has(K(mid, ax, ay))) comp.set(K(mid, ax, ay), 1);
              if (seen.size >= 4) big++;
            }
            return big > 1;
          };
          // a gap of one or two cells: blocking here would leave a neighbour squeezed between walls on both sides
          const narrow = (tx, ty) => {
            const solid = (cx, cy) => (cx === tx && cy === ty) || !free(cx, cy);
            if ((solid(tx - 1, ty) && solid(tx + 1, ty)) || (solid(tx, ty - 1) && solid(tx, ty + 1))) return true;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = tx + dx, ny = ty + dy; if (!free(nx, ny)) continue; if ((solid(nx - 1, ny) && solid(nx + 1, ny)) || (solid(nx, ny - 1) && solid(nx, ny + 1))) return true; }
            return false;
          };
          const hugs = (tx, ty) => { let n = 0; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if ((dx || dy) && hitIn(B, (tx + dx) * T + 8, (ty + dy) * T + 12)) n++; return n; };
          let found = null;
          // an explicit spot (near) is taken as given, as long as it is free, not at a door and cuts nothing: the author placed it
          // …but never in a gap one cell wide that people walk through (a dead-end nook is fine)
          const plug = (tx, ty) => { const o = (x, y) => free(x, y); return (!o(tx - 1, ty) && !o(tx + 1, ty) && o(tx, ty - 1) && o(tx, ty + 1)) || (!o(tx, ty - 1) && !o(tx, ty + 1) && o(tx - 1, ty) && o(tx + 1, ty)); };
          if (spot && free(pl.x, pl.y) && (spot[3] === 'fest' || (!nearDoor(pl.x, pl.y) && !plug(pl.x, pl.y) && !cuts(pl.x, pl.y)))) found = [pl.x, pl.y];   // 'fest': der Platz gilt, solange er frei ist
          // pass 0: against a wall, no squeeze, no cut · pass 1: no squeeze, no cut · pass 2: no cut · pass 3: any free cell
          for (let pass = 0; pass < 4 && !found; pass++) for (let r = spot ? 0 : 1; r < 10 && !found; r++) for (let k = 0; k < Math.max(1, r * 8) && !found; k++) {
            const a = (k / Math.max(1, r * 8)) * 6.283 + i * 2.4, tx = Math.round(pl.x + Math.cos(a) * r), ty = Math.round(pl.y + Math.sin(a) * r * 0.8);
            if (!free(tx, ty) || nearDoor(tx, ty)) continue;
            if (pass < 3 && cuts(tx, ty)) continue;
            if (pass < 2 && narrow(tx, ty)) continue;
            if (pass < 1 && hugs(tx, ty) < 1) continue;
            found = [tx, ty];
          }
          if (!found) return null;
          taken.add(K(mid, found[0], found[1])); placeMemo.set(sig(p), [mid, found[0], found[1]]);
          x = found[0] * T + 8; y = found[1] * T + 12;
        }
        return map && D.maps[map] ? { id: p.id, who: p.who, name: p.name, sprite: p.sprite, map, x, y, face: i % 2 ? -1 : 1 } : null;
      }).filter(Boolean);
    }

    // ── input ──
    const keys = new Set(); let pointer = null, tapAt = null;
    // Kamerafahrt abbrechen (Leertaste/Enter/Escape/Klick): die Kamera gleitet in einer halben Sekunde zum Spieler zurück
    function cancelPan() {
      if (!camPan || camPan.cancelled) return false;
      const c = [cam.x + (VW >> 1), cam.y + 12 + (VH >> 1)], done = camPan.done;
      camPan = { pts: [c, [P.x, P.y]], i: 0, t: 0, msAt: () => 500, hold: 0, holdMs: 0, done, cancelled: true };
      return true;
    }
    const onKeyDown = e => {
      if (alive && camPan && (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape')) { cancelPan(); e.preventDefault(); return; }
      if (!alive || paused || locked || (opt.canAct && !opt.canAct())) return;
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (!elSay.hidden) { if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') { closeSay(); e.preventDefault(); } return; }
      if ((e.key === 'm' || e.key === 'M') && opt.minimap) { toggleMap(); return; }
      if (e.key === ' ' || e.key === 'Enter') { act(); e.preventDefault(); return; }
      keys.add(e.key.toLowerCase()); if (e.key.startsWith('Arrow')) e.preventDefault();
    };
    const onKeyUp = e => keys.delete(e.key.toLowerCase());
    const onBlur = () => { keys.clear(); pointer = null; };
    addEventListener('keydown', onKeyDown); addEventListener('keyup', onKeyUp); addEventListener('blur', onBlur);
    const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; };
    root.addEventListener('pointerdown', e => {
      if (camPan) { cancelPan(); return; }
      if (paused || locked || (opt.canAct && !opt.canAct()) || e.target.closest('.cm-map,.cm-mapbtn')) return;
      if (!elSay.hidden) { closeSay(); return; }
      const p = pt(e), t = targetAt(p.x + cam.x, p.y + cam.y);
      if (t && near(t)) { act(t); return; }
      pointer = p; tapAt = t; try { root.setPointerCapture(e.pointerId); } catch { /* fine */ }
    });
    root.addEventListener('pointermove', e => { if (pointer) pointer = pt(e); });
    for (const n of ['pointerup', 'pointercancel']) root.addEventListener(n, () => { pointer = null; });

    // ── things to look at and talk to ──
    function lookText(o) {
      const n = baseName[o[0]];
      if (n === 'sign' || n === 'signpost') {
        let best = null, bd = 12 * 12;
        for (const p of A.places) { const d = (p.x - o[1] / T) ** 2 + (p.y - o[2] / T) ** 2; if (d < bd) { bd = d; best = p; } }
        // Ein Schild zeigt, was darauf GESCHRIEBEN steht: die Aufschrift (place.sign, siehe island.js SIGNS), sonst der Name des
        // nächsten Ortes in Großbuchstaben. Die Beschreibung des Ortes (place.text) gehört nicht aufs Schild.
        const pl = best || { name: A.name };
        let own = null;                                  // A.signs: Wegweiser mit eigener Aufschrift ([Zelle x, Zelle y, Text], Kartengenerator)
        if (A.signs) for (const sg of A.signs) if (sg[0] * T + 8 === o[1] && sg[1] * T + 16 === o[2]) own = sg[2];
        const written = own || pl.sign || String(pl.name || '').replace(/\s+—\s+/g, ' · ').toUpperCase();
        return { kind: 'sign', title: de ? 'Das Schild' : 'The sign', text: (de ? 'Darauf steht: ' : 'It reads: ') + '\u201c' + written + '\u201d' };
      }
      if (n === 'notice') {                              // Anschlagbrett im Freien: Text nach dem nächsten Ort (vorher ganz ohne Text)
        for (const sp of spots) if (sp.map === A.id && Math.abs(sp.x - o[1]) < 24 && Math.abs(sp.y - o[2]) < 24) return null;   // hat das Brett eine Handlung (Stadt-Aushang), geht die vor
        let best = null, bd = 24 * 24;                   // der nächste Ort der Karte (die Bretter stehen bis zu 21 Zellen von ihm)
        for (const p of A.places) { const d = (p.x - o[1] / T) ** 2 + (p.y - o[2] / T) ** 2; if (d < bd) { bd = d; best = p; } }
        return { kind: 'object', title: '', text: NOTICES[best && best.id] || NOTICES[''], name: n };
      }
      for (const [re, text] of LOOKS) if (re.test(n)) return text ? { kind: 'object', title: '', text, name: n } : null;
      // Ein Nachfolge-Möbel (world.json replace: alter Name -> neuer in Figurengröße) sagt, was sein Vorgänger sagte.
      for (const old of OLDN[n] || []) for (const [re, text] of LOOKS) if (re.test(old)) return text ? { kind: 'object', title: '', text, name: n } : null;
      return null;
    }
    function targets() {
      const out = [];
      for (const p of people) if (p.map === A.id) out.push({ npc: p, x: p.x, y: p.y - 8, r: 12 });
      for (const f of followers) if (Math.abs(f.x - P.x) + Math.abs(f.y - P.y) > 6) out.push({ npc: f, x: f.x, y: f.y - 8, r: 12 });   // who walks along can be spoken to as well
      for (const sp of spots) if (sp.map === A.id) out.push({ spot: sp, x: sp.x, y: sp.y - 4, r: sp.wpx ? sp.wpx / 2 : 10, top: sp.y - (sp.hpx || 14) });
      const r0 = Math.max(0, Math.floor(P.y / T) - 4), r1 = Math.min(A.h, Math.floor(P.y / T) + 6);
      for (let r = r0; r <= r1; r++) for (const o of A.rows[r]) {
        if (Math.abs(o[1] - P.x) > 70) continue;
        const m = OMf(o[0]); if (!lookText(o)) continue;
        out.push({ obj: o, x: o[1], y: o[2] - Math.min(m[3], 24) / 2, r: Math.max(10, m[2] / 2), top: o[2] - m[3] });
      }
      return out;
    }
    const near = t => { const dx = Math.max(0, Math.abs(t.x - P.x) - t.r), dy = Math.abs(t.y - (P.y - 8)); return dx < 14 && dy < 26; };
    function targetAt(wx, wy) {
      let best = null, bd = 1e9;
      for (const t of targets()) {
        const m = t.obj ? OMf(t.obj[0]) : null;
        const inBox = t.spot ? (t.spot.wpx ? Math.abs(wx - t.x) < t.spot.wpx / 2 && wy > t.spot.y - (t.spot.hpx || 24) && wy < t.spot.y + 4 : Math.abs(wx - t.x) < 12 && Math.abs(wy - t.y) < 12) : t.npc ? Math.abs(wx - t.x) < 10 && wy > t.npc.y - 22 && wy < t.npc.y + 2 : wx > t.obj[1] - m[8] && wx < t.obj[1] - m[8] + m[2] && wy > t.obj[2] - m[3] && wy < t.obj[2];
        if (!inBox) continue;
        const d = (t.x - wx) ** 2 + (t.y - wy) ** 2; if (d < bd) { bd = d; best = t; }
      }
      return best;
    }
    // Nächste Tür im Umkreis von gut drei Kacheln (Mitte der Tür; d[5]/d[6] Pixel, sonst die Zelle) mit dem Namen des Raums dahinter;
    // Zusätze wie „— Lobby“ entfallen (das Gebäude heißt Rare Hall). Schild etwas über dem Türsturz.
    function doorTip() {
      let best = null, bd = 52;
      for (const d of A.doors || []) {
        const m = D.maps[d[2]]; if (!m || !m.name) continue;
        const x = d[5] != null ? d[5] : d[0] * T + 8, y = d[6] != null ? d[6] : d[1] * T + 8, dd = Math.hypot(x - P.x, y - (P.y - 6));
        if (dd < bd) { bd = dd; best = { name: String(m.name).replace(/\s+[—–-]\s+.*$/, ''), x, y: y - 18 }; }
      }
      return best;
    }
    function facing() {
      let best = null, bs = -1e9;
      for (const t of targets()) {
        if (!near(t)) continue;
        const dx = t.x - P.x, dy = t.y - (P.y - 8), d = Math.hypot(dx, dy) || 1;
        const s = (dx * P.fx + dy * P.fy) / d * 20 - d + (t.npc ? 12 : t.spot ? 8 : 0);
        if (s > bs) { bs = s; best = t; }
      }
      return best;
    }
    // reveal (ms): der Text erscheint Wort für Wort über diese Dauer; Leertaste/Klick zeigt ihn dann sofort ganz.
    let sayTimer = null, sayFull = null;
    function say(title, text, reveal) {
      if (sayTimer) { clearInterval(sayTimer); sayTimer = null; } sayFull = null;
      elSay.innerHTML = ''; if (title) { const b = document.createElement('b'); b.textContent = title; elSay.append(b); }
      const body = document.createTextNode(''); elSay.append(body); const i = document.createElement('i'); i.textContent = de ? '▼ Leertaste' : '▼ Space'; elSay.append(i);
      // Schreibmaschine: Buchstabe für Buchstabe in gleichmäßigem, kurzem Takt (reveal = ms je Zeichen, Standard 26)
      const full = String(text || '');
      if (reveal && full.length > 1) {
        let n = 0; const ms = reveal === true ? 26 : Math.max(12, Math.min(60, reveal)); i.style.visibility = 'hidden';
        sayFull = () => { clearInterval(sayTimer); sayTimer = null; sayFull = null; body.data = full; i.style.visibility = ''; };
        sayTimer = setInterval(() => { n += 1; body.data = full.slice(0, n); if (n >= full.length) sayFull(); }, ms);
      } else body.data = full;
      elSay.hidden = false; keys.clear(); pointer = null;
    }
    const closeSay = () => { if (sayFull) { sayFull(); return; } elSay.hidden = true; };
    elSay.addEventListener('pointerdown', e => { closeSay(); e.stopPropagation(); });
    function act(t) {
      t = t || facing(); if (!t) return false;
      keys.clear(); pointer = null;
      if (t.npc) { turnTo(t.npc.x, t.npc.y - 8); t.npc.face = t.npc.x < P.x ? 1 : -1; t.npc.dir = dirOf(P.x - t.npc.x, P.y - t.npc.y); if (opt.onTalk) opt.onTalk(t.npc); return true; }
      if (t.spot) { turnTo(t.spot.x, t.spot.y - 8); if (opt.onSpot) opt.onSpot(t.spot); return true; }
      if (t.x != null && t.y != null) turnTo(t.x, t.y);
      let info = lookText(t.obj);
      if (opt.texts) { const v = opt.texts(info.kind, Object.assign({ place: here, area: A }, info)); if (v === null) return false; if (v !== undefined) info = Object.assign({}, info, { text: v }); }
      if (!(opt.onRead && opt.onRead(info))) say(info.title, info.text || (de ? 'Hier steht nichts weiter.' : 'Nothing more to see.'));
      return true;
    }

    // ── moving between maps ──
    let cam = { x: 0, y: 0 }, fade = 0, pending = null;
    // Kamerafahrt (Gebietsbeschreibung beim ersten Betreten): Punkte in Pixeln, die Kamera gleitet in ganzen Pixeln von Punkt zu
    // Punkt und kehrt zum Spieler zurück; solange steht der Spieler still. camPan = { pts, i, t, ms, done }
    let camPan = null;
    const camFor = (x, y) => { const mw = A.w * T, mh = A.h * T; return { x: mw <= VW ? Math.round((mw - VW) / 2) : Math.max(0, Math.min(mw - VW, Math.round(x) - (VW >> 1))), y: mh <= VH ? Math.round((mh - VH) / 2) : Math.max(0, Math.min(mh - VH, Math.round(y) - 12 - (VH >> 1))) }; };
    const EDGE = 7;
    function leave(dir) {
      const to = A.exits[dir]; if (!to || pending) return false;
      if (opt.canEnter && !opt.canEnter(to, A.id)) return false;               // auch Kartenränder können gesperrt sein (Tagesabschnitte)
      const B = area(to), W = B.w * T, H = B.h * T;
      const spot = { N: [P.x, H - EDGE - 2], S: [P.x, EDGE + 6], W: [W - EDGE - 2, P.y], E: [EDGE + 2, P.y] }[dir];
      if (hitIn(B, spot[0], spot[1])) return false;
      pending = { to, x: spot[0], y: spot[1], edge: dir, from: A.id }; fade = 0.001; return true;
    }
    // ── Zwischenszene (Cutscene): Figuren laufen nach Skript, die Kamera fährt, der Spieler steuert nichts ──
    // Alles im festen 30-Hz-Takt und in ganzen Pixeln (Pixelart-Regel): Figuren gehen 2 px je Takt, die Kamera fährt mit
    // sanftem An- und Auslaufen, aber jeder Schritt ist ganzzahlig; Gebietswechsel mit einer 4×4-Bayer-Blende (keine Alpha-Blende).
    // Der Held ist die Figur 'rowan'. Figuren tragen ihre Karte; gezeichnet wird, wer auf der gerade gezeigten Karte steht.
    let cut = null, cutAcc = 0;
    const CUT_T = 1 / 30, CUT_ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], cutPats = {};
    const cellFree = (a, tx, ty) => tx >= 0 && ty >= 0 && tx < a.w && ty < a.h && !hitIn(a, tx * T + 8, ty * T + 12);
    const cellOf = (o) => [Math.floor(o.x / T), Math.floor((o.y - 4) / T)];
    const cutObj = (id) => !cut ? null : id === 'rowan' ? cut.me : cut.actors.get(id) || null;
    const objMap = (o) => o === cut.me ? (cut.home ? cut.home.map : A.id) : o.map;
    // Weg von Zelle zu Zelle (8 Richtungen, keine Ecken schneiden); unerreichbares Ziel: die erreichbare Zelle, die ihm am nächsten liegt
    function cutPath(a, from, to) {
      const W0 = a.w, H0 = a.h, idx = (x, y) => y * W0 + x, prev = new Int32Array(W0 * H0).fill(-2);
      const s = [Math.max(0, Math.min(W0 - 1, from[0])), Math.max(0, Math.min(H0 - 1, from[1]))], q = [idx(s[0], s[1])]; prev[q[0]] = -1;
      const goal = idx(to[0], to[1]); let best = q[0], bd = 1e9;
      for (let i = 0; i < q.length; i++) {
        const k = q[i], x = k % W0, y = (k - x) / W0, d = Math.abs(x - to[0]) + Math.abs(y - to[1]);
        if (d < bd) { bd = d; best = k; } if (k === goal) { best = k; break; }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W0 || ny >= H0) continue; const n = idx(nx, ny);
          if (prev[n] !== -2 || !cellFree(a, nx, ny)) continue;
          if (dx && dy && (!cellFree(a, x + dx, y) || !cellFree(a, x, y + dy))) continue;
          prev[n] = k; q.push(n);
        }
      }
      const out = []; for (let k = best; k >= 0 && k !== q[0]; k = prev[k]) out.unshift([(k % W0) * T + 8, Math.floor(k / W0) * T + 12]);
      return out;
    }
    // freie Zellen um einen Punkt, nach Gehweite geordnet (für Gruppen); besetzte Zellen (Leute der Karte, taken) zählen nicht
    function cutSpread(a, c, n, taken) {
      const busy = new Set(taken || []), K = (x, y) => x + ',' + y;
      for (const p of people) if (p.map === a.id) busy.add(K(Math.round((p.x - 8) / T), Math.round((p.y - 12) / T)));
      let s = c; if (!cellFree(a, s[0], s[1])) { ring: for (let r = 1; r < 10; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (cellFree(a, c[0] + dx, c[1] + dy)) { s = [c[0] + dx, c[1] + dy]; break ring; } }
      const out = [], seen = new Set([K(s[0], s[1])]), q = [s];
      for (let i = 0; i < q.length && out.length < n; i++) {
        const [x, y] = q[i]; if (!busy.has(K(x, y))) out.push([x, y]);
        for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const nx = x + dx, ny = y + dy, k = K(nx, ny); if (seen.has(k) || !cellFree(a, nx, ny)) continue; seen.add(k); q.push([nx, ny]); }
      }
      return out;
    }
    const cutVH = () => Math.max(40, Math.round(VH * (1 - (cut.inset || 0))));
    function cutCamWant(pt) {
      const mw = A.w * T, mh = A.h * T, vh = cutVH();
      return { x: mw <= VW ? Math.round((mw - VW) / 2) : Math.max(0, Math.min(mw - VW, Math.round(pt[0]) - (VW >> 1))),
        y: mh <= vh ? Math.round((mh - vh) / 2) : Math.max(0, Math.min(mh - vh, Math.round(pt[1]) - 12 - (vh >> 1))) };
    }
    // Kamera folgt einer Figur (camAt = Id, sonst dem Ankerpunkt cut.anchor, Standard Rowan; in der Campus-Tour Tavita). Spricht jemand,
    // der vom Anker aus nicht im Bild wäre, fährt sie zu ihm (Spielgestalter 8.12.2026: „die Kamera sollte zu Imara pannen, wenn sie
    // spricht“) und danach von selbst zurück. Ein fester Punkt (CAM auf eine Zelle) bleibt stehen, auch wenn jemand spricht.
    function cutCamPoint() {
      const t = cut.camAt; if (Array.isArray(t)) return t;
      const id = t || cut.anchor || 'rowan', o = cutObj(id) || cut.me, base = [o.x, o.y];
      // nur, wenn sie dem Anker folgt (nicht, wenn eine Szene sie auf eine bestimmte Figur gesetzt hat), und nicht zu jemandem, der
      // gerade aus dem Bild geht (Befund 8.12.2026: der abziehende Sebastian zog die Kamera beim Beschleunigen weit weg)
      const sp = cut.speaker && cut.speaker !== id && id === (cut.anchor || 'rowan') ? cutObj(cut.speaker) : null;
      if (sp && objMap(sp) === A.id && !(sp === cut.me && cut.hideMe)) {
        const w = cutCamWant(base), vh = cutVH(), out = (x, y) => x < w.x + 12 || x > w.x + VW - 12 || y - 30 < w.y || y + 4 > w.y + vh;
        const dst = sp.path && sp.path.length ? sp.path[sp.path.length - 1] : null;
        if (out(sp.x, sp.y) && !(dst && out(dst[0], dst[1]))) return [sp.x, sp.y];
      }
      return base;
    }
    function cutStepObj(o) {
      if (o.delay > 0) { o.delay--; o.moving = false; return; }
      if (!o.path || !o.path.length) { o.moving = false; return; }
      const [tx, ty] = o.path[0], sp = o.speed || 2, dx = tx - o.x, dy = ty - o.y;
      const mx = Math.sign(dx) * Math.min(Math.abs(dx), sp), my = Math.sign(dy) * Math.min(Math.abs(dy), sp);
      o.x += mx; o.y += my; o.moving = true; o.step = (o.step || 0) + 0.25;
      if (mx < 0) o.face = -1; else if (mx > 0) o.face = 1;
      if (mx || my) o.dir = dirOf(mx, my);
      if (o.x === tx && o.y === ty) { o.path.shift(); if (!o.path.length) { o.moving = false; if (o.endFace) setFace(o, o.endFace); } }
    }
    // Die gehenden Leute der Karte weiterschieben (siehe setPeople): Weg über cutPath, an jedem Punkt eine Pause, vor dem Spieler anhalten.
    function strollTick(dt, frozen) {
      for (const p of people) {
        if (!p.walk || p.map !== A.id) continue;
        p.moving = false;
        if (frozen) { footstep(p, 0); continue; }
        if (p.pause > 0) { p.pause -= dt; footstep(p, 0); continue; }
        const pts = p.walk.to || []; if (!pts.length) continue;
        if (!p.leg || !p.leg.length) {
          if (p.walk.mode === 'once' && p.wi >= pts.length) continue;
          const tgt = pts[Math.max(0, Math.min(pts.length - 1, p.wi))];
          p.leg = cutPath(A, cellOf(p), tgt);
          const m = p.walk.mode || 'loop';
          if (m === 'ping') { if (p.wi + p.wd >= pts.length || p.wi + p.wd < 0) p.wd = -p.wd; p.wi += p.wd; } else p.wi = m === 'once' ? p.wi + 1 : (p.wi + 1) % pts.length;
          if (!p.leg.length) { const pa = p.walk.pause || [1, 3]; p.pause = pa[0] + Math.random() * (pa[1] - pa[0]); continue; }
        }
        const [tx, ty] = p.leg[0], sp = (p.walk.speed || 30) * dt, dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, sp / d), nx = p.x + dx * k, ny = p.y + dy * k;
        if (Math.abs(P.x - nx) < 11 && Math.abs(P.y - ny) < 8 && p.map === A.id) { footstep(p, 0); continue; }   // der Spieler steht im Weg: warten
        p.x = nx; p.y = ny; p.moving = true; p.step = (p.step || 0) + dt * (4 + (p.walk.speed || 30) / 72 * 3.5);
        if (Math.abs(dx) > 0.01) p.face = dx < 0 ? -1 : 1;
        p.dir = dirOf(dx, dy, p.dir);
        if (Math.hypot(P.x - p.x, P.y - p.y) < 170) footstep(p, p.walk.speed > 45 ? 0.12 : 0.08); else p.stepHeard = -1;
        if (k >= 1) { p.x = tx; p.y = ty; p.leg.shift(); if (!p.leg.length) { const pa = p.walk.pause || [1, 3]; p.pause = pa[0] + Math.random() * (pa[1] - pa[0]); p.moving = false; } }
      }
    }
    // Schritte hörbar (Ton-Regel): ein leiser Schritt, sobald ein Fuß aufsetzt — im Laufzyklus 1-0-2-0 jedes zweite Bild
    // (linker und rechter Fuß vor). Drinnen härter (Holz, Fliesen), draußen weicher, der rechte Fuß etwas tiefer, dazu ein
    // Hauch Zufall, damit es nicht maschinell klingt. Figuren in Zwischensequenzen leiser und nur, solange sie im Bild sind.
    function footstep(o, vol) {
      if (!o.moving) { o.stepHeard = -1; return; }
      const n = Math.floor(o.step || 0);
      if (n === o.stepHeard) return;
      o.stepHeard = n;
      if (n & 1 || typeof sfx !== 'function') return;
      try { sfx('footstep', vol, { rate: (A.inside ? 1.12 : 0.9) * (n & 2 ? 0.93 : 1) * (0.96 + Math.random() * 0.08) }); } catch (e) {}
    }
    function cutTick() {
      for (const o of [cut.me, ...cut.actors.values()]) cutStepObj(o);
      P.x = cut.me.x; P.y = cut.me.y; P.face = cut.me.face; P.dir = cut.me.dir || 0; P.moving = !!cut.me.moving; P.step = cut.me.step || 0;
      if (!cut.hurry) footstep(P, 0.16);           // im Schnelldurchlauf stumm
      for (const o of cut.actors.values()) if (!cut.hurry && Math.abs(o.x - cam.x - VW / 2) < VW / 2 + 8 && Math.abs(o.y - cam.y - VH / 2) < VH / 2 + 16) footstep(o, 0.09); else o.stepHeard = -1;
      // Kamera: ganzzahlige Schritte, Tempo steigt an und fällt vor dem Ziel wieder ab
      const w = cutCamWant(cutCamPoint()), dx = w.x - cam.x, dy = w.y - cam.y, d = Math.hypot(dx, dy);
      if (cut.camSnap) { cam.x = w.x; cam.y = w.y; cut.camSnap = false; cut.camRun = 0; }
      else if (d > 0) {
        cut.camRun = (cut.camRun || 0) + 1;
        const v = Math.max(1, Math.min(cut.camMax || 5, Math.ceil(cut.camRun / 3), Math.ceil(d / 6)));
        let sx = Math.round(dx / d * v), sy = Math.round(dy / d * v); if (!sx && !sy) { if (Math.abs(dx) >= Math.abs(dy)) sx = Math.sign(dx); else sy = Math.sign(dy); }
        if (Math.abs(sx) > Math.abs(dx)) sx = dx; if (Math.abs(sy) > Math.abs(dy)) sy = dy;
        cam.x += sx; cam.y += sy;
      } else cut.camRun = 0;
      cut.camStill = cam.x === w.x && cam.y === w.y;
    }
    function cutFadeTick() {
      if (!cut.fadeDir) return;
      cut.fade = Math.max(0, Math.min(16, cut.fade + cut.fadeDir));
      if ((cut.fadeDir > 0 && cut.fade >= 16) || (cut.fadeDir < 0 && cut.fade <= 0)) { cut.fadeDir = 0; const r = cut.fadeRes; cut.fadeRes = null; if (r) r(); }
    }
    const cutMovers = () => [cut.me, ...cut.actors.values()].some(o => o.delay > 0 || (o.path && o.path.length));
    function cutCheck() { if (!cut.waits.length) return; const left = []; for (const w of cut.waits) { if (w.test()) w.res(); else left.push(w); } cut.waits = left; if (!cut.waits.length) cut.hurry = false; }
    function cutWait(test) { return new Promise(res => { if (!cut || test()) return res(); cut.waits.push({ test, res }); }); }
    function cutUpdate(dt) {
      cutAcc = Math.min(0.25, cutAcc + dt);
      while (cutAcc >= CUT_T) { cutAcc -= CUT_T; for (let i = 0; i < (cut.hurry ? 4 : 1); i++) cutTick(); cutFadeTick(); cutCheck(); }
      keys.clear(); pointer = null;
      if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) elArea.hidden = true; }
    }
    function cutFadeTo(v) { return new Promise(res => { if (!cut) return res(); if (cut.fade === v) return res(); const old = cut.fadeRes; cut.fadeDir = v > cut.fade ? 1 : -1; cut.fadeRes = () => { if (old) old(); res(); }; }); }
    function cutDrawFade() {
      if (!cut || !cut.fade) return;
      if (cut.fade >= 16) { g.fillStyle = '#0d0b14'; g.fillRect(0, 0, VW, VH); return; }
      let pat = cutPats[cut.fade];
      if (!pat) { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#0d0b14'; for (let i = 0; i < 16; i++) if (CUT_ORDER[i] < cut.fade) x.fillRect(i % 4, i >> 2, 1, 1); pat = cutPats[cut.fade] = g.createPattern(c, 'repeat'); }
      g.fillStyle = pat; g.fillRect(0, 0, VW, VH);
    }
    // Sprechende Figur: ein kleiner Pixel-Pfeil über dem Kopf, hüpft im Takt um ein Pixel (steps, kein weiches Pulsieren)
    function cutDrawSpeaker(time) {
      const o = cut && cut.speaker ? cutObj(cut.speaker) : null; if (!o || objMap(o) !== A.id || (o === cut.me && cut.hideMe)) return;
      const sh = o === cut.me ? hero : (typeof o.sprite === 'function' ? o.sprite() : o.sprite), h = figH(sh);
      const x = Math.round(o.x) - cam.x, y = Math.round(o.y) - h - 6 - cam.y + (Math.floor(time / 400) % 2);
      g.fillStyle = '#141020'; g.fillRect(x - 4, y - 1, 9, 4); g.fillRect(x - 3, y + 3, 7, 1); g.fillRect(x - 2, y + 4, 5, 1); g.fillRect(x - 1, y + 5, 3, 1);
      g.fillStyle = '#e8c170'; g.fillRect(x - 3, y, 7, 2); g.fillRect(x - 2, y + 2, 5, 1); g.fillRect(x - 1, y + 3, 3, 1); g.fillRect(x, y + 4, 1, 1);
    }
    function cutMake(a, mapId) {
      const at = a.at || [], m = at.length === 3 ? at[0] : mapId || A.id, tx = at.length === 3 ? at[1] : at[0], ty = at.length === 3 ? at[2] : at[1];
      const o = { id: a.id, name: a.name || '', sprite: a.sprite, map: m, x: (tx | 0) * T + 8, y: (ty | 0) * T + 12, face: 1, dir: 0, path: [], delay: 0, step: 0, moving: false };
      if (a.face) setFace(o, a.face); return o;
    }
    // Wege für mehrere Figuren: moves = [{ id, to: [tx, ty], face }] (id 'rowan' = Held); stagger: Takte Versatz je Figur
    function cutSend(moves, o) {
      o = o || {}; let i = 0;
      for (const mv of moves) {
        const ob = cutObj(mv.id); if (!ob) continue; const a = area(objMap(ob));
        if (ob.map && ob !== cut.me && ob.map !== A.id && !mv.anyMap) { ob.x = mv.to[0] * T + 8; ob.y = mv.to[1] * T + 12; continue; }
        ob.path = cutPath(a, cellOf(ob), mv.to); ob.delay = (o.stagger == null ? 2 : o.stagger) * i++ + (mv.delay || 0); ob.speed = mv.speed || o.speed || 2; ob.endFace = mv.face || 0;
      }
      const ids = moves.map(m => m.id);
      return cutWait(() => ids.every(id => { const ob = cutObj(id); return !ob || (!ob.delay && !(ob.path && ob.path.length)); }));
    }
    // eine Gruppe an einen Ort: der Erste (lead) genau auf `to`, die anderen auf freie Zellen um `around` (Standard: zwei Zellen darunter)
    function cutFormation(ids, to, o) {
      o = o || {}; const a = area(o.map || A.id), lead = o.lead === false ? null : ids[0], rest = lead ? ids.slice(1) : ids.slice();
      // Ziel der Leitung in einem Gebäude (gesperrte Zelle): die nächste freie Zelle. Sonst stünde sie dort fest und käme nie mehr
      // heraus (Befund 8.12.2026: Sebastian blieb im Trial Dome stecken, und die Kamera fuhr zu ihm, als er sprach).
      if (lead && !cellFree(a, to[0], to[1])) { ring: for (let r = 1; r < 10; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (cellFree(a, to[0] + dx, to[1] + dy)) { to = [to[0] + dx, to[1] + dy]; break ring; } }
      const around = o.around || [to[0], to[1] + 2], taken = lead ? [to[0] + ',' + to[1]] : [];
      const cells = cutSpread(a, around, rest.length, taken), moves = [];
      if (lead) moves.push({ id: lead, to });
      rest.forEach((id, i) => { const c = cells[i] || around; moves.push({ id, to: c, face: c[0] < to[0] ? 1 : c[0] > to[0] ? -1 : 0 }); });
      return moves;
    }
    // Gruppe mit Leitung vorn (o.front): die Leitung geht ihren Weg, die anderen fädeln an der nächsten Stelle dieses Wegs ein und gehen
    // ihn im Abstand o.gap (Takte, Standard 5) hinter ihr nach – so überholt niemand, auch nicht bei Umwegen. Am Ziel stellt sich die
    // Gruppe hinter der Leitung auf (o.around, wenn es hinter ihr liegt, sonst drei Zellen gegen die letzte Gehrichtung) und verlässt den
    // Weg dort, wo er ihrem Platz am nächsten kommt. Wer dabei weiter vorn startet, wartet, bis er an der Reihe ist.
    function cutGroupFront(ids, to, o) {
      const lo = cutObj(ids[0]), a = lo ? area(objMap(lo)) : null;
      if (!lo || a.id !== A.id) return cutSend(cutFormation(ids, to, o), o);
      const sp = o.speed || 2, per = T / sp, gap = o.gap == null ? 5 : o.gap, L0 = cellOf(lo);
      const lp = cutPath(a, L0, to), nodes = [L0].concat(lp.map(q => [(q[0] - 8) / T, (q[1] - 12) / T]));
      if (!lp.length) return cutSend(cutFormation(ids, to, o), o);
      const end = nodes[nodes.length - 1], back = nodes[Math.max(0, nodes.length - 5)], dx = end[0] - back[0], dy = end[1] - back[1], n = Math.hypot(dx, dy);
      const dv = n >= 1 ? [dx / n, dy / n] : null;
      let around = o.around || [end[0], end[1] + 2];
      if (dv && ((around[0] - end[0]) * dv[0] + (around[1] - end[1]) * dv[1]) > -1) around = [Math.round(end[0] - dv[0] * 3), Math.round(end[1] - dv[1] * 3)];
      const ch = (p, q) => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]));
      const fol = [];
      for (const id of ids.slice(1)) {
        const ob = cutObj(id); if (!ob) continue;
        if (ob.map && ob !== cut.me && ob.map !== A.id) continue;
        const c = cellOf(ob); let j = 0, bd = 1e9; nodes.forEach((q, k) => { const d = ch(q, c); if (d < bd) { bd = d; j = k; } });
        fol.push({ id, ob, c, j, bd });
      }
      fol.sort((x, y) => x.j - y.j || x.bd - y.bd);
      // Plätze: der Leitung am nächsten zuerst (wer vorn in der Reihe geht, steht auch vorn)
      const cells = cutSpread(a, around, fol.length, [end[0] + ',' + end[1]]).sort((p, q) => ch(p, end) - ch(q, end));
      lo.path = lp; lo.delay = 0; lo.speed = sp; lo.endFace = 0;
      fol.forEach((f, r) => {
        const tgt = cells[r] || around; let m = f.j, md = 1e9;
        for (let k = f.j; k < nodes.length; k++) { const d = ch(nodes[k], tgt); if (d < md) { md = d; m = k; } }
        const app = cutPath(a, f.c, nodes[f.j]), tail = cutPath(a, nodes[m], tgt);
        f.ob.path = app.concat(lp.slice(f.j, m), tail); f.ob.speed = sp; f.ob.endFace = tgt[0] < end[0] ? 1 : tgt[0] > end[0] ? -1 : 0;
        f.ob.delay = Math.max(0, Math.round(f.j * per + gap * (r + 1) - app.length * per));
      });
      const all = [ids[0]].concat(fol.map(f => f.id));
      return cutWait(() => all.every(id => { const ob = cutObj(id); return !ob || (!ob.delay && !(ob.path && ob.path.length)); }));
    }
    const cutApi = {
      // Beginn: { actors: [{ id, name, sprite (Canvas oder Funktion), at: [tx, ty] | [map, tx, ty], face }], inset: Anteil unten, den die Textbox verdeckt }
      cutscene(o) {
        if (!o) { if (!cut) return; const home = cut.home; cut.waits.forEach(w => w.res()); cut = null; if (home) { enter(home.map, false); P.x = home.x; P.y = home.y; } P.moving = false; return; }
        cut = { actors: new Map(), me: { id: 'rowan', x: Math.round(P.x), y: Math.round(P.y), face: P.face, dir: P.dir, path: [], delay: 0, step: 0 }, anchor: o.anchor || 'rowan', camAt: o.anchor || 'rowan', camSnap: !o.keepCam, inset: o.inset || 0, fade: 0, fadeDir: 0, waits: [], speaker: null, hideMe: false, home: null };
        keys.clear(); pointer = null; elSay.hidden = true;
        for (const a of o.actors || []) cut.actors.set(a.id, cutMake(a));
      },
      get cutActive() { return !!cut; },
      get cutBusy() { return !!cut && (cutMovers() || !cut.camStill || !!cut.fadeDir); },
      cutInset(v) { if (cut) cut.inset = v || 0; },
      cutAdd(list) { if (!cut) return; for (const a of list || []) cut.actors.set(a.id, cutMake(a, a.map)); },
      cutRemove(ids) { if (!cut) return; for (const id of [].concat(ids || [])) cut.actors.delete(id); },
      cutIds() { return cut ? [...cut.actors.keys()] : []; },
      cutSprite(id, sprite) { const o = cut && cut.actors.get(id); if (o) o.sprite = sprite; },
      // sofort hinstellen: list = [{ id, at: [tx, ty] | [map, tx, ty], face }]
      cutPlace(list) { if (!cut) return; for (const a of list || []) { const ob = cutObj(a.id); if (!ob) continue; if (ob !== cut.me) ob.over = !!a.over; const at = a.at; if (at.length === 3 && ob !== cut.me) ob.map = at[0]; const tx = at.length === 3 ? at[1] : at[0], ty = at.length === 3 ? at[2] : at[1]; ob.x = tx * T + 8; ob.y = ty * T + 12; ob.path = []; ob.delay = 0; if (a.face) setFace(ob, a.face); } if (cutObj('rowan')) { P.x = cut.me.x; P.y = cut.me.y; P.dir = cut.me.dir || 0; P.face = cut.me.face; } },
      cutWalk(moves, o) { return cut ? cutSend(moves, o) : Promise.resolve(); },
      // Gruppe gemeinsam gehen lassen: ids[0] führt (genau auf `to`), die übrigen verteilen sich um o.around; o.instant: sofort hinstellen
      cutGroup(ids, to, o) {
        if (!cut) return Promise.resolve(); o = o || {};
        const moves = cutFormation(ids, to, o);
        if (o.instant) { cutApi.cutPlace(moves.map(m => ({ id: m.id, at: o.map ? [o.map, m.to[0], m.to[1]] : m.to, face: m.face }))); return Promise.resolve(); }
        if (o.front && o.lead !== false) return cutGroupFront(ids, to, o);
        return cutSend(moves, o);
      },
      // Kamera: Ziel [tx, ty] (Zelle) oder Figuren-Id ('rowan' = folgt dem Helden); o.snap: sofort; o.max: Pixel je Takt (Standard 5)
      cutCam(t, o) {
        if (!cut) return Promise.resolve(); o = o || {};
        cut.camAt = Array.isArray(t) ? [t[0] * T + 8, t[1] * T + 12] : (t || cut.anchor || 'rowan'); cut.camMax = o.max || 5; cut.camRun = 0; cut.camStill = false; if (o.snap) cut.camSnap = true;
        return cutWait(() => cut.camStill);
      },
      cutFade(v) { return cutFadeTo(v ? 16 : 0); },
      // in ein anderes Gebiet: abblenden, Karte wechseln, Gruppe am Eingang (Kartenrand `from`, der `toward` am nächsten liegt) hinstellen, aufblenden
      async cutArea(map, o) {
        if (!cut) return; o = o || {}; if (o.dark) { cut.fade = 16; cut.fadeDir = 0; } else await cutFadeTo(16); cut.home = null; cut.hideMe = false;
        enter(map, o.announce !== false); const a = A, ids = o.ids || [];
        let at = o.at;
        if (!at && o.from) {
          const toward = o.toward || [a.w >> 1, a.h >> 1], edge = [];
          const E0 = { N: (i) => [i, 0], S: (i) => [i, a.h - 1], W: (i) => [0, i], E: (i) => [a.w - 1, i] }[o.from], n = o.from === 'N' || o.from === 'S' ? a.w : a.h;
          for (let i = 0; i < n; i++) { const c = E0(i); if (cellFree(a, c[0], c[1])) edge.push(c); }
          let best = null, bd = 1e9; for (const c of edge) { const p = cutPath(a, c, toward), e = p.length ? p[p.length - 1] : null; if (!e) continue; const miss = Math.abs((e[0] - 8) / T - toward[0]) + Math.abs((e[1] - 12) / T - toward[1]); const d = p.length + miss * 50; if (d < bd) { bd = d; best = c; } }
          const inward = { N: [0, 2], S: [0, -2], W: [2, 0], E: [-2, 0] }[o.from]; at = best ? [best[0] + inward[0], best[1] + inward[1]] : toward;
        }
        at = at || [a.w >> 1, a.h >> 1];
        const cells = cutSpread(a, at, ids.length);
        ids.forEach((id, i) => { const ob = cutObj(id); if (!ob) return; const c = cells[i] || at; if (ob !== cut.me) ob.map = map; ob.x = c[0] * T + 8; ob.y = c[1] * T + 12; ob.path = []; ob.delay = 0; });
        P.x = cut.me.x; P.y = cut.me.y; cut.camAt = o.cam ? [o.cam[0] * T + 8, o.cam[1] * T + 12] : (cut.anchor || 'rowan'); cut.camSnap = true;
        await new Promise(r => setTimeout(r, 60)); await cutFadeTo(0);
      },
      // nur hinschauen: anderes Gebiet zeigen (ohne Helden), Kamera von `from` nach `to`; cutLookBack kehrt zurück
      async cutLook(map, from, to, o) {
        if (!cut) return; o = o || {}; if (o.dark) { cut.fade = 16; cut.fadeDir = 0; } else await cutFadeTo(16);
        if (!cut.home) cut.home = { map: A.id, x: cut.me.x, y: cut.me.y };
        enter(map, o.announce !== false); cut.hideMe = true; cut.camAt = [from[0] * T + 8, from[1] * T + 12]; cut.camSnap = true;
        await new Promise(r => setTimeout(r, 60)); await cutFadeTo(0);
        if (to) { cut.camAt = [to[0] * T + 8, to[1] * T + 12]; cut.camMax = o.max || 2; cut.camRun = 0; cut.camStill = false; await cutWait(() => cut.camStill); }
      },
      async cutLookBack() {
        if (!cut || !cut.home) return; await cutFadeTo(16); const h = cut.home; cut.home = null; cut.hideMe = false;
        enter(h.map, false); cut.me.x = h.x; cut.me.y = h.y; P.x = h.x; P.y = h.y; cut.camAt = cut.anchor || 'rowan'; cut.camSnap = true;
        await new Promise(r => setTimeout(r, 60)); await cutFadeTo(0);
      },
      cutSpeaker(id) { if (cut) cut.speaker = id && cutObj(id) ? id : null; },
      // Ankerpunkt der Kamera (Figur, der sie folgt, wenn nichts anderes gezeigt wird); folgt sie gerade einer Figur, wechselt sie mit
      cutAnchor(id) { if (!cut) return; cut.anchor = id || 'rowan'; if (!Array.isArray(cut.camAt)) { cut.camAt = cut.anchor; cut.camRun = 0; cut.camStill = false; } },
      cutFace(id, f) { const o = cutObj(id); if (o) { setFace(o, f); if (o === cut.me) { P.face = o.face; P.dir = o.dir || 0; } } },
      // Hinsehen (Spielgestalter 8.12.2026: „Wird ein Gebäude oder Ort eingeführt, sollen die NPCs ihn auch ansehen“): alle
      // stehenden Figuren der Szene auf dieser Karte drehen sich zu t = [tx, ty] (Zelle) oder zu einer Figur (Id); t leer = zur
      // Kamera-Ankerfigur (in der Tour Tavita), die selbst zur Mitte der Gruppe sieht. Helden-Charsets nehmen genau die Ansicht
      // (acht Richtungen), einfache Sprites spiegeln nur nach rechts/links. Gehende behalten ihre Laufrichtung.
      cutGaze(t) {
        if (!cut) return; const here = A.id, all = [cut.me, ...cut.actors.values()].filter(o => objMap(o) === here && !(o.path && o.path.length) && !o.delay);
        let tx, ty, src = null;
        if (Array.isArray(t)) { tx = t[0] * T + 8; ty = t[1] * T + 8; }
        else { src = cutObj(t || cut.anchor || 'rowan'); if (!src || objMap(src) !== here) return; tx = src.x; ty = src.y - 8; }
        for (const o of all) { if (o === src) continue; const d = dirOf(tx - o.x, ty - (o.y - 8)); o.dir = d; o.face = dirFace(d, o.face); }
        if (src && !t) { const rest = all.filter(o => o !== src); if (rest.length) { const cx = rest.reduce((a, o) => a + o.x, 0) / rest.length, cy = rest.reduce((a, o) => a + o.y, 0) / rest.length; src.dir = dirOf(cx - src.x, cy - src.y); src.face = dirFace(src.dir, src.face); } }
        if (cut.actors && cutObj('rowan')) { P.dir = cut.me.dir || 0; P.face = cut.me.face; }
      },
      cutDir(id) { const o = cutObj(id); return o ? o.dir || 0 : null; },   // Blickrichtung 0–7 (S SE E NE N NW W SW)
      cutWhere(id) { const o = cutObj(id); return o ? [objMap(o), Math.round((o.x - 8) / T), Math.round((o.y - 12) / T)] : null; },
      // steht die Figur der Zwischenszene noch im Bild? (Abschied bei Zeitschwelle, _tail.html farewellWalk: gehen, bis sie draußen ist)
      cutSeen(id) { const o = cutObj(id); if (!o || objMap(o) !== A.id) return false; const x = o.x - cam.x, y = o.y - cam.y; return x > -10 && x < VW + 10 && y > -2 && y - 34 < VH; },
      // Leertaste während einer Fahrt: alles läuft viermal so schnell (nicht die Blenden)
      cutHurry() { if (cut && (cutMovers() || !cut.camStill)) cut.hurry = true; },
      // alles sofort ans Ziel (bevor die Karte verborgen wird, sonst warten die Versprechen auf Takte, die nicht kommen)
      cutFinish() {
        if (!cut) return;
        for (const o of [cut.me, ...cut.actors.values()]) { if (o.path && o.path.length) { const e = o.path[o.path.length - 1]; o.x = e[0]; o.y = e[1]; if (o.endFace) setFace(o, o.endFace); } o.path = []; o.delay = 0; o.moving = false; }
        P.x = cut.me.x; P.y = cut.me.y; P.dir = cut.me.dir || 0; P.face = cut.me.face; P.moving = false; const w = cutCamWant(cutCamPoint()); cam.x = w.x; cam.y = w.y; cut.camStill = true;
        if (cut.fadeDir) { cut.fade = cut.fadeDir > 0 ? 16 : 0; cut.fadeDir = 0; const r = cut.fadeRes; cut.fadeRes = null; if (r) r(); }
        cutCheck(); cut.waits.forEach(w => w.res()); cut.waits = []; cut.hurry = false;
      },
    };
    function update(dt) {
      if (cut) { cutUpdate(dt); return; }
      strollTick(dt, paused || !elSay.hidden || !!pending || !!camPan || !!(opt.canAct && !opt.canAct()));
      if (pending) {
        fade += dt * 4;
        if (pending.to && !sheetsReady(pending.to) && fade >= 1) fade = 1;   // die Blätter der nächsten Karte laden noch: das Bild bleibt so lange zu
        else if (fade >= 1 && pending.to) { enter(pending.to, undefined, pending.edge ? { edge: pending.edge, from: pending.from } : null); P.x = pending.x; P.y = pending.y; pending.to = null; }
        if (fade >= 2) { pending = null; fade = 0; }
      }
      if (camPan) {
        camPan.t += dt * 1000;
        if (camPan.hold > 0) { camPan.hold -= dt * 1000; if (camPan.hold > 0) { keys.clear(); pointer = null; P.moving = false; return; } camPan.t = 0; }
        const pts = camPan.pts, ms = camPan.msAt(camPan.i), k = Math.min(1, camPan.t / ms), a = pts[camPan.i], b = pts[Math.min(pts.length - 1, camPan.i + 1)];
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;   // sanft an- und auslaufen, gerundet auf ganze Pixel
        const c = camFor(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e); cam.x = c.x; cam.y = c.y;
        if (k >= 1) { camPan.i++; camPan.t = 0; if (camPan.i >= pts.length - 1) { const d = camPan.done; camPan = null; if (d) d(); } else camPan.hold = camPan.holdMs; }
        keys.clear(); pointer = null; P.moving = false;
        return;
      }
      let dx = 0, dy = 0;
      const frozen = paused || locked || !elSay.hidden || (opt.canAct && !opt.canAct());
      if (!frozen) {
        if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
        if (keys.has('arrowright') || keys.has('d')) dx += 1;
        if (keys.has('arrowup') || keys.has('w')) dy -= 1;
        if (keys.has('arrowdown') || keys.has('s')) dy += 1;
      } else { keys.clear(); pointer = null; }
      let run = keys.has('shift');
      if (!dx && !dy && pointer) {
        const px = pointer.x - (P.x - cam.x), py = pointer.y - (P.y - 8 - cam.y), d = Math.hypot(px, py);
        if (d > 10) { dx = px / d; dy = py / d; run = d > Math.min(VW, VH) * 0.3; }
        if (tapAt && near(tapAt)) { const t = tapAt; tapAt = null; act(t); return; }
      }
      const len = Math.hypot(dx, dy) || 1, sp = (run ? 132 : 72) * dt;
      const mx = dx / len * sp, my = dy / len * sp;
      P.moving = false;
      if (dx || dy) { P.fx = dx / len; P.fy = dy / len; }
      if (!pending || !pending.to) {
        if (mx && !hit(P.x + mx, P.y)) { P.x += mx; P.moving = true; }
        if (my && !hit(P.x, P.y + my)) { P.y += my; P.moving = true; }
        if (!pending && A.inside && A.out && dy > 0 && P.y > A.h * T - 5 && (!opt.canEnter || opt.canEnter(A.out[0], A.id))) { const o = cameBy[A.id] && cameBy[A.id][0] === A.out[0] ? cameBy[A.id] : A.out; pending = { to: A.out[0], x: o[1] * T + 8, y: o[2] * T + 12 }; fade = 0.001; }   // hinaus durch die Tür, durch die man kam (Räume mit zwei Türen)
        if (!pending && (dx || dy)) {
          const fx = P.x / T, fy = (P.y - 4) / T, cx = Math.floor(fx), cy = Math.floor(fy);
          for (const d of A.doors) if ((d[5] != null ? Math.hypot(P.x - d[5], P.y - 3 - d[6]) < 15 : (cx === d[0] && cy === d[1] && (fx - cx - 0.5) * d[3] + (fy - cy - 0.5) * d[4] > 0.1)) && dx * d[3] + dy * d[4] > 0.3 && (!opt.canEnter || opt.canEnter(d[2], A.id))) { const B = area(d[2]); cameBy[d[2]] = [A.id, d[0], d[1]]; pending = { to: d[2], x: B.spawn[0] * T, y: B.spawn[1] * T + 10 }; fade = 0.001; break; }
        }
        if (!pending && !A.inside) {
          if (P.x < EDGE && dx < 0) leave('W'); else if (P.x > A.w * T - EDGE && dx > 0) leave('E');
          else if (P.y < EDGE + 5 && dy < 0) leave('N'); else if (P.y > A.h * T - EDGE + 3 && dy > 0) leave('S');
        }
      }
      // Diagonal stehen bleiben: lässt man zwei Tasten fast gleichzeitig los (bis 0,12 s Abstand), bleibt die schräge Ansicht
      if (dx || dy) { P.dir = dirOf(dx, dy, pointer && !keys.size ? P.dir : null); P.face = dirFace(P.dir, P.face);
        if (dx && dy) { P.diag = P.dir; P.diagT = 0.12; } else if (P.diagT > 0) P.diagT -= dt; }
      else if (P.diagT > 0) { P.dir = P.diag; P.face = dirFace(P.dir, P.face); P.diagT = 0; }
      P.step = P.moving ? P.step + dt * (run ? 11 : 7) : 0;
      footstep(P, run ? 0.2 : 0.16);
      if (P.moving && followers.length) { const l = trail[0]; if (!l || Math.abs(l[0] - P.x) + Math.abs(l[1] - P.y) >= 2) { trail.unshift([P.x, P.y]); if (trail.length > 40 + followers.length * 12) trail.pop(); } }
      const mw = A.w * T, mh = A.h * T;
      // Kamera aus der GERUNDETEN Spielerposition: so steht der Spieler pixelfest und die Welt scrollt in ganzen Pixeln (sonst springt
      // die Figur bei ungerader Bildbreite oder Sprite-Breite bei jedem Schritt zwischen zwei Pixeln hin und her)
      cam.x = mw <= VW ? Math.round((mw - VW) / 2) : Math.max(0, Math.min(mw - VW, Math.round(P.x) - (VW >> 1)));
      cam.y = mh <= VH ? Math.round((mh - VH) / 2) : Math.max(0, Math.min(mh - VH, Math.round(P.y) - 12 - (VH >> 1)));
      if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) elArea.hidden = true; }
    }
    function whereAmI() {
      let best = null, bd = 6 * 6;
      for (const p of A.places) { const d = (p.x - P.x / T) ** 2 + (p.y - P.y / T) ** 2; if (d < bd) { bd = d; best = p; } }
      if (A.inside && !best && A.places.length) { let d0 = 1e9; for (const p of A.places) { const d = (p.x - P.x / T) ** 2 + (p.y - P.y / T) ** 2; if (d < d0) { d0 = d; best = p; } } }
      if (best !== here) { here = best; if (opt.onPlace) opt.onPlace(best || null, A); }
    }

    // ── drawing ──
    function drawGround(frame, time) {
      const x0 = Math.floor(cam.x / T), y0 = Math.floor(cam.y / T), x1 = x0 + Math.ceil(VW / T) + 1, y1 = y0 + Math.ceil(VH / T) + 1;
      // Die Fähre fährt (Bug unten): die See selbst zieht nach oben vorbei, im Takt des Kielwassers (map-anim.js, 83 ms je Pixel).
      // Rund um den Rumpf liegt nur tiefes Wasser, das Deck verdeckt der Rumpf: also nur die volle Wasserkachel, um ganze Pixel
      // versetzt; nach zwei Kacheln (32 px) steht das Muster wieder am Anfang. Stumm: Dauerlauf wie das Kielwasser.
      if (D.maps[A.id] && D.maps[A.id].ship) {
        const deep = D.terrains.indexOf('deep'), rows = rowsOf[deep], row = rows[frame % rows.length], off = Math.floor((time || 0) / 83) % (2 * T);
        for (let y = y0 - 1; y <= y1 + 3; y++) for (let x = x0; x <= x1 + 1; x++)
          g.drawImage(gCur, (16 + (x & 1) + 2 * (y & 1)) * T, row * T, T, T, x * T - 8 - cam.x, y * T - 8 - cam.y - off, T, T);
        return;
      }
      for (let y = y0; y <= y1 + 1; y++) for (let x = x0; x <= x1 + 1; x++) {
        const a = tv(x - 1, y - 1), b = tv(x, y - 1), c = tv(x - 1, y), d = tv(x, y);
        const lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d), px = x * T - 8 - cam.x, py = y * T - 8 - cam.y;
        for (let t = lo; t <= hi; t++) {
          if (t !== lo && t !== a && t !== b && t !== c && t !== d) continue;
          const m = (a >= t) | (b >= t) << 1 | (c >= t) << 2 | (d >= t) << 3;
          const rows = rowsOf[t], row = rows[frame % rows.length], col = m === 15 ? 16 + (x & 1) + 2 * (y & 1) : m;
          g.drawImage(gCur, col * T, row * T, T, T, px, py, T, T);
        }
      }
      for (let y = Math.max(0, y0); y <= Math.min(A.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(A.w - 1, x1); x++) {
        let k = A.deco[y * A.w + x]; if (!k) continue;
        if (D.anim[k]) k += frame % D.anim[k];
        g.drawImage(gCur, (k % COLS) * T, Math.floor(k / COLS) * T, T, T, x * T - cam.x, y * T - cam.y, T, T);
      }
    }
    // Neben einem Möbelstück in Innenräumen (Spielgestalter 8.12.2026, Sitzsack: „schlechtes Layering“): Viele Stücke sind breiter
    // als ihre Stellfläche (Sitzsack 24 px auf einer Zelle, Betten, Sofas) und ragen ein paar Pixel in die Nachbarzelle. Wer dort steht,
    // in einer Zeile der Stellfläche, steht NEBEN dem Stück, nicht dahinter: Die Figur wird nach ihm gemalt. Draußen (Bäume, Häuser mit
    // schräger Front, Trommel) bleibt alles bei frontY.
    const beside = (o, m, f) => { if (!A.inside || m[9] != null || DRUM[o[0]]) return false;
      const fw = Math.max(1, m[4]), fd = Math.max(1, m[5]), xl = Math.floor(o[1] / T) - ((fw - 1) >> 1), row = Math.floor((o[2] - 1) / T), fx = Math.floor(f.x / T), fy = Math.floor(f.y / T);
      return fy <= row && fy > row - fd && (fx < xl || fx >= xl + fw); };
    // Sitz auf der eigenen Zelle (Stuhl, Hocker, Bank, höchstens 2×1 Zellen): Die Figur wird NACH ihm gemalt – wer sitzt, erscheint vor
    // bzw. auf dem Hocker statt dahinter (tools/mapgen/verify_figures.py SEATS misst genauso).
    const SEAT_RE = /chair|stool|bench|pew|ywing|yclub|ybean|xbean|sofa|couch|deckchair/;
    const onSeat = (o, m, f) => { if (m[4] > 2 || m[5] > 1 || m[9] != null || !SEAT_RE.test(D.names[o[0]] || '')) return false;
      const fw = Math.max(1, m[4]), xl = Math.floor(o[1] / T) - ((fw - 1) >> 1), fx = Math.floor(f.x / T);
      return Math.floor((o[2] - 1) / T) === Math.floor(f.y / T) && fx >= xl && fx < xl + fw; };
    const frontY = (o, px) => { const d = DRUM[o[0]]; if (d) { const u = (px - o[1]) / d[1]; return Math.abs(u) >= 1 ? -1e9 : o[2] - OMf(o[0])[3] + d[0] + d[3] + d[2] * Math.sqrt(1 - u * u); }   // Trommel: vordere Ellipse
      const m = OMf(o[0]); return m[9] == null ? o[2] : o[2] - Math.min(m[10], Math.abs(px - (o[1] + m[9]))); };
    // Farbton der Animationen: 0 Tag oder heller Raum, 1 Dämmerung, 2 Nacht oder dunkler Raum; Wind nur im Freien und an Deck
    const animTone = () => litRoom() ? (roomDark ? 2 : 0) : shownPhase >= 4 ? 2 : shownPhase === 3 ? 1 : 0;
    const animWindy = () => !A.inside || !litRoom();
    // Laufzeit-Sprites (eigene Leinwand in m[11], z. B. das Buddy-Deck-Regal) in Räumen ohne Licht: Farbe für Farbe dieselbe Umfärbung wie
    // die Raumblätter (tools/mapgen/indoor.py shade, ohne Glas/Feuer). Zwischengespeichert je Leinwand und Fassung; zeichnet der Wirt die
    // Leinwand neu, zählt er canvas.ppVer hoch.
    const darkCache = new WeakMap();
    function darkCv(cv) {
      if (!roomDark || !cv || !cv.getContext || (oVar !== 'in_dusk' && oVar !== 'in_night')) return cv;
      let c = darkCache.get(cv); if (!c) darkCache.set(cv, c = {});
      const ver = cv.ppVer || 0, e = c[oVar]; if (e && e.ver === ver) return e.cv;
      const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height;
      const ox = out.getContext('2d'); ox.drawImage(cv, 0, 0);
      try {
        const d = ox.getImageData(0, 0, out.width, out.height), a = d.data, dusk = oVar === 'in_dusk', cl = v => Math.max(0, Math.min(255, v | 0));
        for (let i = 0; i < a.length; i += 4) {
          if (!a[i + 3]) continue; const r = a[i], gg = a[i + 1], b = a[i + 2];
          if (dusk) { a[i] = cl(r * 0.78 + 14); a[i + 1] = cl(gg * 0.66 + 8); a[i + 2] = cl(b * 0.66 + 22); }
          else { a[i] = cl(r * 0.30 + 5); a[i + 1] = cl(gg * 0.36 + 9); a[i + 2] = cl(b * 0.52 + 26); }
        }
        ox.putImageData(d, 0, 0);
      } catch (x) { return cv; }
      c[oVar] = { ver, cv: out }; return out;
    }
    // Meta-Zeile eines Sprites ohne seine Schattenzeilen unter der Fußlinie (m[12]): für die Animationen, die vom Fuß aus rechnen
    const bodyMetas = new WeakMap();
    const bodyMeta = m => { let b = bodyMetas.get(m); if (!b) { b = m.slice(); b[3] = m[3] - (m[12] | 0); b[12] = 0; bodyMetas.set(m, b); } return b; };
    function drawObj(o) {
      const m = OMf(o[0]), s = m[11], img = typeof s === 'number' ? (OMp && !OMp[o[0]] ? oDay : oCur)[s] : darkCv(s);   // m[11]: number of the sprite's sheet, or its own picture (things added at runtime)
      if (!img) return;
      // m[12]: Schattenzeilen UNTER der Fußlinie (nur morgens: die Sonne wirft die Schatten bildabwärts, der Sprite ist dann um so
      // viele Zeilen höher als nachmittags; tools/mapgen/sheets.py). Die Fußlinie des Sprites gehört auf o[2] – ohne den Abzug stand
      // morgens alles mit solchem Schatten (Duelltische samt Spielern, Sonnenschirme, Fahnen, Felsbrocken …) bis zu 22 px zu hoch,
      // also über seiner eigenen Sperre und in der Tiefenordnung vor Figuren, die sichtbar davor standen (Spielgestalter 14.12.2026).
      const dn = m[12] | 0;
      g.drawImage(img, m[0], m[1], m[2], m[3], o[1] - m[8] - cam.x, o[2] - m[3] + dn - cam.y, m[2], m[3]);
      if (AN && AN.has(o[0])) AN.obj(g, o, dn ? bodyMeta(m) : m, img, cam, animT, animTone(), animWindy());   // Uhrzeiger, Rauch und Dampf des Objekts in seiner Tiefenordnung
    }
    // Schlagschatten eines Sprites (m[13] = [x, y, b, h, dx, dy], tools/mapgen/sheets.py): Das lose Raster, das die Sonne auf den
    // Boden wirft, liegt als eigenes Bild auf dem Blatt und wird VOR allen Figuren und stehenden Dingen gemalt. Früher steckte es
    // im Sprite: Stand eine Figur im Schatten eines Hauses, dessen Fuß tiefer lag, wurde das Raster über sie gemalt und sie sah wie
    // ein Darstellungsfehler aus (Spielgestalter-Kritik 14.12.2026). Schatten liegen auf dem Boden, nie auf Figuren oder Dingen davor.
    function drawShadow(o, g2) {
      const m = OMf(o[0]), q = m[13]; if (!q || roomDark || litRoom()) return;   // Räume ohne Licht (…_in_dusk/night): Blätter ohne Schattenbilder; in Innenräumen scheint keine Sonne: Kisten, Fässer, Pflanzkübel (Außen-Sprites, die auch drinnen stehen) werfen dort keinen Schlagschatten (an Deck der Fähre schon)
      const s = m[11], img = typeof s === 'number' ? (OMp && !OMp[o[0]] ? oDay : oCur)[s] : null; if (!img) return;
      (g2 || g).drawImage(img, q[0], q[1], q[2], q[3], o[1] - m[8] + q[4] - cam.x, o[2] - m[3] + (m[12] | 0) + q[5] - cam.y, q[2], q[3]);
    }
    // Schlagschatten auf hellem Boden (Pflaster, Sand): Das 1:1-Raster in der dunklen Schattenfarbe ist dort ein hartes Schachbrett,
    // das beim Laufen flimmert. Die Schatten werden erst auf eine eigene Ebene gemalt; über hellen Bodenkacheln bekommt das Raster
    // den dunkleren Ton dieser Kachel (world.json softShade, aus der Palette, phases.py) – gleiches Raster, harte Pixel, kein Alpha.
    let shCv = null, shG = null;
    function drawShadows(r0, r1, xa, xb) {
      const soft = D.softShade && !A.inside && shownPhase <= 3 ? D.softShade[shownPhase === 3 ? 1 : 0] : null;
      if (!soft) { for (let r = r0; r <= r1; r++) for (const o of A.rows[r]) if (OMf(o[0])[13] && o[1] > xa && o[1] < xb) drawShadow(o); return; }
      if (!shCv || shCv.width !== VW || shCv.height !== VH) { shCv = document.createElement('canvas'); shCv.width = VW; shCv.height = VH; shG = shCv.getContext('2d'); shG.imageSmoothingEnabled = false; }
      shG.globalCompositeOperation = 'source-over'; shG.clearRect(0, 0, VW, VH);
      let any = false;
      for (let r = r0; r <= r1; r++) for (const o of A.rows[r]) if (OMf(o[0])[13] && o[1] > xa && o[1] < xb) { drawShadow(o, shG); any = true; }
      if (!any) return;
      shG.globalCompositeOperation = 'source-atop';
      const x0 = Math.max(0, Math.floor(cam.x / T)), y0 = Math.max(0, Math.floor(cam.y / T)), x1 = Math.min(A.w - 1, Math.floor((cam.x + VW) / T)), y1 = Math.min(A.h - 1, Math.floor((cam.y + VH) / T));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const k = A.deco[y * A.w + x], dv = k ? soft.d[k] : undefined, tone = dv !== undefined ? dv : soft.t[A.terr[y * A.w + x]];
        if (tone) { shG.fillStyle = tone; shG.fillRect(x * T - cam.x, y * T - cam.y, T, T); }
      }
      g.drawImage(shCv, 0, 0);
    }
    // Breite einer Figur: Charset (ppDirs Ansichten nebeneinander, je ppFW breit), eigener Sprite (ppNative) oder altes 18×22-Raster
    const figW = (sh) => sh && sh.ppDirs ? sh.ppFW : sh && sh.ppNative ? sh.width : 18;
    const figH = (sh) => sh && sh.ppNative ? sh.height / (sh.ppRows || 1) : 22;   // Höhe eines Bildes (Charset: eine Zeile)
    // Laufbild: Charset mit Laufphasen im Zyklus linker Fuß – Stand – rechter Fuß – Stand (step zählt ~7 Schritte/s, rennend 11),
    // sonst wie bisher abwechselnd 0/1 (1 px Wippen)
    const WALK = [1, 0, 2, 0];
    const walkFrame = (sh, moving, step) => !moving ? 0 : sh && sh.ppRows > 1 ? WALK[Math.floor(step || 0) & 3] : Math.floor(step || 0) % 2;
    function drawFigure(sheet, frame, wx, wy, face, dir) {
      wx = Math.round(wx); wy = Math.round(wy);   // erst die Weltposition auf ganze Pixel, dann versetzen (Breite und Kamera sind ganzzahlig)
      const x = wx - 9 - cam.x, y = wy - 21 - cam.y;
      g.fillStyle = '#141020'; for (let i = -5; i <= 5; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0 && Math.abs(i) < 6 - j * 2) g.fillRect(Math.round(wx - cam.x) + i, Math.round(wy - cam.y) + j, 1, 1);
      // Charset: die Ansicht der Blickrichtung (kein Spiegeln: jede Richtung ist eigens gezeichnet). Mit Laufphasen (ppRows = 3:
      // Zeile 0 Stand, 1 linker Fuß vor, 2 rechter Fuß vor; das Wippen steckt in den Bildern) ist frame die Zeile, sonst 1 px Wippen.
      if (sheet.ppDirs) {
        const w = sheet.ppFW, rows = sheet.ppRows || 1, h = sheet.height / rows, k = ((dir | 0) % sheet.ppDirs + sheet.ppDirs) % sheet.ppDirs;
        const r = rows > 1 ? Math.min(rows - 1, frame | 0) : 0, bob = rows > 1 ? 0 : (frame ? 1 : 0);
        g.drawImage(sheet, k * w, r * h, w, h, wx - (w >> 1) - cam.x, wy - h + 1 - cam.y + bob, w, h); return;
      }
      if (sheet.ppNative) { const w = sheet.width, h = sheet.height, nx = wx - (w >> 1) - cam.x, ny = wy - h + 1 - cam.y + (frame ? 1 : 0); if (face < 0) { g.save(); g.translate(nx + w, ny); g.scale(-1, 1); g.drawImage(sheet, 0, 0); g.restore(); } else g.drawImage(sheet, nx, ny); return; }
      const sx = sheet.width >= 36 ? frame * 18 : 0, oy = sheet.width >= 36 ? 0 : frame;
      if (face < 0) { g.save(); g.translate(x + 18, y + oy); g.scale(-1, 1); g.drawImage(sheet, sx, 0, 18, 22, 0, 0, 18, 22); g.restore(); }
      else g.drawImage(sheet, sx, 0, 18, 22, x, y + oy, 18, 22);
    }
    let noFigs = false;   // backdrop(): nur Boden und Dinge, ohne Figuren und Markierungen
    function draw(time) {
      const frame = Math.floor(time / 380); animT = time;
      g.fillStyle = A.inside ? '#0e0c16' : '#1b2a5c'; g.fillRect(0, 0, VW, VH);
      drawGround(frame, time);
      const r0 = Math.max(0, Math.floor(cam.y / T) - 1), r1 = Math.min(A.h, Math.floor((cam.y + VH) / T) + 30), xa = cam.x - 330, xb = cam.x + VW + 330;
      for (let r = r0; r <= r1; r++) for (const o of A.rows[r]) if (OMf(o[0])[6] && o[1] > xa && o[1] < xb && (o[0] !== glowIdx || (shownPhase >= 3 && !A.inside))) drawObj(o);   // Lichtkreise der Laternen nur abends und nachts
      drawShadows(r0, r1, xa, xb);   // Schlagschatten: auf dem Boden, unter allem, was steht
      if (AN) AN.flat(g, VW, VH, cam, time, animTone());   // Kielwasser und Bugwelle der Fähre: über dem Wasser, unter den Figuren
      // the figures (player and people) among the standing things. A figure is drawn after everything that stands behind it and
      // touches it on screen; whatever stands in front of it but had to be drawn earlier (the drawing order of the things follows
      // their lowest point, which is wrong beside a building whose front runs diagonally) is drawn again inside the figure's box.
      const figs = cut && cut.hideMe ? [] : [{ y: P.y, x: P.x, me: true, sheet: hero }], overFigs = [];   // over: vor allem (z. B. auf einem Sims)
      for (const p of people) if (p.map === A.id) figs.push({ y: p.y, x: p.x, p, sheet: p.sprite });
      if (cut) for (const o of cut.actors.values()) if (o.map === A.id && !o.hidden) { const sh = typeof o.sprite === 'function' ? o.sprite() : o.sprite; if (sh) (o.over ? overFigs : figs).push({ y: o.y, x: o.x, p: o, cut: true, sheet: sh }); }
      // Follower stehen eine feste Wegstrecke hinter dem Spieler auf seiner Spur (zwischen den Spurpunkten genau eingepasst):
      // so laufen sie so gleichmäßig wie er. Früher sprangen sie von Spurpunkt zu Spurpunkt und zitterten gegen den pixelfesten Spieler.
      const along = (dist) => { let px = P.x, py = P.y, left = dist; for (const t of trail) { const d = Math.hypot(t[0] - px, t[1] - py); if (d >= left && d > 0) { const k = left / d; return [px + (t[0] - px) * k, py + (t[1] - py) * k]; } left -= d; px = t[0]; py = t[1]; } return trail.length ? [px, py] : null; };
      if (!cut) followers.forEach((f, i) => { const t = along(20 * (i + 1)) || [P.x, P.y - 1]; { const dx = t[0] - f.x, dy = t[1] - f.y; if (f.dir == null) f.dir = P.dir || 0; else if (Math.abs(dx) + Math.abs(dy) > 0.2) f.dir = dirOf(dx, dy, f.dir); }   // Charset: schaut, wohin er geht
        f.x = t[0]; f.y = t[1]; f.face = t[0] < P.x - 1 ? 1 : t[0] > P.x + 1 ? -1 : P.face; figs.push({ y: f.y - 0.01, x: f.x, p: f, walk: true, sheet: f.sprite }); });
      if (noFigs) figs.length = 0;
      figs.sort((a, b) => a.y - b.y);
      const drawFig = f => f.cut ? drawFigure(f.sheet, walkFrame(f.sheet, f.p.moving, f.p.step), f.p.x, f.p.y, f.p.face, f.p.dir) : f.me ? drawFigure(hero, walkFrame(hero, P.moving, P.step), P.x, P.y, P.face, P.dir) : drawFigure(f.p.sprite, f.walk ? (P.moving ? Math.floor(P.step + 1) % 2 : 0) : f.p.walk ? walkFrame(f.p.sprite, f.p.moving, f.p.step) : Math.floor(time / 600 + f.p.x) % 6 === 0 ? 1 : 0, f.p.x, f.p.y, f.p.face, f.p.dir);
      const list = [];
      const lowL = [], highL = [];   // Ebene eines Karten-Ereignisses (o[4]): 'b' unter allem (man läuft darüber), 'a' über allem (man läuft darunter)
      for (let r = r0; r <= r1; r++) for (const o of A.rows[r]) if (!OMf(o[0])[6] && o[1] > xa && o[1] < xb) { if (o[4] === 'b') lowL.push(o); else if (o[4] === 'a') highL.push(o); else list.push(o); }
      let floor = 0;
      for (const f of figs) {
        const sw = figW(f.sheet), sh = figH(f.sheet);
        f.bx = Math.round(f.x - sw / 2) - 1; f.by = Math.round(f.y - sh) - 1; f.bw = sw + 2; f.bh = sh + 5; f.at = floor; f.again = [];
        for (let i = 0; i < list.length; i++) {
          const o = list[i], m = OMf(o[0]), ox = o[1] - m[8], oy = o[2] - m[3] + (m[12] | 0);
          if (ox >= f.bx + f.bw || ox + m[2] <= f.bx || oy >= f.by + f.bh || oy + m[3] <= f.by) continue;   // does not touch the figure
          if (beside(o, m, f) || onSeat(o, m, f)) { f.at = Math.max(f.at, i + 1); continue; }
          if (frontY(o, f.x) > f.y) f.again.push(i); else f.at = Math.max(f.at, i + 1);
        }
        floor = f.at;
      }
      let fi = 0;
      const place = f => {
        drawFig(f);
        const late = f.again.filter(i => i < f.at); if (!late.length) return;
        g.save(); g.beginPath(); g.rect(f.bx - cam.x, f.by - cam.y, f.bw, f.bh); g.clip(); for (const i of late) drawObj(list[i]); g.restore();
      };
      for (const o of lowL) drawObj(o);
      for (let i = 0; i < list.length; i++) { while (fi < figs.length && figs[fi].at <= i) place(figs[fi++]); drawObj(list[i]); }
      while (fi < figs.length) place(figs[fi++]);
      for (const f of overFigs) drawFig(f);
      for (const o of highL) drawObj(o);
      // Rauch und Dampf von Dächern, Schloten und Spalten (map-anim.js): über den Figuren, unter dem Wetter (Regen fällt davor)
      if (AN) AN.over(g, VW, VH, cam, time, animTone(), animWindy());
      // Wetter des Gastgebers (weather.js): über allen Figuren, unter den Markierungen; ganze Kartenpixel, Palette, Raster statt Alpha
      if (opt.overlay && !noFigs) { try { opt.overlay(g, VW, VH, cam, time, A, shownPhase); } catch (e) {} }
      // Anklickbare Stellen: ein kleines Pixel-Karo darüber, das im Sekundentakt hart blinkt (kein weiches Pulsieren)
      if (!noFigs && Math.floor(time / 500) % 2 === 0) for (const sp of spots) {
        if (sp.map !== A.id) continue;
        if (sp.hidden && Math.hypot(sp.x - P.x, sp.y - P.y) > 40) continue;           // versteckte Fundstücke blinken erst aus der Nähe (2–3 Kacheln)
        const cx = Math.round(sp.x - cam.x), cy = Math.round(sp.y - 20 - cam.y);
        g.fillStyle = '#141020'; g.fillRect(cx - 1, cy - 3, 3, 7); g.fillRect(cx - 3, cy - 1, 7, 3); g.fillRect(cx - 2, cy - 2, 5, 5);
        g.fillStyle = '#fad070'; g.fillRect(cx, cy - 2, 1, 5); g.fillRect(cx - 2, cy, 5, 1); g.fillRect(cx - 1, cy - 1, 3, 3);
        g.fillStyle = '#f8f8f4'; g.fillRect(cx, cy, 1, 1);
      }
      if (cut) { cutDrawSpeaker(time); cutDrawFade(); }
      const t = paused || !elSay.hidden || pending || (opt.canAct && !opt.canAct()) ? null : facing();
      // Kein Ziel vor der Nase, aber eine Tür in der Nähe: der Name des Gebäudes als Schild über der Tür (Spielgestalter 8.12.2026:
      // „Nähert man sich einem Gebäude, soll, wie bei den Stamp Booths, dessen Name als Pop-up erscheinen“)
      const dt = t || cut || paused || !elSay.hidden || pending || A.inside || (opt.canAct && !opt.canAct()) ? null : doorTip();
      if (t) { elTip.hidden = false; elTip.textContent = t.npc ? t.npc.name : t.spot ? t.spot.label : (de ? 'ansehen' : 'look'); elTip.style.left = (t.x - cam.x) * scale + 'px'; elTip.style.top = ((t.npc ? t.npc.y - 24 : t.top) - cam.y) * scale - 2 + 'px'; }
      else if (dt) { elTip.hidden = false; elTip.textContent = dt.name; elTip.style.left = (dt.x - cam.x) * scale + 'px'; elTip.style.top = (dt.y - cam.y) * scale - 2 + 'px'; }
      else elTip.hidden = true;
      let v = pending ? (fade <= 1 ? fade : 2 - fade) : 0;
      if (timeFx) {                                        // das Licht wechselt: vier harte Stufen ab, tauschen, vier auf
        timeFx.t += 0.04;
        if (timeFx.t >= 1 && !timeFx.done) { if (sheetsReady(A.id)) { timeFx.done = true; phase = timeFx.to; applySheets(); } else timeFx.t = 1; }   // dunkel bleiben, bis die Blätter der neuen Tageszeit da sind
        v = Math.max(v, (timeFx.t <= 1 ? timeFx.t : 2 - timeFx.t) * 0.75);
        if (timeFx.t >= 2) timeFx = null;
      }
      if (veil) v = 1;
      elFade.hidden = v <= 0; if (v > 0) elFade.style.opacity = String(Math.round(v * 4) / 4);
    }

    // the whole of a room as one picture (a backdrop for the host's dialogue view); outdoor maps give their things on plain ground
    // Die Nachmittagsblätter der Karte müssen geladen sein (pictureReady(id) → Promise); sonst wirft picture().
    const picWant = id => { const nd = shNeed(id); if (!nd) return [{ p: tsOf[id], img: null, bad: false }]; const es = nd[0].concat(nd[1]).map(s => shGet(s, '')); for (const e of es) e.t = ++shClock; return es; };
    const pictureReady = async id => { for (let k = 0; k < 4; k++) { const es = picWant(id); await Promise.all(es.map(e => e.p)); if (es.every(e => e.img || e.bad)) return; } };
    function picture(id) {
      if (!picWant(id).every(e => e.img || e.bad)) throw new Error('map sheets of ' + id + ' not loaded yet');
      const srcOf = m => typeof m[11] === 'number' ? (shBy[''] || [])[m[11]] : m[11];
      const B = area(id), TS = tsOf[id], OM = i => (tsHas(TS, i) && TS.rows[''] && TS.rows[''][i]) || D.ometa[i], c = document.createElement('canvas'); c.width = B.w * T; c.height = B.h * T; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      x.fillStyle = B.inside ? '#0e0c16' : '#62a84a'; x.fillRect(0, 0, c.width, c.height);
      for (let y = 0; y < B.h; y++) for (let i = 0; i < B.w; i++) { const k = B.deco[y * B.w + i]; if (k) x.drawImage(ground, (k % COLS) * T, Math.floor(k / COLS) * T, T, T, i * T, y * T, T, T); }
      const put = o => { const m = OM(o[0]), im = srcOf(m); if (!im) return; x.drawImage(im, m[0], m[1], m[2], m[3], o[1] - m[8], o[2] - m[3], m[2], m[3]); if (AN && AN.has(o[0])) AN.obj(x, o, m, im, { x: 0, y: 0 }, performance.now(), 0, false); };
      for (const o of B.objs) if (OM(o[0])[6]) put(o);
      for (const o of B.objs) { const m = OM(o[0]), q = m[13], im = q && srcOf(m); if (im) x.drawImage(im, q[0], q[1], q[2], q[3], o[1] - m[8] + q[4], o[2] - m[3] + q[5], q[2], q[3]); }   // Schlagschatten (m[13]) auf den Boden
      for (const o of B.objs.filter(o => !OM(o[0])[6]).sort((a, b) => a[2] - b[2])) put(o);
      return c;
    }
    // ── world map with fast travel (optional) ──
    function goTo(id, tx, ty) {
      const B = area(id);
      for (let r = 0; r < 14; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const x = (tx + dx) * T + 8, y = (ty + dy) * T + 12;
        if (!hitIn(B, x, y) && !people.some(p => p.map === id && Math.abs(p.x - x) < 9 && Math.abs(p.y - y) < 7)) { enter(id); P.x = x; P.y = y; if (elMap) elMap.hidden = true; return true; }
      }
      return false;
    }
    function goPlace(pid, indoors) { const e = placeOf[pid]; if (!e) return false; const room = indoors ? inner(pid) : null; if (room) { const R = area(room); if (goTo(room, R.spawn[0], R.spawn[1] - 1)) return true; } const B = area(e[0]); return B.inside ? goTo(e[0], B.spawn[0], B.spawn[1] - 1) : goTo(e[0], e[1].x, e[1].y + 1); }
    let elMap = null, toggleMap = () => {};
    // ── the way to a spot (for a pointer and a "how far is it") ──
    // route(map, tx, ty) -> { dist, step: [x, y], maps } from where the player stands: dist in cells (walked inside the current map,
    // estimated through the maps after it), step = a cell a few steps along the way (point an arrow at it), maps = maps still to cross; null if no way
    function route(toMap, tx, ty) {
      if (!A || !D.maps[toMap]) return null;
      const portals = id => {
        const a = area(id), out = [];
        if (a.inside) { if (a.out && D.maps[a.out[0]]) out.push({ to: a.out[0], cells: [[a.spawn[0], a.h - 2], [a.spawn[0] - 1, a.h - 2]], entry: [a.out[1], a.out[2]], cost: 6 }); }
        else for (const dir of ['N', 'S', 'W', 'E']) if (a.exits && a.exits[dir] && D.maps[a.exits[dir]]) out.push({ to: a.exits[dir], edge: dir, cost: 45 });
        for (const d of a.doors) if (D.maps[d[2]]) out.push({ to: d[2], cells: [[d[0], d[1]]], door: true, cost: 6 });
        return out;
      };
      // which maps to cross (fewest, weighted)
      const best = { [A.id]: 0 }, via = {}, open = [A.id], done = new Set();
      while (open.length) {
        open.sort((a, b) => best[a] - best[b]); const id = open.shift(); if (done.has(id)) continue; done.add(id); if (id === toMap) break;
        for (const pt of portals(id)) { const c = best[id] + pt.cost; if (best[pt.to] == null || c < best[pt.to]) { best[pt.to] = c; via[pt.to] = [id, pt]; open.push(pt.to); } }
      }
      if (best[toMap] == null) return null;
      const chain = []; for (let id = toMap; id !== A.id; id = via[id][0]) chain.unshift(via[id][1]);
      // cells of the current map, breadth first from the player
      const W = A.w, H = A.h, dist = new Int16Array(W * H).fill(-1), prev = new Int32Array(W * H).fill(-1);
      const sx = Math.max(0, Math.min(W - 1, Math.floor(P.x / T))), sy = Math.max(0, Math.min(H - 1, Math.floor((P.y - 4) / T))), q = [sy * W + sx]; dist[q[0]] = 0;
      for (let i = 0; i < q.length; i++) { const k = q[i], x = k % W, y = (k - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && dist[n] < 0 && !hitIn(A, nx * T + 8, ny * T + 12)) { dist[n] = dist[k] + 1; prev[n] = k; q.push(n); } } }
      const nearest = cells => { let b = -1, bd = 1e9; for (const [x, y] of cells) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const k = y * W + x; if (dist[k] >= 0 && dist[k] < bd) { bd = dist[k]; b = k; } } return b; };
      const edgeCells = dir => { const c = []; if (dir === 'N' || dir === 'S') for (let x = 0; x < W; x++) c.push([x, dir === 'N' ? 0 : H - 1], [x, dir === 'N' ? 1 : H - 2]); else for (let y = 0; y < H; y++) c.push([dir === 'W' ? 0 : W - 1, y], [dir === 'W' ? 1 : W - 2, y]); return c; };
      const first = chain[0]; let goal = nearest(first ? (first.edge ? edgeCells(first.edge) : first.cells) : [[tx, ty]]), total, at;
      if (goal < 0) {            // the spot itself is not walkable (or cut off): the reachable cell closest to it
        const g = first ? (first.edge ? null : first.cells[0]) : [tx, ty]; let bd = 1e9;
        if (g) for (const k of q) { const d = Math.abs(k % W - g[0]) + Math.abs(Math.floor(k / W) - g[1]); if (d < bd) { bd = d; goal = k; } }
        if (goal < 0) goal = q[0];
        total = dist[goal] + (g ? bd : W);
      } else total = dist[goal];
      at = [goal % W, Math.floor(goal / W)];
      let step = goal; while (dist[step] > 4 && prev[step] >= 0) step = prev[step];
      // the maps after this one, estimated from where each is entered
      let id = A.id, pt = at;
      for (let i = 0; i < chain.length; i++) {
        const c = chain[i], B = area(c.to), a = area(id);
        const entry = c.edge ? (c.edge === 'N' ? [pt[0], B.h - 1] : c.edge === 'S' ? [pt[0], 0] : c.edge === 'W' ? [B.w - 1, pt[1]] : [0, pt[1]]) : c.door ? [B.spawn[0], B.spawn[1]] : c.entry;
        total += 1; id = c.to; pt = entry;
        const n = chain[i + 1], tgt = n ? (n.edge ? (n.edge === 'N' ? [pt[0], 0] : n.edge === 'S' ? [pt[0], B.h - 1] : n.edge === 'W' ? [0, pt[1]] : [B.w - 1, pt[1]]) : n.cells[0]) : [tx, ty];
        total += Math.abs(tgt[0] - pt[0]) + Math.abs(tgt[1] - pt[1]); pt = tgt; void a;
      }
      return { dist: total, step: [step % W, Math.floor(step / W)], maps: chain.length };
    }

    if (opt.minimap) {
      const COLOR = ['#22407a', '#3a8fb4', '#e6c98a', '#78727a', '#5a5766', '#765c60', '#a87c4e', '#62a84a', '#2f7a3e', '#989296', '#d6ccb6', '#9a7044', '#8cc45a', '#3f8a42', '#bcb09c', '#0e0c16'].map(c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
      const btn = document.createElement('button'); btn.className = 'cm-mapbtn'; btn.textContent = de ? 'Karte' : 'Map'; root.append(btn);
      elMap = document.createElement('div'); elMap.className = 'cm-map'; elMap.hidden = true;
      elMap.innerHTML = '<div class="cm-mapbox"><div class="cm-maphead"><span>Caldera Key</span><button>' + (de ? 'Schließen' : 'Close') + '</button></div><div class="cm-mapbody"><canvas class="cm-mini"></canvas><div class="cm-list"></div></div></div>';
      root.append(elMap);
      const mini = elMap.querySelector('.cm-mini'), mg = mini.getContext('2d'), ids = Object.keys(D.maps).filter(k => !D.maps[k].inside), CW = D.maps[D.start[0]].w, CH = D.maps[D.start[0]].h;
      mini.width = (D.gridSize ? D.gridSize[0] : 6) * CW; mini.height = (D.gridSize ? D.gridSize[1] : 5) * CH;
      const drawMini = () => {
        mg.fillStyle = '#22407a'; mg.fillRect(0, 0, mini.width, mini.height);
        for (const id of ids) {
          const a = area(id), ox = a.grid[0] * CW, oy = a.grid[1] * CH, im = mg.createImageData(CW, CH);
          for (let i = 0; i < CW * CH; i++) { const c = COLOR[a.terr[i]]; im.data[i * 4] = c[0]; im.data[i * 4 + 1] = c[1]; im.data[i * 4 + 2] = c[2]; im.data[i * 4 + 3] = 255; }
          mg.putImageData(im, ox, oy);
          for (const p of a.places) { mg.fillStyle = '#141020'; mg.fillRect(ox + p.x - 3, oy + p.y - 3, 6, 6); mg.fillStyle = '#f8f8f4'; mg.fillRect(ox + p.x - 2, oy + p.y - 2, 4, 4); }
        }
        const O = A.inside ? area(A.out[0]) : A, ox = O.grid[0] * CW, oy = O.grid[1] * CH, mx = A.inside ? A.out[1] : Math.floor(P.x / T), my = A.inside ? A.out[2] : Math.floor(P.y / T);
        mg.fillStyle = '#141020'; mg.fillRect(ox + mx - 5, oy + my - 5, 10, 10); mg.fillStyle = '#e07458'; mg.fillRect(ox + mx - 3, oy + my - 3, 6, 6);
      };
      const fillList = () => {
        const box = elMap.querySelector('.cm-list'); box.innerHTML = '';
        for (const id of ids.slice().sort((a, b) => D.maps[a].grid[1] - D.maps[b].grid[1] || D.maps[a].grid[0] - D.maps[b].grid[0])) {
          const m = D.maps[id], h = document.createElement('h3'); h.textContent = m.name; box.append(h);
          for (const p of m.places) { const b = document.createElement('button'); b.textContent = p.name; b.addEventListener('click', () => goTo(id, p.x, p.y + 1)); box.append(b); }
        }
      };
      toggleMap = () => { elMap.hidden = !elMap.hidden; if (!elMap.hidden) { drawMini(); fillList(); keys.clear(); pointer = null; } };
      btn.addEventListener('click', toggleMap); elMap.querySelector('.cm-maphead button').addEventListener('click', toggleMap);
      elMap.addEventListener('pointerdown', e => { if (e.target === elMap) toggleMap(); });
      mini.addEventListener('click', e => { const r = mini.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * mini.width, y = (e.clientY - r.top) / r.height * mini.height; const id = ids.find(k => D.maps[k].grid[0] === Math.floor(x / CW) && D.maps[k].grid[1] === Math.floor(y / CH)); if (id) goTo(id, Math.floor(x % CW), Math.floor(y % CH)); });
    }

    await sheetsLoad(startMap);                          // das erste Bild ist vollständig
    enter(startMap, opt.announce);
    let last = performance.now();
    function tick(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (root.offsetParent !== null || root.clientWidth) { if (!elMap || elMap.hidden) update(dt); whereAmI(); draw(now); }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    const api = {
      D, P, area, hitIn, goTo, goPlace, setPeople, say, shrink, root, picture, pictureReady, sheetsReady, sheetsLoad,
      // Prüfhilfe: welche Objektblätter gerade im Speicher liegen ([{ file, px }]) und ob das Bild auf Blätter wartet
      sheetsNow: () => [...shStore.values()].filter(e => e.img).map(e => ({ file: e.f, px: e.px })), get veiled() { return veil; },
      get camNow() { return { x: cam.x, y: cam.y, at: cut && cut.camAt, sp: cut && cut.speaker, hurry: !!(cut && cut.hurry) }; },   // Prüfhilfe: Kamera
      get A() { return A; }, get people() { return people; },
      setHero(c) { hero = c; }, inner, route, setTime, get phase() { return phase; }, relight: () => applySheets(),
      // people who walk behind the player ({ id, name, sprite }); they follow his trail and block nothing
      // anklickbare Stellen: [{ id, label, map, tx, ty }] (Zelle); onSpot(spot) beim Ansprechen. Breite Stellen (ein ganzes Möbel, z. B. das
      // Buddy-Deck-Regal, buddy-decks.js): px = Mitte in Kartenpixeln statt der Zellmitte, wpx/hpx = anklickbare Breite und Höhe über dem Fuß.
      setSpots(list) { spots = (list || []).map(s => Object.assign({}, s, { x: s.px != null ? s.px : s.tx * T + 8, y: s.ty * T + 12 })); },
      setFollowers(list) { const old = followers; followers = (list || []).map(f => old.find(o => o.id === f.id && o.sprite === f.sprite) || { id: f.id, name: f.name, sprite: f.sprite, x: P.x, y: P.y, face: 1 }); if (!followers.length) trail = []; },
      get followers() { return followers; },
      // Prüfhilfe: wer gerade wo steht (Kachelkoordinaten)
      // wo die Leute einer Liste stehen würden (wie setPeople, aber niemand wird hingestellt): [{ id, who, map, tx, ty }]
      placeDry(list) { return placeList(list).map(p => ({ id: p.id, who: p.who, map: p.map, tx: Math.round((p.x - 8) / T), ty: Math.round((p.y - 12) / T) })); },
      peopleNow() { return people.filter(Boolean).map(p => ({ id: p.id, map: p.map, tx: Math.round((p.x - 8) / T), ty: Math.round((p.y - 12) / T) })); },
      setGerman(v) { de = !!v; },
      // registers (or replaces) a map made at runtime: same fields as a map in world.json; terr/block/deco may be typed arrays
      addMap(id, m) { D.maps[id] = m; delete ready[id]; delete needOf[id]; for (const p of m.places || []) if (!placeOf[p.id]) placeOf[p.id] = [id, p]; if (A && A.id === id) { A = area(id); applySheets(); if (AN) AN.enter(A); } },
      pause(v) { paused = !!v; if (paused) { keys.clear(); pointer = null; } },
      // Eingabe sperren/freigeben (Karten-Editor, Befehl „Steuerung unterdrücken“): der Spieler steht still, die Figuren der Karte laufen weiter
      lock(v) { locked = !!v; if (locked) { keys.clear(); pointer = null; } },
      get locked() { return locked; },
      // Sperrflächen [x, y, w, h] (Kartenpixel) einer Karte, die zur Laufzeit gelten (nicht in world.json); leer = aufheben
      setSolids(id, rects) { if (rects && rects.length) solids[id] = rects; else delete solids[id]; },
      // Kamerafahrt über Kachelpunkte [[tx, ty], …], msPer je Strecke; endet wieder beim Spieler. Liefert ein Promise.
      // msPer: Mindestdauer je Strecke; längere Strecken fahren mit höchstens pxPerS Pixeln je Sekunde; an jedem Ort holdMs Halt.
      pan(tiles, msPer, opt) {
        return new Promise(res => {
          if (!A || !tiles || !tiles.length) return res();
          const pts = [[P.x, P.y]].concat(tiles.map(t => [t[0] * T + 8, t[1] * T + 12])).concat([[P.x, P.y]]);
          const o = opt || {}, v = o.pxPerS || 140, min = Math.max(300, msPer || 1600);
          const max = o.maxMs || 1e9, msAt = (i) => { const a = pts[i], b = pts[Math.min(pts.length - 1, i + 1)]; return Math.min(max, Math.max(min, Math.hypot(b[0] - a[0], b[1] - a[1]) / v * 1000)); };
          elArea.textContent = A.name; elArea.hidden = false; bannerT = 9999;   // Ortsname bleibt während der Fahrt stehen
          camPan = { pts, i: 0, t: 0, msAt, hold: 0, holdMs: o.holdMs || 0, done: () => { bannerT = 1.2; res(); } };
        });
      },
      // Gesamtdauer einer Fahrt (ms) für dieselben Angaben, ohne sie zu starten
      panTime(tiles, msPer, opt) {
        if (!A || !tiles || !tiles.length) return 0;
        const pts = [[P.x, P.y]].concat(tiles.map(t => [t[0] * T + 8, t[1] * T + 12])).concat([[P.x, P.y]]);
        const o = opt || {}, v = o.pxPerS || 140, min = Math.max(300, msPer || 1600); let s = 0;
        for (let i = 0; i < pts.length - 1; i++) s += Math.min(o.maxMs || 1e9, Math.max(min, Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / v * 1000));
        return s + (pts.length - 2) * (o.holdMs || 0);
      },
      get panning() { return !!camPan; },
      // Bild des aktuellen Ausschnitts ohne Figuren (Hintergrund für Gespräche im Freien, wo es kein gemaltes Bild gibt)
      backdrop() { noFigs = true; try { draw(performance.now()); return cv.toDataURL(); } catch (e) { return null; } finally { noFigs = false; } },
      hideSay() { elSay.hidden = true; },
      where() { return { map: A.id, x: Math.round(P.x), y: Math.round(P.y), place: here ? here.id : null, inside: A.inside }; },
      hasPlace: pid => !!placeOf[pid], placeOf: pid => placeOf[pid] ? placeOf[pid][0] : null,
      destroy() { alive = false; clearTimeout(preT); ro.disconnect(); removeEventListener('keydown', onKeyDown); removeEventListener('keyup', onKeyUp); removeEventListener('blur', onBlur); root.remove(); },
    };
    Object.defineProperties(api, Object.getOwnPropertyDescriptors(cutApi));
    return api;
  }
  window.CalderaMap = { create, shrink, sheetKinds };
})();
