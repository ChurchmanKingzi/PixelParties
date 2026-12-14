// Kleidung (Spielgestalter 6.12.2026): Rowan sammelt Kleidungsstücke und Accessoires (Belohnungen von Aufträgen, Geschenke, Läden)
// und trägt sie sichtbar auf der Karte — aus allen acht Blickrichtungen seines Charsets.
// Läuft nach _tail.html und profile-ui.js (nutzt S, STORY, $, esc, sfx, mutate, save, CMAP).
//
// Grafik: erzeugt von academy/tools/clothes.py (die Stücke in index.json › gen nie von Hand ändern); von Hand gezeichnete Layer
//   dazulegen und  python3 academy/tools/clothes.py --index  laufen lassen.
//   Ein Layer je Datei: public/academy/assets/clothes/<id>.png (8 Ansichten S SE E NE N NW W SW à 18×38 nebeneinander, darunter
//   die Laufphasen: Zeile 0 Stand, 1 linker Fuß vor, 2 rechter Fuß vor; academy/tools/rowan_walk.py), die Figur
//   headroom px tiefer als im Charset; Platz für Hüte), Liste und Maße in index.json. Grundlayer: body (Rowan ohne Oberteil, mit
//   Glatze), tee_solo (graues T-Shirt), academy_jacket (Jacke ohne Hemd), hair_default (seine Locken). Geladen wird nur, was getragen wird oder in der Garderobe in
//   Sicht kommt; nichts ist vorgebacken, jede Kombination entsteht zur Laufzeit (Zwischenspeicher der letzten 40 Outfits).
// Schuluniform (Spielgestalter 6.12.2026): Sobald Rowan die rote Jacke besitzt, ist sie IMMER zu sehen. Oberteile (slot top) sind
//   dann, was er darunter trägt (Ausschnitt, Kragen); Standard ist uniform_shirt (Hemd und Krawatte). Vor der Ausgabe trägt er das
//   graue T-Shirt. Schichtfolge: body, legs, feet, tee_solo ODER academy_jacket + top, bag, hair, neck, face, head.
// Frisuren (Spielgestalter 7.12.2026): Slot hair, auf die Glatze von body gelegt, über Jacke und Oberteil (lange Haare fallen über
//   den Rücken), unter Schal, Brille und Hut. Standard sind Rowans Locken (hair_default, immer im Besitz); eine Frisur lässt sich
//   wechseln, aber nicht ablegen. Die übrigen (hair_<id>) zeichnet academy/tools/hair.py. Schnitt und Farbe ändert man NUR bei Sal
//   (salon.js: Frisierstuhl im Barbershop an der Main Street, gegen SC); die Garderobe zeigt die Frisuren, die man schon hatte,
//   als Übersicht ohne Klick. Belohnungen dürfen weiter give('hair_<id>') + wear(id) rufen. Ein neues Kleidungsstück braucht
//   einen Eintrag in tools/clothes.py (Zeichnung/Farben) UND hier im Katalog CAT (Name, Text, Herkunft).
// Taschen (Spielgestalter 7.12.2026): Slot bag. Rowans braune Ledertasche war fest im Sprite; jetzt ist body ohne Tasche
//   (academy/tools/rowan_nobag.py) und sie der Layer bag_default (immer im Besitz, Standard, solange nichts anderes gewählt ist).
//   Anders als die Frisur lässt sich die Tasche ablegen: wear.bag = '' heißt „keine Tasche“ (fehlt wear.bag, trägt er seine).
//   Gezeichnet in academy/tools/bags.py; die Hände liegen vor der Tasche, ein Rucksack hinter dem Rücken.
// Hosen und Schuhe (Spielgestalter 7.12.2026): Slots legs und feet. Rowans eigene Hose und Schuhe sind Teil von body; ihre
//   Einträge pants_default/shoes_default haben darum keinen Layer (immer im Besitz, Standard). Die übrigen (academy/tools/legs.py)
//   färben genau diese Pixel je Frame um und liegen direkt über body, unter T-Shirt bzw. Jacke (der Saum deckt den Bund).
// Hüte sitzen auf dem Kopf (Spielgestalter 7.12.2026): unter dem Hut blendet compose() das Haar aus (underHat).
// Haarfarbe (Spielgestalter 7.12.2026): gefärbt wird bei Sal (salon.js: Standardfarben oder Farbrad). Jede Wahl ist eine Farbe der
//   256-Farben-Palette; index.json › hairColors (academy/tools/hair_colors.py) hält zu jeder einen Verlauf aus sechs Palettenfarben.
//   compose() färbt damit die Frisur und die Brauen (body) um: Ton i von hairColors.source wird ramps[Farbe][i]. Ohne Wahl: Rowans Braun.
// Spielstand: S.clothes = { own: { id: Tag }, wear: { hair, top, legs, feet, bag, neck, face, head }, nu: { id: 1 } (noch nicht angesehen), jk: 1 (Jacke
//   übernommen), hc: '#rrggbb' (Haarfarbe, fehlt = natürlich) }. Alte ids (denim_jacket, oilskin_coat, wear.top = academy_jacket) setzt st() um.
// API (STORY.clothes = window.PPClothes):
//   give(id, s?) → true, wenn neu (Belohnungen: STORY.reward.give([{ clothes: id, name }]) in 95-rewards.js ruft das auf)
//   has(id), wear(id), off(slot), worn(slot), name(id), CAT, SLOTS
//   sheet() → Leinwand des Charsets mit der aktuellen Kleidung (ppDirs = 8, ppFW = 18, ppRows = 3 Laufphasen; für CMAP.setHero),
//     null solange nicht geladen
//   frame(dir, scale, ids?, hc?) → eine Ansicht als Leinwand (Avatar im Profil, Duell-Bild, Vorschau), key() → ändert sich mit dem Aussehen
//     hc (auch bei sheet): Haarfarbe nur für dieses Bild — weggelassen = die gewählte, null = natürlich, '#rrggbb' = diese (Vorschau
//     im Salon, bevor bezahlt ist); sie steht im Zwischenspeicher-Schlüssel, der Spielstand bleibt unberührt
//   dye(hex | null) → Haarfarbe setzen (null = natürlich), hairColor() → gewählte Farbe oder null
//   hairColors() → index.json › hairColors (presets, ramps, source) oder null, solange nicht geladen
//   onLoaded(fn) → fn läuft nach jedem nachgeladenen Layer (offene Fenster zeichnen ihre Bildchen dann neu)
// Vormerkungen aus der Zeit vor dem System (s.vars.clothes_owed) und die Jacken-Ausgabe übernimmt sync() beim Neuzeichnen.
(function () {
  'use strict';
  if (window.PPClothes || typeof STORY === 'undefined') return;
  const SLOTS = ['hair', 'top', 'legs', 'feet', 'bag', 'neck', 'face', 'head'];
  const SLOT_NAME = { hair: 'Hair', top: 'Tops', legs: 'Trousers', feet: 'Shoes', bag: 'Bags', neck: 'Around the neck', face: 'Eyes', head: 'Hats' };
  const DEF = { hair: 'hair_default', bag: 'bag_default', legs: 'pants_default', feet: 'shoes_default' };   // Standard je Slot (immer im Besitz)
  const KEEP = { hair: 1, legs: 1, feet: 1 };                 // Slots, die nie leer sind (die Tasche lässt sich ablegen)
  // Katalog: slot, name, text (Beschreibung), from (woher, nur gezeigt, solange es fehlt), shop: true = in einem Laden zu kaufen
  const SAL = 'On the price list at Sal\'s Barbershop on Main Street.';
  const CAT = {
    hair_default: { slot: 'hair', name: 'Your own curls', text: 'Brown, springy and impossible to flatten. Aunt Dee gave up on the comb when you were nine.', from: 'You were born with them.' },
    // Frisuren (academy/tools/hair.py; die Reihenfolge ist die der Preistafel in salon.js): bei Sal, Barbershop an der Main Street
    hair_buzz_cut: { slot: 'hair', name: 'Buzz cut', text: 'Clippers all over, one length. Sal says it takes four minutes and a steady hand, and he has both.', from: SAL },
    hair_crew_cut: { slot: 'hair', name: 'Crew cut', text: 'Short on the sides, a little longer on top. The haircut of people who get up early on purpose.', from: SAL },
    hair_side_part: { slot: 'hair', name: 'Side part', text: 'Combed to one side with a straight part. Respectable. Your aunt would approve.', from: SAL },
    hair_undercut: { slot: 'hair', name: 'Undercut', text: 'Sides clipped close, the top left long and swept back. It looks like a decision.', from: SAL },
    hair_pompadour: { slot: 'hair', name: 'Pompadour', text: 'Swept up and back into a roll, held there by something Sal calls "pomade" and won\'t let you smell.', from: SAL },
    hair_quiff: { slot: 'hair', name: 'Quiff', text: 'Like a pompadour, but it has stopped trying quite so hard.', from: SAL },
    hair_slicked_back: { slot: 'hair', name: 'Slicked back', text: 'Combed straight back and set. You could be a croupier. You could be a villain.', from: SAL },
    hair_curtains: { slot: 'hair', name: 'Curtains', text: 'Parted down the middle, falling to either side like stage curtains.', from: SAL },
    hair_bowl_cut: { slot: 'hair', name: 'Bowl cut', text: 'Cut straight around, as if by someone with a bowl. Sal swears he did not use a bowl.', from: SAL },
    hair_mohawk: { slot: 'hair', name: 'Mohawk', text: 'Shaved at the sides, one tall ridge down the middle. Nobody will lose you in a crowd.', from: SAL },
    hair_faux_hawk: { slot: 'hair', name: 'Faux hawk', text: 'A mohawk for people who still want a job interview.', from: SAL },
    hair_spiky: { slot: 'hair', name: 'Spiky', text: 'Pulled into points with far too much wax. It sways a little when you run.', from: SAL },
    hair_bedhead: { slot: 'hair', name: 'Bedhead', text: 'Exactly how it looks when you wake up, but on purpose and for money.', from: SAL },
    hair_afro: { slot: 'hair', name: 'Afro', text: 'Round, soft and enormous. Hats are a negotiation now.', from: SAL },
    hair_tight_curls: { slot: 'hair', name: 'Tight curls', text: 'Short, springy curls, kept neat. Like yours, but they have been to a good school.', from: SAL },
    hair_man_bun: { slot: 'hair', name: 'Man bun', text: 'Pulled back and tied in a knot on the back of your head. You have started saying "honestly" a lot.', from: SAL },
    hair_low_ponytail: { slot: 'hair', name: 'Low ponytail', text: 'Pulled back and tied low at the nape. Practical, for long days at the table.', from: SAL },
    hair_shoulder_length: { slot: 'hair', name: 'Shoulder length', text: 'Straight, parted down the middle, down to your shoulders.', from: SAL },
    hair_long_wavy: { slot: 'hair', name: 'Long and wavy', text: 'Long, loose waves halfway down your back. The sea air does the rest.', from: SAL },
    hair_mullet: { slot: 'hair', name: 'Mullet', text: 'Business at the front, a party at the back. Sal did it with a straight face.', from: SAL },
    hair_bob: { slot: 'hair', name: 'Bob', text: 'Cut level with your chin all the way around, with a heavy fringe at the sides.', from: SAL },
    hair_emo_fringe: { slot: 'hair', name: 'Swoop fringe', text: 'A long fringe swept across your forehead. It gets in your eyes, and that is the point.', from: SAL },
    hair_side_fringe: { slot: 'hair', name: 'Side-swept fringe', text: 'Bangs combed sideways across the forehead.', from: SAL },
    hair_cornrows: { slot: 'hair', name: 'Cornrows', text: 'Braided flat to the head in neat rows, front to back. It took a whole afternoon.', from: SAL },
    hair_dreadlocks: { slot: 'hair', name: 'Dreadlocks', text: 'Rope-thick locks down past your shoulders. They swing when you turn.', from: SAL },
    hair_twin_braids: { slot: 'hair', name: 'Twin braids', text: 'Parted in the middle, two braids hanging forward over your shoulders.', from: SAL },
    hair_high_ponytail: { slot: 'hair', name: 'High ponytail', text: 'Pulled high on the crown and left to swing. It whips around when you turn your head.', from: SAL },
    hair_flat_top: { slot: 'hair', name: 'Flat top', text: 'Clipped short at the sides, the top cut dead flat. You could rest a cup of tea on it.', from: SAL },
    hair_wolf_cut: { slot: 'hair', name: 'Wolf cut', text: 'Shaggy, choppy layers, longer at the back. Half rock band, half shipwreck.', from: SAL },
    hair_space_buns: { slot: 'hair', name: 'Space buns', text: 'Two buns, one on each side of the crown. Very hard to take seriously, which is freeing.', from: SAL },
    bag_default: { slot: 'bag', name: 'Your satchel', text: 'Brown leather, a brass buckle, a strap you have shortened twice. It has carried every deck you ever owned.', from: 'You arrived with it.' },
    bag_canvas_messenger: { slot: 'bag', name: 'Canvas messenger bag', text: 'Olive canvas with a red patch where a badge used to be. Army surplus, says the Proprietor, from an army he declines to name.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    bag_courier_bag: { slot: 'bag', name: 'Courier bag', text: 'Bright orange, waterproof, with a reflective stripe. Built for cyclists in the rain, and for being found by them.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    bag_backpack: { slot: 'bag', name: 'Blue backpack', text: 'Two straps, two buckles, one pocket on the front for the things you need in a hurry. Holds more decks than is healthy.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    bag_tote_bag: { slot: 'bag', name: 'Tote bag', text: 'Cream canvas, printed by hand with one red square. Tinka says the square is a statement. She will not say what about.', from: 'At Tinka\'s counter in Maison Topdeck.', shop: true },
    bag_fanny_pack: { slot: 'bag', name: 'Fanny pack', text: 'Pink and teal, worn proudly at the front. Room for a deck, a pencil and a sandwich, if the sandwich is small.', from: 'At Tinka\'s counter in Maison Topdeck.', shop: true },
    bag_deck_pouch: { slot: 'bag', name: 'Deck pouch', text: 'A tan leather pouch on your belt, sized for exactly one deck and its sleeves. The snap is a little playing card.', from: 'Serious players carry one. Somebody might give you theirs.' },
    academy_jacket: { slot: 'uniform', name: 'Competitive Play jacket', text: 'Red, gray collar, the Academy crest where a sponsor would go. Issued to the Commons on arrival.', from: 'Issued when you arrive at the Academy.' },
    uniform_shirt: { slot: 'top', name: 'Academy shirt and tie', text: 'White shirt, navy tie. It came folded inside the jacket, with a note: "Top button optional. Tie not."', from: 'Comes with the Academy jacket.' },
    tee: { slot: 'top', name: 'Gray T-shirt', text: 'The one you came in. Washed at Aunt Dee\'s laundromat so often it has gone soft as a towel.', from: 'You arrived in it.' },
    tinka_pin_jacket: { slot: 'top', name: 'Safety-pin waistcoat', text: 'Cut by Tinka from offcuts while you stood there. Black, over a red shirt, held together by more pins than seams.', from: 'Somebody at Maison Topdeck might make you one, for a favor.' },
    ilse_smock: { slot: 'top', name: 'Paint-flecked smock', text: 'Ilse\'s old painting smock. Every fleck of color is from a different picture.', from: 'A painter might part with it.' },
    kalloway_gansey: { slot: 'top', name: 'Kalloway gansey', text: 'A fisherman\'s jumper, knitted in the island pattern. Each family on Kalloway has its own stitch.', from: 'Knitted on the island, for somebody who helped.' },
    breton_shirt: { slot: 'top', name: 'Breton shirt', text: 'Navy stripes on white, short sleeves. Aurèle says the stripes are counted. You believe him.', from: 'On the rail at Maison Topdeck.', shop: true },
    green_cardigan: { slot: 'top', name: 'Green cardigan', text: 'Soft, deep green, over a white T-shirt. "Not beige," says the label, in Aurèle\'s hand.', from: 'On the rail at Maison Topdeck.', shop: true },
    denim_shirt: { slot: 'top', name: 'Denim shirt', text: 'Faded at the elbows by somebody else first, with pearl snaps. The Proprietor swears it once belonged to a guitarist.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    rollneck: { slot: 'top', name: 'Cream rollneck', text: 'A trawlerman\'s rollneck, thick enough to stand up on its own. The collar comes up to your chin.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    // Hemden in zwölf Farben (academy/tools/clothes.py SHIRTS): Hemdenregal bei Aurèle, je 6 Smug Coins
    shirt_red: { slot: 'top', name: 'Red shirt', text: 'Bright red, with white buttons. On a red jacket it is either very bold or invisible, depending on the light.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_orange: { slot: 'top', name: 'Orange shirt', text: 'The orange of a lifejacket. People on the harbor keep checking whether you need rescuing.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_yellow: { slot: 'top', name: 'Yellow shirt', text: 'Mustard yellow with brown buttons. Cheerful at a distance, slightly alarming up close.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_lime: { slot: 'top', name: 'Lime shirt', text: 'Acid lime green. Aurèle folded it with two fingers, the way you would hold a frog.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_green: { slot: 'top', name: 'Green shirt', text: 'A deep forest green with white buttons. Quiet, steady, the color of a good table felt.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_teal: { slot: 'top', name: 'Teal shirt', text: 'Teal, the color of the harbor on a calm morning. The buttons are white, the collar a shade lighter.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_sky: { slot: 'top', name: 'Sky-blue shirt', text: 'Pale sky blue. It makes you look as if you slept well, which is a kind lie.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_royal: { slot: 'top', name: 'Royal blue shirt', text: 'A strong, saturated blue with white buttons. It looks expensive. It was six coins.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_lavender: { slot: 'top', name: 'Lavender shirt', text: 'Soft lavender with white buttons. Aurèle says lavender is for people who have nothing to prove.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_pink: { slot: 'top', name: 'Pink shirt', text: 'Hot pink with white buttons. Nobody will lose you in a crowd. Nobody will forget you either.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_black: { slot: 'top', name: 'Black shirt', text: 'Plain black with gray buttons. The shirt of a stage crew, a card shark, or somebody who spills things.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    shirt_white: { slot: 'top', name: 'White shirt', text: 'Plain white with gray buttons, crisp until lunchtime. A classic. Aurèle approves, grudgingly.', from: 'On the shirt shelf at Maison Topdeck, six coins each.', shop: true },
    wilf_neckerchief: { slot: 'neck', name: 'Red neckerchief', text: 'A carter\'s neckerchief from Wilf, knotted the way they do it on the island roads.', from: 'A carter might give you one.' },
    aurele_scarf: { slot: 'neck', name: 'Silk scarf', text: 'Cut by Aurèle himself, in teal with a gold edge. He tied it on you twice before he was satisfied.', from: 'Aurèle cuts these for very few people.' },
    // Nur im Campus Store (Spielgestalter 14.12.2026): campus: Preis in SC; PPClothes.shopItems('campus_store') listet sie für den Laden
    campus_shirt: { slot: 'top', name: 'Academy shirt', text: 'Navy cotton with gold buttons and a collar that has never once been ironed. The store sells them to first-years by the dozen.', from: 'Only sold at the Campus Store.', campus: 14, sub: 'shirt' },
    campus_scarf: { slot: 'neck', name: 'Academy scarf', text: 'Navy wool with gold ends, long enough to wrap twice. Every upperclassman owns one and pretends not to.', from: 'Only sold at the Campus Store.', campus: 12, sub: 'scarf' },
    campus_beanie: { slot: 'head', name: 'Academy beanie', text: 'Navy knit with a gold band and a gold bobble. Warm on the ferry, and it announces which school you belong to.', from: 'Only sold at the Campus Store.', campus: 10, sub: 'hat' },
    wool_scarf: { slot: 'neck', name: 'Wool scarf', text: 'Long, rust red, cream at the ends. Long enough to wrap twice when the wind comes off the sea.', from: 'On the rail at Maison Topdeck.', shop: true },
    sunglasses: { slot: 'face', name: 'Sunglasses', text: 'Left behind by a sailor, says the Proprietor. Very dark. Very cool. Slightly scratched.', from: 'In the tray by the till at Second Draw Pawn & Loan.', shop: true },
    party_shades: { slot: 'face', name: 'Party shades', text: 'Pink frames, pink lenses. Nobody has ever worn them quietly.', from: 'In the tray by the till at Second Draw Pawn & Loan.', shop: true },
    hattie_hat: { slot: 'head', name: 'Tuttle straw hat', text: 'Braided by Hattie from this summer\'s straw, with a green band. Nobody else on the island has one like it.', from: 'A farmer owes somebody a hat.' },
    harbor_cup_cap: { slot: 'head', name: 'Harbor Cup steward\'s cap', text: 'White top, navy band, a gold anchor on the front. Stewards of the Harbor Cup wear them on race day.', from: 'Given to people who help at the Harbor Cup.' },
    beanie: { slot: 'head', name: 'Red beanie', text: 'Knitted by Tinka, with a white bobble. Loud enough to find you in a crowd.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    bucket_hat: { slot: 'head', name: 'Bucket hat', text: 'Pale blue, floppy, made for sun on the water. Tinka calls it "a hat for people who have given up, nicely".', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    souwester: { slot: 'head', name: 'Sou\'wester', text: 'A fisherman\'s rain hat, long at the back so the rain runs off your collar, not down it.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    // Spielgestalter 7.12.2026: ein Haufen weiterer Hüte, Halsstücke, Brillen und Taschen (academy/tools/hats.py, accessories.py, bags.py)
    dragon_beanie: { slot: 'head', name: 'Dragon beanie', text: 'Green knit with an orange crest and two little bat wings that flap when you run. Tinka says they do not. They do.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    cat_beanie: { slot: 'head', name: 'Cat-ear beanie', text: 'Black knit with two pointed ears, pink on the inside. You keep catching yourself listening with them.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    frog_hat: { slot: 'head', name: 'Frog hat', text: 'A green bucket hat with two goggling eyes on top. It watches the sky so you do not have to.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    toadstool_hat: { slot: 'head', name: 'Toadstool hat', text: 'Red with white spots, like the mushrooms in a picture book that you are told never to eat.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    beret: { slot: 'head', name: 'Beret', text: 'Wine red, worn at an angle. You feel an urge to say "Mm, yes" while looking at paintings.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    flat_cap: { slot: 'head', name: 'Flat cap', text: 'Gray herringbone tweed with a short peak. The hat of men who know the price of everything at the market.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    bunny_ears: { slot: 'head', name: 'Bunny ears', text: 'White ears on a pink headband. Tinka made them for a party and then decided she was "not an ears person".', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    flower_crown: { slot: 'head', name: 'Flower crown', text: 'A ring of leaves with pink, yellow and blue flowers woven in. It sits on your hair, not under it.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    top_hat: { slot: 'head', name: 'Top hat', text: 'Black silk, a red band, tall enough to hide a rabbit or a spare deck. Aurèle brushed it before he handed it over.', from: 'On the rail at Maison Topdeck.', shop: true },
    mortarboard: { slot: 'head', name: 'Mortarboard', text: 'A graduate\'s square cap with a gold tassel. Pawned, says the Proprietor, by somebody who graduated and then needed the bus fare.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    fez: { slot: 'head', name: 'Fez', text: 'Red felt, flat on top, with a black tassel that swings when you turn. Fezzes are cool. Everybody says so eventually.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    headphones: { slot: 'head', name: 'Headphones', text: 'Big red ear cups on a black band. The cable was cut long ago. They still make everything quieter, which is the point.', from: 'In the tray by the till at Second Draw Pawn & Loan.', shop: true },
    wizard_hat: { slot: 'head', name: 'Wizard hat', text: 'Midnight blue, gold stars, a tip that will not stand up straight however you fold it. From a school play, says Merrick.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    crown: { slot: 'head', name: 'Gold crown', text: 'Gold paint, glass rubies, one glass sapphire. From a pantomime king, and it still thinks it rules.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    halo: { slot: 'head', name: 'Halo', text: 'A ring of gold tinsel on a wire you cannot see. It floats over your head and makes everyone trust you a little more than they should.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    viking_helmet: { slot: 'head', name: 'Viking helmet', text: 'Tin dome, rivets, two horns. Real Vikings never wore horns, says Merrick. This one is not a real Viking.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    tricorne: { slot: 'head', name: 'Tricorne', text: 'A black three-cornered pirate hat with a gold edge. You have started saying "arr" under your breath.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    propeller_cap: { slot: 'head', name: 'Propeller cap', text: 'Four bright panels and a little propeller on top that spins in a sea breeze. No lift so far.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    chef_hat: { slot: 'head', name: 'Chef\'s hat', text: 'Tall, white and pleated. Bram looked at it for a long time and then said nothing, which from a baker is a lot.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    // Hosen und Schuhe (Spielgestalter 7.12.2026; academy/tools/legs.py). Die eigenen sind Teil von body (ohne Layer).
    pants_default: { slot: 'legs', name: 'School trousers', text: 'Navy, pressed once at the start of term and never since. They came with the jacket, or the jacket came with them.', from: 'You arrived in them.' },
    pants_jeans: { slot: 'legs', name: 'Blue jeans', text: 'Washed pale at the knees by somebody else\'s years, with the hems turned up twice.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    pants_ripped_jeans: { slot: 'legs', name: 'Ripped black jeans', text: 'Black denim with both knees torn through. Tinka swears she bought them like that. Nobody believes her.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    pants_chinos: { slot: 'legs', name: 'Chinos', text: 'Sand-colored cotton with a crease down the front. The trousers of somebody who owns a sailing boat, or wants you to think so.', from: 'On the rail at Maison Topdeck.', shop: true },
    pants_cargo: { slot: 'legs', name: 'Cargo trousers', text: 'Olive with blotchy camouflage and a pocket on each thigh. Big enough for two decks and a sandwich each.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    pants_shorts: { slot: 'legs', name: 'Shorts and socks', text: 'Sand-colored shorts to just above the knee and white socks pulled up proudly. The sea wind has opinions about it.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    pants_track: { slot: 'legs', name: 'Track pants', text: 'Navy, with two white stripes down each side. You are not going running. They do not need to know that.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    pants_tartan: { slot: 'legs', name: 'Tartan trousers', text: 'Red tartan with green and gold lines. Aurèle says the pattern belongs to a clan. He will not say which, in case they hear.', from: 'On the rail at Maison Topdeck.', shop: true },
    pants_sailor: { slot: 'legs', name: 'Sailor trousers', text: 'White, high-waisted and flared at the hem, the way the navy wore them before anyone alive was born.', from: 'On the rail at Maison Topdeck.', shop: true },
    pants_leather: { slot: 'legs', name: 'Leather trousers', text: 'Black, shiny and loud when you sit down. Aurèle sold them to you without making eye contact.', from: 'On the rail at Maison Topdeck.', shop: true },
    pants_rainbow: { slot: 'legs', name: 'Rainbow leggings', text: 'Six stripes, red to violet, all the way down. Tinka says they are "for emergencies". She will not say what kind.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    shoes_default: { slot: 'feet', name: 'Your old shoes', text: 'Brown, scuffed, resoled once by Aunt Dee\'s neighbor. They know every puddle between the laundromat and the bus stop.', from: 'You arrived in them.' },
    shoes_sneakers: { slot: 'feet', name: 'White sneakers', text: 'White canvas, white soles, one red stripe. They stay white for exactly one day on this island.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    shoes_high_tops: { slot: 'feet', name: 'Red high-tops', text: 'Red canvas up over the ankle, white rubber toes. Tinka has drawn a small skull on the left one. It is smiling.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    shoes_rain_boots: { slot: 'feet', name: 'Yellow rain boots', text: 'Bright yellow rubber halfway up your shins. They match the sou\'wester, which is either the point or a warning.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    shoes_boots: { slot: 'feet', name: 'Leather boots', text: 'Brown lace-up boots with brass eyelets. Heavy enough that people hear you coming down the corridor.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    shoes_dress: { slot: 'feet', name: 'Polished shoes', text: 'Black, with a shine you can check your hair in. Aurèle polished them in front of you, to make a point.', from: 'On the rail at Maison Topdeck.', shop: true },
    shoes_sandals: { slot: 'feet', name: 'Sandals', text: 'Brown leather straps on a cork sole. Good for the beach, and for annoying people who think feet should stay indoors.', from: 'On the rail at Maison Topdeck.', shop: true },
    shoes_slippers: { slot: 'feet', name: 'Fluffy slippers', text: 'Pink and fluffy, with white trim. Technically indoor shoes. You have decided the whole island is indoors.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    shoes_gold: { slot: 'feet', name: 'Golden shoes', text: 'Painted gold, with glitter in the paint. From a king in a pantomime. They squeak on the second step of every staircase.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    // Vierte Runde (Spielgestalter 7.12.2026): weitere Hosen und Schuhe; ohne shop: exklusive Belohnungen von Aufträgen am Brett
    pants_checker: { slot: 'legs', name: 'Checkerboard trousers', text: 'Black and white squares all the way down. People keep trying to move their pieces across your knees.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    pants_polka: { slot: 'legs', name: 'Polka-dot trousers', text: 'Bubblegum pink with white dots, every one painted by hand. Tinka says she will never do it again.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    pants_patchwork: { slot: 'legs', name: 'Patchwork trousers', text: 'Twenty-two offcuts in five colors, sewn together in the order they fell off the cutting table.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    pants_corduroy: { slot: 'legs', name: 'Corduroy trousers', text: 'Rust-brown and ribbed. They whisper when you walk, like a library that has opinions.', from: 'On the rail at Maison Topdeck.', shop: true },
    pants_pinstripe: { slot: 'legs', name: 'Pinstripe trousers', text: 'Charcoal wool with thin pale stripes. Banker\'s trousers. You feel like charging somebody interest.', from: 'On the rail at Maison Topdeck.', shop: true },
    pants_urban_camo: { slot: 'legs', name: 'Urban camo trousers', text: 'Gray blotches for hiding in a city. There is no city here, so mostly they make you stand out.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    pants_bermuda: { slot: 'legs', name: 'Bermuda shorts', text: 'Teal, with pink and yellow hibiscus. They belong on a beach in a warmer sea. You are wearing them anyway.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    pants_cutoffs: { slot: 'legs', name: 'Denim cut-offs', text: 'Old jeans, cut off high with kitchen scissors. The frayed white threads are part of the look, apparently.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    pants_pajama: { slot: 'legs', name: 'Pajama bottoms', text: 'Pale blue with white stripes, from the sleepwalker in a play. Wearing them outside feels like a dare.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    pants_harlequin: { slot: 'legs', name: 'Harlequin trousers', text: 'Red and black diamonds, from a clown who took himself very seriously. Nobody can tell which way you are walking.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    pants_galaxy: { slot: 'legs', name: 'Galaxy trousers', text: 'Deep violet and full of stars, with a little nebula on one knee. From the astronomer in the second act.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    pants_oilskin: { slot: 'legs', name: 'Oilskin trousers', text: 'Hob\'s spare oilskins, stiff and yellow and smelling faintly of the sea. Water rolls off them like it has been told off.', from: 'Hob might part with a pair, for help with his net.' },
    pants_farm: { slot: 'legs', name: 'Hattie\'s work trousers', text: 'Brown canvas with patched knees and mud up to the shins. Hattie says the mud is "part of the structure".', from: 'From a farm on the high road, for bringing the cows in.' },
    pants_baker: { slot: 'legs', name: 'Baker\'s check trousers', text: 'Fine black-and-white check, the way bakers wear them so the flour does not show. It shows anyway.', from: 'From the bakery, for a morning of a hundred loaves.' },
    pants_smith: { slot: 'legs', name: 'Smithy leathers', text: 'Thick brown leather, scorched in a dozen places by sparks. Vigo had them made when he was your size.', from: 'From the smithy, for a steady hand at the bellows.' },
    pants_referee: { slot: 'legs', name: 'Referee\'s stripes', text: 'Black and white stripes from waist to ankle. Leo says nobody argues with stripes. Leo is wrong, but it helps.', from: 'From the Main Street Championship, for whoever referees it.' },
    pants_morning: { slot: 'legs', name: 'Mayor\'s striped trousers', text: 'Gray morning-dress trousers with a fine stripe. Worn by mayors for photographs. Now worn by you, for everything.', from: 'From the mayor, after an exhibition game.' },
    pants_fleece: { slot: 'legs', name: 'Sheepskin leggings', text: 'Cream wool, still curly, warm enough to sleep outside in. They smell a little of sheep. You stop noticing on day two.', from: 'From the high meadow, after shearing day.' },
    pants_swim_club: { slot: 'legs', name: 'Swim club trousers', text: 'Teal warm-up trousers with white and gold piping, from the breakwater swimming club. Nobody asks if you swim.', from: 'From a swimmer on the breakwater, for timing her laps.' },
    shoes_canvas: { slot: 'feet', name: 'Canvas shoes', text: 'Navy canvas with white toes and white soles. Plain, on purpose. Tinka says you are meant to draw on them.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    shoes_combat: { slot: 'feet', name: 'Combat boots', text: 'Black, up past the ankle, fourteen silver eyelets on each side. Lacing them takes exactly one song.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    shoes_glitter: { slot: 'feet', name: 'Red glitter shoes', text: 'Red with pink sparkles that catch every lamp. You click the heels together sometimes. Nothing happens. Yet.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    shoes_rainbow_sneakers: { slot: 'feet', name: 'Rainbow sneakers', text: 'White sneakers with a stripe of every color down the sides. They go with everything, including nothing.', from: 'On Tinka\'s hook at Maison Topdeck.', shop: true },
    shoes_loafers: { slot: 'feet', name: 'Burgundy loafers', text: 'Dark red leather, no laces, a gold bar across the top. Shoes for people who are never in a hurry.', from: 'On the rail at Maison Topdeck.', shop: true },
    shoes_hiking: { slot: 'feet', name: 'Hiking boots', text: 'Gray and brown, with bright red laces. They have been up Signal Ridge more times than you have.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    shoes_cowboy: { slot: 'feet', name: 'Cowboy boots', text: 'Tan leather up to mid-shin, with gold stitching round the top. The sheep on the high road find them alarming.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    shoes_clogs: { slot: 'feet', name: 'Wooden clogs', text: 'Carved from one piece of wood each, with a red flower painted on the toe. Everyone hears you coming.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    shoes_bunny: { slot: 'feet', name: 'Bunny slippers', text: 'White and fluffy, with pink ears that have seen a lot of pantomime. Technically shoes.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    shoes_waders: { slot: 'feet', name: 'Fishing waders', text: 'Green rubber up over the knees. Odhran\'s old pair. You could stand in the harbor in them, and he has.', from: 'From a fisherman on the breakwater, for minding his lines.' },
    shoes_spikes: { slot: 'feet', name: 'Running spikes', text: 'Neon green, light as a biscuit, with metal spikes under the toes. They want to run up hills. You let them, sometimes.', from: 'From the Signal Tower, for running results to the ridge.' },
    shoes_tap: { slot: 'feet', name: 'Tap shoes', text: 'Black patent with silver plates on the soles. Every step is a small round of applause.', from: 'From a busker on the street, for dealing while she sings.' },
    shoes_postal: { slot: 'feet', name: 'Post Office boots', text: 'Navy boots with a red band round the top, regulation issue for a postal round. They know the way to every door.', from: 'From the post office, for sorting forty years of dead letters.' },
    shoes_light_up: { slot: 'feet', name: 'Light-up sneakers', text: 'White sneakers whose soles flash red, green and blue with every step. Gus swears they are not wired to anything.', from: 'From the arcade, for fixing a cabinet that eats cards.' },
    shoes_plimsolls: { slot: 'feet', name: 'Invitational plimsolls', text: 'White and green tennis shoes, given to the helpers at the Net Green Invitational. Very clean. Keep them that way.', from: 'From the Net Green Invitational, for helping on the day.' },
    // exklusive Hüte und Accessoires aus Aufträgen am Brett (academy/tools/hats2.py, vierte Runde)
    dealer_visor: { slot: 'head', name: 'Dealer\'s visor', text: 'A green see-through eyeshade on a black band, the kind card dealers wore under hot lamps. The table looks greener through it.', from: 'From a judge in training, for quizzing her on the rules.' },
    laurel_wreath: { slot: 'head', name: 'Laurel wreath', text: 'Real laurel, wired into a ring, with a few gold-painted berries. The Back Table League gives one to whoever keeps the scores honest.', from: 'From the Back Table League, at the end of term.' },
    captain_hat: { slot: 'head', name: 'Captain\'s cap', text: 'White top, black band, gold cord and a little anchor. Captain Stroud wore it for thirty years of crossings and never once on land, until now.', from: 'From a captain\'s wheelhouse, for building a deck for his new deckhand.' },
    birdwatcher_hat: { slot: 'head', name: 'Birdwatcher\'s hat', text: 'Olive canvas with a wide soft brim and a pheasant feather in the band. Birds do not care. Birdwatchers nod at you.', from: 'From the bird hide on the saltings, for helping with the autumn count.' },
    jewelers_loupe: { slot: 'face', name: 'Jeweler\'s loupe', text: 'A black eyepiece with a strong little lens, for checking a card\'s print dots and corners. Everything else is a blur.', from: 'For a second opinion on an estate binder.' },
    tortoise_glasses: { slot: 'face', name: 'Tortoiseshell glasses', text: 'Thick dark frames with amber flecks. Plain glass now. Tamsin wore them for twenty years of small print.', from: 'From Old Tamsin on the harbor bench, for reading her small print.' },
    whistle_lanyard: { slot: 'neck', name: 'Referee\'s whistle', text: 'A silver whistle on a red cord. You are not to blow it indoors. You have already blown it indoors.', from: 'From the Sunday games at the mill, for refereeing them.' },
    press_pass: { slot: 'neck', name: 'Press pass', text: 'A laminated card on a blue lanyard: THE UNDERCARD · PRESS. It gets you into nothing, but people stand up straighter.', from: 'From the island\'s card gossip column, for a good tip.' },
    // Spielgestalter 7.12.2026, dritte Runde: frei gezeichnet, aus allen Richtungen stimmig (academy/tools/hats2.py, bags.py)
    hair_bow: { slot: 'head', name: 'Big hair bow', text: 'A red bow with white polka dots, as wide as your face, pinned on top of your hair. Tinka tied it twice and said the second one was "the loud one".', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    antenna_boppers: { slot: 'head', name: 'Antenna boppers', text: 'Two pink pompoms on springs, on a black headband. They wobble when you nod, and you nod a lot more now.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    baseball_cap: { slot: 'head', name: 'Baseball cap', text: 'Red, with a navy peak and a white patch on the front. The peak goes forward. Tinka will not discuss any other direction.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    cowboy_hat: { slot: 'head', name: 'Cowboy hat', text: 'Tan suede, a pinched crown and a brim that curls up at the sides. There are no horses on the island. You check anyway.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    trapper_hat: { slot: 'head', name: 'Trapper hat', text: 'Brown canvas lined with shaggy cream fleece, with flaps that come down over your ears. Built for winters much worse than this one.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    hard_hat: { slot: 'head', name: 'Hard hat', text: 'A yellow builder\'s helmet with a ridge down the middle. Nothing has fallen on you since you put it on. It works.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    head_bandana: { slot: 'head', name: 'Head bandana', text: 'Navy cotton with white dots, tied over your hair with the knot at the back and two tails in your collar. A pirate on his day off.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    jester_hat: { slot: 'head', name: 'Jester\'s cap', text: 'Half red, half green, two floppy points and a gold bell on each. You cannot sneak anywhere in it. That is not what it is for.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    nightcap: { slot: 'head', name: 'Nightcap', text: 'Blue and white stripes, a long floppy tip and a bobble that bumps the back of your neck. You yawn every time you put it on.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    clown_nose: { slot: 'face', name: 'Clown nose', text: 'A round red foam nose. It squeaks, faintly, if somebody presses it, and somebody always presses it.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    glasses_3d: { slot: 'face', name: '3D glasses', text: 'White cardboard, one red lens and one blue. The world looks flatter through them, somehow, not deeper.', from: 'On Tinka\'s hat stands at Maison Topdeck.', shop: true },
    ski_goggles: { slot: 'face', name: 'Ski goggles', text: 'A wide orange mirror lens on a blue strap. There is no snow and no mountain. You wear them on the ferry, against the spray.', from: 'In the tray by the till at Second Draw Pawn & Loan.', shop: true },
    bag_cape: { slot: 'bag', name: 'Purple cape', text: 'Velvet, knee length, fastened at the collar with two gold clasps. It sweeps behind you on the stairs, and you take the stairs more often.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    bag_quiver: { slot: 'bag', name: 'Quiver', text: 'A leather quiver on a strap, with red and white fletchings over your shoulder. The arrows are dowels with no points. It is all for the look.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    velvet_stole: { slot: 'neck', name: 'Velvet stole', text: 'Deep purple velvet over both shoulders, the ends finished in gold braid and fringe. Aurèle draped it on you himself and then stepped back to look for a full minute.', from: 'On the rail at Maison Topdeck.', shop: true },
    ermine_stole: { slot: 'neck', name: 'Ermine stole', text: 'White with little black tips, worn by kings in old paintings. This one is rabbit fur and a felt-tip pen, says Aurèle. Do not tell anyone.', from: 'On the rail at Maison Topdeck.', shop: true },
    feather_boa: { slot: 'neck', name: 'Feather boa', text: 'Long, pink and shedding. You will be finding feathers in your Pockets for a year.', from: 'On the rail at Maison Topdeck.', shop: true },
    ruff_collar: { slot: 'neck', name: 'Ruff collar', text: 'A white pleated collar like the ones in portraits of serious men. It makes looking down at your cards a project.', from: 'On the rail at Maison Topdeck.', shop: true },
    bow_tie: { slot: 'neck', name: 'Red bow tie', text: 'Proper silk, tied by hand. Aurèle will not sell you a clip-on. He will not even say the word.', from: 'On the rail at Maison Topdeck.', shop: true },
    house_scarf: { slot: 'neck', name: 'Striped scarf', text: 'Long, in Academy red and gold stripes. A graduate left it on the Proprietor\'s counter and never came back for it.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    blue_bandana: { slot: 'neck', name: 'Blue bandana', text: 'Navy cotton with white dots, knotted at the neck. Half cowboy, half sailor, all yours.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    lucky_card_pendant: { slot: 'neck', name: 'Lucky card pendant', text: 'A tiny playing card with a red heart, on a leather cord. Whoever wore it before you swore it never lost a game. The Proprietor does not swear to anything.', from: 'In the tray by the till at Second Draw Pawn & Loan.', shop: true },
    flower_lei: { slot: 'neck', name: 'Flower garland', text: 'A string of pink, orange and white paper flowers that hangs down your chest. Merrick says it is "for luck, or summer, whichever comes first".', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    aviators: { slot: 'face', name: 'Aviator sunglasses', text: 'Gold frames, mirrored teal lenses. You can see yourself in them, which is a lot to see.', from: 'In the tray by the till at Second Draw Pawn & Loan.', shop: true },
    round_glasses: { slot: 'face', name: 'Round glasses', text: 'Thin gold wire, perfectly round lenses with no prescription. You look like you have read every rulebook twice.', from: 'On the rail at Maison Topdeck.', shop: true },
    monocle: { slot: 'face', name: 'Monocle', text: 'One lens on a gold chain, worn on the left eye. Aurèle says it is for reading the small print on Spell cards. Nobody believes him.', from: 'On the rail at Maison Topdeck.', shop: true },
    eye_patch: { slot: 'face', name: 'Eye patch', text: 'Black, over your right eye. Merrick swears it came off a real pirate. The pirate, he says, was fine.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    heart_shades: { slot: 'face', name: 'Heart shades', text: 'Two little red hearts on a frame. Everything looks a bit more romantic and a bit less in focus.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    fake_mustache: { slot: 'face', name: 'Fake mustache', text: 'A twirled handlebar mustache that sticks on. Nobody is fooled. Everybody is delighted.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    bag_ladybug_backpack: { slot: 'bag', name: 'Ladybug backpack', text: 'A round red backpack with black spots and a little black head. Small children wave at you now.', from: 'On the hook by Tinka\'s counter at Maison Topdeck.', shop: true },
    bag_teddy_backpack: { slot: 'bag', name: 'Teddy backpack', text: 'A brown bear rides on your back and looks at everyone behind you. Its ears peek over your shoulders.', from: 'On the hook by Tinka\'s counter at Maison Topdeck.', shop: true },
    bag_kitty_window: { slot: 'bag', name: 'Cat-window backpack', text: 'A lilac backpack with a round window, and in the window a stitched orange cat looking out. It has opinions about the weather.', from: 'On the hook by Tinka\'s counter at Maison Topdeck.', shop: true },
    bag_mushroom_satchel: { slot: 'bag', name: 'Toadstool satchel', text: 'A little shoulder bag shaped like a red toadstool, cream stalk and all. Room for one deck and some moss.', from: 'On the hook by Tinka\'s counter at Maison Topdeck.', shop: true },
    bag_turtle_shell: { slot: 'bag', name: 'Turtle-shell backpack', text: 'Green and domed, with yellow seams between the plates. Slow and steady wins, Tinka says, and then she runs off.', from: 'On the hook by Tinka\'s counter at Maison Topdeck.', shop: true },
    bag_guitar_case: { slot: 'bag', name: 'Guitar case', text: 'A brown leather case on a strap, the neck sticking up over your shoulder. There is no guitar in it. There is room for forty decks.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    bag_deck_box: { slot: 'bag', name: 'Deck-box backpack', text: 'Shaped like a giant deck box, navy with a gold pattern like the back of a card. It holds actual deck boxes, which is very confusing.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    bag_potion_bandolier: { slot: 'bag', name: 'Potion bandolier', text: 'A leather strap across your chest with three corked vials, red, blue and green. Colored water, says the Proprietor. Probably.', from: 'On the clothes rack at Second Draw Pawn & Loan.', shop: true },
    bag_jetpack: { slot: 'bag', name: 'Jetpack', text: 'Two silver tanks with red caps and little painted flames. From a play about the moon. It does not fly. You have checked twice.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    bag_dragon_wings: { slot: 'bag', name: 'Dragon-wing pack', text: 'A small purple pack with two leathery wings that stick out behind your shoulders. You walk into doorframes a lot now.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
    bag_angel_wings: { slot: 'bag', name: 'Angel wings', text: 'White feather wings on a hidden harness, edged in lilac. They rustle when you turn round, and people lower their voices near you.', from: 'In Merrick\'s crate of fancy dress, on market days.', shop: true },
  };
  // umbenannte Stücke (vor der Uniform-Regel waren es Jacken): alte Spielstände und Vormerkungen
  const OLD = { denim_jacket: 'denim_shirt', oilskin_coat: 'rollneck' };

  // ── Spielstand ──
  const st = (s) => {
    s = s || S; if (!s) return null; const c = (s.clothes = s.clothes || {}); c.own = c.own || {}; c.wear = c.wear || {}; c.nu = c.nu || {};
    if (c.own.tee == null) c.own.tee = 1;
    for (const sl in DEF) if (c.own[DEF[sl]] == null) c.own[DEF[sl]] = 1;
    for (const o in OLD) { if (c.own[o] != null) { if (c.own[OLD[o]] == null) c.own[OLD[o]] = c.own[o]; delete c.own[o]; } if (c.nu[o]) { c.nu[OLD[o]] = 1; delete c.nu[o]; } }
    for (const sl in c.wear) { const id = c.wear[sl]; if (OLD[id]) c.wear[sl] = OLD[id]; else if (id === 'academy_jacket') delete c.wear[sl]; }
    if (c.own.academy_jacket != null && c.own.uniform_shirt == null) c.own.uniform_shirt = c.own.academy_jacket;
    return c;
  };
  const has = (id) => { const c = st(); return !!(c && c.own[id] != null); };
  const uniform = () => has('academy_jacket');
  // Ohne Jacke gibt es nur das T-Shirt; mit Jacke ist top, was darunter steckt (Standard Hemd und Krawatte)
  const worn = (slot) => {
    const c = st(); if (!c) return slot === 'top' ? 'tee' : null;
    if (slot === 'top' && !uniform()) return 'tee';
    const id = c.wear[slot]; if (id && c.own[id] != null && CAT[id] && CAT[id].slot === slot) return id;
    if (id === '' && !KEEP[slot]) return null;               // abgelegt (z. B. keine Tasche)
    return slot === 'top' ? 'uniform_shirt' : DEF[slot] || null;
  };
  // Schichten für das Bild: Grundfigur (T-Shirt oder Jacke), dann die Slots
  const outfit = () => (uniform() ? ['academy_jacket'] : []).concat(SLOTS.map(worn).filter(Boolean));
  let ver = 0;
  const changed = () => { ver++; try { if (window.PPHeroSync) window.PPHeroSync(); } catch (e) {} };
  function give(id, s) {
    id = OLD[id] || id; const c = st(s); if (!c || !CAT[id]) return false;
    if (c.own[id] != null) return false;
    c.own[id] = (s || S).day || 1; c.nu[id] = 1; changed(); return true;
  }
  function wear(id) {
    const c = st(); if (!c || !CAT[id] || c.own[id] == null) return false;
    if (CAT[id].slot === 'uniform') return false;
    c.wear[CAT[id].slot] = id; delete c.nu[id]; changed(); try { save(); } catch (e) {} return true;
  }
  // Haarfarbe: nur Farben mit Verlauf in index.json (sonst natürlich)
  const hairColor = () => { const c = st(), h = c && c.hc; return h && meta && meta.hairColors && meta.hairColors.ramps[h] ? h : null; };
  function dye(hex) {
    const c = st(); if (!c) return false;
    if (hex && !(meta && meta.hairColors && meta.hairColors.ramps[hex])) return false;
    if ((c.hc || null) === (hex || null)) return false;
    if (hex) c.hc = hex; else delete c.hc;
    cache.clear(); changed(); try { save(); } catch (e) {} return true;
  }
  // ablegen: Slots mit Standard (Tasche) merken sich „nichts“ als '', sonst käme der Standard zurück
  function off(slot) { const c = st(); if (!c || slot === 'top' || KEEP[slot]) return false; if (DEF[slot]) c.wear[slot] = ''; else delete c.wear[slot]; changed(); try { save(); } catch (e) {} return true; }
  // Vormerkungen übernehmen; ab der Jackenausgabe gehören Jacke und Hemd dazu (die Jacke bleibt dann immer an)
  const jacketIssued = (s) => !!(s && (s.flags.jacket_issued || (s.scenesDone && s.scenesDone.quad_jacket)));
  function sync(s) {
    s = s || S; if (!s || !s.flags) return; const c = st(s);
    const owed = s.vars && s.vars.clothes_owed;
    if (owed && owed.length) { for (const id of owed) give(id, s); delete s.vars.clothes_owed; }
    if (jacketIssued(s) && !c.jk) { c.jk = 1; give('academy_jacket', s); give('uniform_shirt', s); delete c.nu.academy_jacket; delete c.nu.uniform_shirt; changed(); }
  }

  // ── Grafik: ein Layer je Datei, geladen erst wenn gebraucht ──
  let meta = null, LAY = new Set();
  const imgs = new Map();   // id → { im, ok, fail }
  try { fetch('assets/clothes/index.json').then(r => r.json()).then(j => { meta = j; LAY = new Set(j.layers || []); for (const b of j.base || []) layer(b); for (const id of outfit()) layer(id); }).catch(() => {}); } catch (e) {}
  // geladenes Bild oder null (lädt dann im Hintergrund nach; ohne Grafik im Index bleibt das Stück unsichtbar)
  function layer(id) {
    const e = imgs.get(id); if (e) return e.ok ? e.im : null;
    if (!meta || !LAY.has(id)) return null;
    const im = new Image(), rec = { im, ok: false }; imgs.set(id, rec);
    im.onload = () => { rec.ok = true; loaded(); }; im.onerror = () => { rec.fail = true; };
    im.src = 'assets/clothes/' + id + '.png';
    return null;
  }
  // nach jedem geladenen Layer (gebündelt): neu zusammensetzen, Held auf der Karte und offene Garderobe neu zeichnen
  let soon = 0; const loadFns = [];
  function loaded() { if (soon) return; soon = setTimeout(() => { soon = 0; cache.clear(); changed(); try { const o = document.querySelector('.cl-wrap'); if (o) paint(o); } catch (e) {} for (const f of loadFns.slice()) { try { f(); } catch (e) {} } }, 0); }
  // bereit, wenn die Grundlayer, die getragene Frisur und Tasche da sind (ohne sie stünde Rowan kurz mit Glatze da)
  const isReady = () => !!(meta && layer('body') && layer('tee_solo') && layer('academy_jacket') && ['hair', 'bag'].every(sl => !LAY.has(worn(sl)) || layer(worn(sl))));
  // Zusammensetzen: body (Glatze, ohne Tasche), Grundfigur (graues T-Shirt bzw. Jacke + Darunter), Tasche, Frisur (lange Haare fallen über den Rücken),
  // dann Hals, Augen, Kopf; der Platz über dem Kopf
  // (headroom) bleibt nur, wenn etwas hineinragt. Fehlt ein Layer noch, entsteht das Bild ohne ihn (wird nach dem Laden ersetzt).
  const cache = new Map(), dyes = new Map();
  // Layer in der Haarfarbe: Frisur und body (dort sind nur die Brauen in einem Haarton); Rowans Töne → Verlauf der Farbe
  function dyed(id, hc) {
    const im = layer(id); if (!im || !hc) return im;
    const k = id + '|' + hc; if (dyes.has(k)) return dyes.get(k);
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0);
    const num = (h) => parseInt(h.slice(1), 16), map = new Map(), hcs = meta.hairColors, to = hcs.ramps[hc];
    hcs.source.forEach((h, i) => map.set(num(h), num(to[i])));
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      if (!a[i + 3]) continue; const v = map.get((a[i] << 16) | (a[i + 1] << 8) | a[i + 2]); if (v == null) continue;
      a[i] = v >> 16; a[i + 1] = (v >> 8) & 255; a[i + 2] = v & 255;
    }
    g.putImageData(d, 0, 0);
    dyes.set(k, c); if (dyes.size > 24) dyes.delete(dyes.keys().next().value);
    return c;
  }
  // Haar unter dem Hut (Spielgestalter 7.12.2026: Hüte sitzen auf dem Kopf, nicht auf dem Haar): je Spalte und Laufphase
  // verschwindet alles Haar bis zum untersten Pixel des Huts; seitlich und unter der Krempe bleibt es stehen
  const lows = new Map(), clips = new Map();
  // Hüte mit Flügeln, Hörnern o. Ä. (nur ein Teil blendet aus) und Stücke auf dem Haar (blenden nichts aus) bringen ihre
  // Spalten in index.json › clip mit: je Laufphase eine Zeichenkette, Zeichen chr(48 + unterste Zeile + 1), '0' = nichts
  function hatLow(hat) {
    if (lows.has(hat)) return lows.get(hat);
    const cl = meta.clip && meta.clip[hat];
    if (cl) {
      const low = cl.length ? Int16Array.from(cl.join(''), (ch) => ch.charCodeAt(0) - 49) : null;
      lows.set(hat, low); return low;
    }
    const im = layer(hat); if (!im) return null;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const a = g.getImageData(0, 0, c.width, c.height).data, fh = meta.frameHeight, rows = meta.rows || 1, low = new Int16Array(c.width * rows).fill(-1);
    for (let r = 0; r < rows; r++) for (let x = 0; x < c.width; x++) for (let y = fh - 1; y >= 0; y--) if (a[((r * fh + y) * c.width + x) * 4 + 3]) { low[r * c.width + x] = y; break; }
    lows.set(hat, low); return low;
  }
  function underHat(im, key, hat) {
    const low = hatLow(hat); if (!low) return im;
    const k = key + '|' + hat; if (clips.has(k)) return clips.get(k);
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0);
    const fh = meta.frameHeight, rows = meta.rows || 1;
    for (let r = 0; r < rows; r++) for (let x = 0; x < c.width; x++) { const l = low[r * c.width + x]; if (l >= 0) g.clearRect(x, r * fh, 1, l + 1); }
    clips.set(k, c); if (clips.size > 24) clips.delete(clips.keys().next().value);
    return c;
  }
  // hc: Haarfarbe nur für dieses Bild (undefined = die gewählte, null = natürlich; unbekannte Farben = natürlich)
  const hcOf = (hc) => (hc === undefined ? hairColor() : hc && meta.hairColors && meta.hairColors.ramps[hc] ? hc : null);
  function compose(ids, hc) {
    hc = hcOf(hc); const key = ids.join(',') + (hc ? '|' + hc : ''); if (cache.has(key)) return cache.get(key);
    const fw = meta.frameWidth, fh = meta.frameHeight, rows = meta.rows || 1, c = document.createElement('canvas'); c.width = fw * 8; c.height = fh * rows;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const jk = ids.includes('academy_jacket');
    const of = (sl) => ids.find(id => CAT[id] && CAT[id].slot === sl);
    const order = ['body', of('legs'), of('feet'), jk ? 'academy_jacket' : 'tee_solo', jk && of('top'), of('bag'), of('hair') || DEF.hair, of('neck'), of('face'), of('head')].filter(Boolean);
    const hat = of('head');
    for (const id of order) {
      const hair = CAT[id] && CAT[id].slot === 'hair';
      let im = hc && (id === 'body' || hair) ? dyed(id, hc) : layer(id);
      if (im && hair && hat) im = underHat(im, id + '|' + (hc || ''), hat);
      if (im) g.drawImage(im, 0, 0);
    }
    // freie Zeilen über dem Kopf: in allen Laufphasen gleich viel abschneiden (sonst springt die Figur beim Gehen)
    let top = meta.headroom;
    for (let r = 0; r < rows; r++) {
      const d = g.getImageData(0, r * fh, c.width, meta.headroom).data; let t = 0;
      scan: for (t = 0; t < meta.headroom; t++) for (let x = 0; x < c.width; x++) if (d[(t * c.width + x) * 4 + 3]) break scan;
      top = Math.min(top, t);
    }
    let out = c;
    if (top > 0) {
      out = document.createElement('canvas'); out.width = c.width; out.height = (fh - top) * rows; const o = out.getContext('2d');
      for (let r = 0; r < rows; r++) o.drawImage(c, 0, r * fh + top, c.width, fh - top, 0, r * (fh - top), c.width, fh - top);
    }
    out.ppNative = true; out.ppDirs = 8; out.ppFW = fw; out.ppRows = rows;   // Zeilen: Stand, linker Fuß vor, rechter Fuß vor
    cache.set(key, out); if (cache.size > 40) cache.delete(cache.keys().next().value);
    return out;
  }
  const sheet = (ids, hc) => (isReady() ? compose(ids || outfit(), hc) : null);
  // eine Ansicht, ganzzahlig vergrößert (Menü) oder in Pixelgröße
  function frame(dir, scale, ids, hc) {
    const sh = sheet(ids, hc); if (!sh) return null; scale = scale || 1;
    const c = document.createElement('canvas'), w = sh.ppFW, h = sh.height / (sh.ppRows || 1); c.width = w * scale; c.height = h * scale;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(sh, ((dir | 0) & 7) * w, 0, w, h, 0, 0, c.width, c.height);
    if (scale === 1) c.ppNative = true;
    return c;
  }
  // Symbol eines Stücks: Rowan mit dem Stück, zugeschnitten auf die Stelle, die sich gegenüber „ohne“ ändert (plus ein Rand), ganzzahlig
  // vergrößert (längste Kante ≈ px Bildpunkte). So bleibt es erkennbar (ein Layer allein sieht nach wenigen Pixeln aus). Für die Kaufoptionen
  // in den Läden und für Listen; null, solange Layer laden. Haarfarbe und übrige Kleidung wie getragen.
  const icons = new Map();
  function itemIcon(id, px) {
    id = OLD[id] || id; px = px || 44; const x = CAT[id]; if (!x || !isReady()) return null;
    const k0 = id + '|' + px + '|' + key(); if (icons.has(k0)) return icons.get(k0);
    const sl = x.slot, jk = uniform() || (sl === 'top' && id !== 'tee') ? ['academy_jacket'] : [];
    const rest = jk.concat(outfit().filter(o => CAT[o].slot !== sl && CAT[o].slot !== 'uniform')), want = layer(id);
    if (!want && LAY.has(id)) return null;                         // Layer lädt noch
    const A = frame(0, 1, rest.concat([id])), B = frame(0, 1, rest); if (!A || !B) return null;
    const w = A.width, h = A.height, da = A.getContext('2d').getImageData(0, 0, w, h).data, db = B.getContext('2d').getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let i = 0; i < w * h; i++) { let d = false; for (let c = 0; c < 4; c++) if (da[i * 4 + c] !== db[i * 4 + c]) d = true; if (d) { const px_ = i % w, py = (i / w) | 0; if (px_ < x0) x0 = px_; if (px_ > x1) x1 = px_; if (py < y0) y0 = py; if (py > y1) y1 = py; } }
    if (x1 < 0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }          // nichts sichtbar (z. B. Hemd unter der Jacke): ganze Figur
    const m = 3; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, k = Math.max(1, Math.floor(px / Math.max(cw, ch))), c = document.createElement('canvas'); c.width = cw * k; c.height = ch * k;
    const o = c.getContext('2d'); o.imageSmoothingEnabled = false; o.drawImage(A, x0, y0, cw, ch, 0, 0, cw * k, ch * k);
    icons.set(k0, c); if (icons.size > 80) icons.delete(icons.keys().next().value); return c;
  }
  // Symbol in eine Leinwand zeichnen (auf einer festen Kachel, mittig); lädt das Layer noch, zeichnet es nach dem Laden nach
  function iconInto(cv, id, px, tile) {
    tile = tile || 56;
    const draw = () => { const ic = itemIcon(id, px); if (!ic) return false; cv.width = tile; cv.height = tile; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, tile, tile); g.drawImage(ic, (tile - ic.width) >> 1, (tile - ic.height) >> 1); return true; };
    cv.width = tile; cv.height = tile; cv.dataset.clIconFor = id;
    if (!draw()) { const f = () => { if (!cv.isConnected && !cv.dataset.clKeep) { const i = loadFns.indexOf(f); if (i >= 0) loadFns.splice(i, 1); return; } if (draw()) { const i = loadFns.indexOf(f); if (i >= 0) loadFns.splice(i, 1); } }; loadFns.push(f); try { layer(id); } catch (e) {} }
    return cv;
  }
  const key = () => (isReady() ? 'c' : 'x') + ver + ':' + outfit().join(',') + ':' + (hairColor() || '');

  const shopItems = (shopId) => shopId === 'campus_store' ? Object.keys(CAT).filter(k => CAT[k].campus).map(k => ({ id: k, name: CAT[k].name, price: CAT[k].campus, sub: CAT[k].sub || '' })) : [];
  const API = { shopItems, CAT, SLOTS, give, has, wear, off, worn, outfit, uniform, sync, sheet, frame, key, dye, hairColor, hairColors: () => (meta && meta.hairColors) || null, onLoaded: (fn) => { loadFns.push(fn); }, name: (id) => (CAT[id] || {}).name || id, itemIcon, iconInto, get ready() { return isReady(); } };
  window.PPClothes = STORY.clothes = API;

  // ── Pockets › Clothes: die Garderobe ──
  let dir = 0, pick = null;
  const DIRN = ['front', 'front right', 'right', 'back right', 'back', 'back left', 'left', 'front left'];
  const owned = () => Object.keys(CAT).filter(has);
  const GRID = () => Object.keys(CAT).filter(id => CAT[id].slot !== 'uniform');
  function html() {
    sync();
    const c = st(), all = GRID(), own = all.filter(has), uni = uniform();
    let h = '<div class="cl-wrap"><div class="cl-stage"><canvas class="cl-big" data-cl-big="1"></canvas>'
      + '<div class="cl-rot"><button data-cl-rot="-1" title="Turn left">&lt;</button><span data-cl-dir="1">' + esc(DIRN[dir]) + '</span><button data-cl-rot="1" title="Turn right">&gt;</button></div>'
      + '<div class="pk-det cl-det" data-cl-det="1"></div></div><div class="cl-side">';
    h += '<div class="note">Collected: ' + own.length + ' / ' + all.length + '. Click a piece to put it on; click a worn bag, hat, scarf or pair of glasses again to take it off. Trousers and shoes are always there to go back to.</div>'
      + '<div class="note">' + (uni ? 'The red Competitive Play jacket is your school uniform: it stays on. Tops are what you wear under it.'
        : 'You are in the gray T-shirt you came in. Once the Academy issues your jacket, tops are what you wear under it.') + '</div>';
    for (const sl of SLOTS) {
      const ids = all.filter(id => CAT[id].slot === sl);
      h += '<div class="hh">' + esc(SLOT_NAME[sl].toUpperCase()) + '</div><div class="cl-grid">';
      // Frisuren: nur die, die man schon hatte, als Übersicht ohne Klick (geschnitten und gefärbt wird im Salon, salon.js)
      if (sl === 'hair') {
        for (const id of ids) if (has(id)) h += '<span class="cl-t cl-ro' + (worn(sl) === id ? ' on' : '') + '" data-cl-hair="' + id + '" title="' + esc(CAT[id].name) + '"><canvas data-cl-icon="' + id + '" width="36" height="72"></canvas></span>';
        h += '</div>' + hairNote(); continue;
      }
      for (const id of ids) {
        if (sl === 'top' && !uni && id !== 'tee' && !has(id)) continue;
        const mine = has(id), on = worn(sl) === id;
        h += '<button class="cl-t' + (mine ? '' : ' no') + (on ? ' on' : '') + (pick === id ? ' sel' : '') + '" data-cl="' + id + '" title="' + esc(mine ? CAT[id].name : '???') + '">'
          + '<canvas data-cl-icon="' + id + '" width="36" height="72"></canvas>' + (mine && c.nu[id] ? '<i class="cl-new">NEW</i>' : '') + '</button>';
      }
      h += '</div>';
    }
    return h + '</div></div>';
  }
  // Haare in der Garderobe: nur Auskunft (Frisur, Farbe) und der Hinweis auf den Salon
  function hairNote() {
    const hc = hairColor(), P = meta && meta.hairColors, pre = hc && P ? P.presets.find(p => p.base === hc) : null, sw = hc && P ? P.ramps[hc] : P ? P.source : null;
    return '<div class="note cl-hc">' + esc(CAT[worn('hair')].name) + ' · ' + esc(!hc ? 'Natural color' : pre ? pre.name : 'Custom color')
      + (sw ? ' <span class="cl-sw"><i style="background:' + sw[4] + '"></i><i style="background:' + sw[3] + '"></i><i style="background:' + sw[2] + '"></i></span>' : '')
      + '<br>Cut and color are changed at Sal\'s Barbershop on Main Street.</div>';
  }
  // Vorschau-Bildchen eines Kleidungsstücks: Rowan von schräg vorn damit (fehlende: nur der Umriss in Schattenblau)
  function icon(cv, id) {
    const sl = CAT[id].slot, jk = uniform() || (sl === 'top' && id !== 'tee') ? ['academy_jacket'] : [];
    const ids = jk.concat(outfit().filter(o => CAT[o].slot !== sl && CAT[o].slot !== 'uniform'), [id]), f = frame(1, 2, ids); if (!f) return;
    cv.width = f.width; cv.height = f.height; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0);
    if (!has(id)) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3e3e51'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; }
  }
  // Bildchen erst zeichnen (und ihre Layer erst laden), wenn sie in Sicht kommen: bei hunderten Stücken lädt die Garderobe nur,
  // was man sieht
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); e.target.dataset.clSeen = '1'; icon(e.target, e.target.dataset.clIcon); } }, { rootMargin: '160px' }) : null;
  function paint(o) {
    const big = o.querySelector('[data-cl-big]');
    if (big) { const f = frame(dir, 6); if (f) { big.width = f.width; big.height = f.height; const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0); } }
    o.querySelectorAll('[data-cl-icon]').forEach(cv => { if (io && !cv.dataset.clSeen) io.observe(cv); else icon(cv, cv.dataset.clIcon); });
  }
  // Detailfeld unter der Figur (immer sichtbar, auch wenn die Liste gerollt ist)
  function detHtml() {
    const x = pick && CAT[pick], uni = uniform();
    if (!x) return '<div class="note">Click a piece to see it here.</div>';
    return '<div><b>' + esc(has(pick) ? x.name : '???') + '</b>' + (worn(x.slot) === pick ? ' <span class="note">(wearing)</span>' : x.slot === 'top' && !uni && has(pick) ? ' <span class="note">(goes under the Academy jacket)</span>' : '') + '<br>'
      + esc(has(pick) ? x.text : 'Not yet yours. ' + (x.from || '')) + '</div>';
  }
  // Nach einem Klick NICHT das ganze Fenster neu bauen (das ließ alle Kacheln kurz leer blitzen): Markierungen, Detail und Bildchen
  // an Ort und Stelle nachziehen. Die Bildchen zeichnen synchron in dieselbe Leinwand (kein Zwischenbild), die noch nicht sichtbaren
  // kommen später über den IntersectionObserver mit der neuen Kleidung.
  function upd(o) {
    const c = st();
    o.querySelectorAll('[data-cl]').forEach(b => {
      const id = b.dataset.cl, x = CAT[id]; b.classList.toggle('on', worn(x.slot) === id); b.classList.toggle('sel', pick === id);
      if (c && !c.nu[id]) { const nw = b.querySelector('.cl-new'); if (nw) nw.remove(); }
    });
    o.querySelectorAll('.cl-ro').forEach(b => b.classList.toggle('on', worn('hair') === b.dataset.clHair));
    const d = o.querySelector('[data-cl-det]'); if (d) d.innerHTML = detHtml();
    const dn = o.querySelector('[data-cl-dir]'); if (dn) dn.textContent = DIRN[dir];
    paint(o);
  }
  function bind(o, redraw) {
    const d = o.querySelector('[data-cl-det]'); if (d) d.innerHTML = detHtml();
    paint(o);
    o.querySelectorAll('[data-cl-rot]').forEach(b => b.onclick = () => { dir = (dir + Number(b.dataset.clRot) + 8) % 8; try { sfx('ui_click', .3); } catch (e) {} upd(o); });
    o.querySelectorAll('[data-cl]').forEach(b => b.onclick = () => {
      const id = b.dataset.cl, x = CAT[id]; pick = id;
      if (has(id)) {
        if (worn(x.slot) === id && x.slot !== 'top' && !KEEP[x.slot]) off(x.slot); else wear(id);
        try { sfx('booster_card_whoosh', .22); } catch (e) {}
      } else { try { sfx('ui_cancel', .3); } catch (e) {} }
      const c = st(); if (c) delete c.nu[id];
      upd(o);
    });
    // „NEW“ bleibt am Stück, bis man es anklickt oder anzieht
  }
  (window.PPPocketsExtra = window.PPPocketsExtra || []).push({ id: 'clothes', label: 'Clothes', count: () => GRID().filter(has).length, html, bind });
  const css = document.createElement('style');
  css.textContent = '.cl-wrap{display:flex;gap:16px;align-items:flex-start}.cl-stage{flex:0 0 190px;width:190px;text-align:center;position:sticky;top:6px}.cl-det{margin:8px 0 0;text-align:left;font-size:15px;line-height:1.05;display:block}.cl-det b{font-size:14px}.cl-big{max-width:100%;height:auto}'
    + '.cl-big{image-rendering:pixelated;display:block;background:#1a1a2e;box-shadow:0 0 0 2px #3e3e51;padding:8px;margin:0 auto}'
    + '.cl-rot{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:8px}.cl-rot span{min-width:84px;font-size:13px;color:var(--dim)}'
    + '.cl-side{flex:1 1 auto;min-width:0}.cl-grid{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}'
    + '.cl-t{position:relative;padding:3px;line-height:0;background:#1a1a2e;box-shadow:0 0 0 2px #3e3e51}.cl-t canvas{image-rendering:pixelated;display:block}'
    + '.cl-t.on{box-shadow:0 0 0 2px #fbc86a,0 0 0 4px #12101f}.cl-t.sel:not(.on){box-shadow:0 0 0 2px #9ba3ca}'
    + '.cl-new{position:absolute;right:-4px;top:-6px;font-style:normal;font-size:10px;line-height:1;padding:2px 3px;background:#fbc86a;color:#12101f}'
    + '.cl-ro{display:inline-block}.cl-hc{margin:0 0 6px}.cl-sw{display:inline-flex;vertical-align:middle;margin-left:4px;padding:2px;background:#1a1a2e;box-shadow:0 0 0 2px #3e3e51}.cl-sw i{display:block;width:5px;height:12px}'
    + '.opt-cl{display:flex!important;align-items:center;gap:12px}.opt-ic{flex:0 0 auto;width:56px;height:56px;image-rendering:pixelated;background:#1a1a2e;box-shadow:0 0 0 2px #3e3e51}.opt-cl:hover .opt-ic,.opt-cl:focus-visible .opt-ic{box-shadow:0 0 0 2px #fbc86a}'
    + '@media (max-width:560px){.cl-wrap{flex-direction:column;align-items:stretch}}';
  document.head.append(css);

  // Spielstand nach dem Laden und nach jedem Schritt nachziehen (Vormerkungen, Jacke)
  const baseRefresh = window.refresh;
  if (typeof baseRefresh === 'function') window.refresh = function () { try { sync(); } catch (e) {} return baseRefresh.apply(this, arguments); };
  try { sync(); } catch (e) {}
})();
