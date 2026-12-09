// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
// TOWN RALLY, Station „nell“ (Murmel gold): Versteckspiel in den Old Lanes rund um Well Court, Gastgeberin Nell Fairweather (Stadtkind,
// 94-town-b.js). Kern: 97-rally.js.
//   · Nell (an der Well Court) versteckt sich an einer von sechs Stellen (HIDE, Klickstellen über RL.SPOTS, nur solange sie versteckt
//     ist). Jede Stelle hat drei Merkmale: Geräusch (hohl / Klimpern / Knarren), Geruch (Kohlenrauch / Brot / altes Bier = Schmiede,
//     Bäckerei, Ash and Ante) und Anblick (ein Deckel fiel zu / Füße verschwanden unter etwas / ein Stapel wackelte). Jeder Wert passt
//     zu genau zwei Stellen, zwei Merkmale zusammen zu genau einer.
//   · Anwohner geben je EIN Merkmal der aktuellen Stelle: Vigo (vor der Schmiede) das Geräusch, Maeve (vor dem Ash and Ante) den Geruch,
//     Clementine (an der Well Court) den Anblick. Victoria zählt beim Start die sechs Stellen auf.
//   · Falsch geschaut → Nell wechselt das Versteck (nie dieselbe Stelle, nie die eben durchsuchte), die Anwohner haben das gesehen und
//     sagen Neues. Wiederholbar ohne Grenze, keine Lösung nach Fehlversuchen. Gefunden = Murmel.
//   · Figuren: Nell mit RL.npc an der Well Court, solange sie nicht versteckt ist; die drei Anwohner nur während des Versteckens.
//   · Belohnung: RL.MARBLE("nell"), RL.PICK (1 aus 3), 2 Rally Tokens (Nell hat sie „gefunden“).
// ZUSTAND: RL.sst(s, "nell") = { intro, hiding (0/1), spot (0–5), moves, looks, asked: {vigo|maeve|clem: Zug}, found }.
(function (world, scene) {
const RL = STORY.rally;
if (!RL || !RL.station) return;
const ID = "nell", LID = "w_well_court";
const SS = (s) => RL.sst(s, ID);
const MET_ = (s, id) => !!(s.flags || {})["met_" + id];
const MEET = (id, full) => ({ run: (s) => { s.names = s.names || {}; if (!s.names[id]) s.names[id] = full; s.flags["met_" + id] = true; } });
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;

// ═══════════ Verstecke ═══════════
// snd: 0 hohl, 1 Klimpern, 2 Knarren · smell: 0 Rauch (Schmiede), 1 Brot (Bäckerei), 2 Bier (Ash and Ante) · sight: 0 Deckel, 1 darunter, 2 Stapel
const HIDE = [
  { label: "Rain barrel at the smithy", map: "old_lanes", tx: 35, ty: 30, snd: 0, smell: 0, sight: 0,
    look: "You lift the lid of the old rain barrel by the smithy. It has been dry since spring: a spider, a dead leaf, no Nell." },
  { label: "Horseshoe bench at the smithy", map: "old_lanes", tx: 40, ty: 31, snd: 1, smell: 0, sight: 1,
    look: "You crouch and look under Vigo's bench, where the horseshoes hang on nails. Soot, a lost glove, no Nell." },
  { label: "Bread crates at the bakery", map: "old_lanes", tx: 20, ty: 30, snd: 0, smell: 1, sight: 2,
    look: "You lean round the stack of empty bread crates beside De Wit's. Crumbs, a sparrow, a smell of yesterday's loaves." },
  { label: "Back steps of the bakery", map: "old_lanes", tx: 18, ty: 28, snd: 2, smell: 1, sight: 1,
    look: "You look under the bakery's wooden steps. A cobweb, a bottle cap, a very old bun." },
  { label: "Cellar hatch of the Ash and Ante", map: "old_lanes", tx: 1, ty: 29, snd: 2, smell: 2, sight: 0,
    look: "You heave up the cellar hatch of the Ash and Ante. Barrels, a ladder, the dark. Nobody giggling in it." },
  { label: "Bottle crates at the Ash and Ante", map: "old_lanes", tx: 2, ty: 31, snd: 1, smell: 2, sight: 2,
    look: "You peer behind the stacked crates of empties outside the Ash and Ante. Glass, a wasp, nothing with bare feet." },
];
RL.NELL_HIDE = HIDE;
const SND = [
  "\"Hm. Between two blows I heard a knock. Hollow. Wood with nothing inside it, or nothing much.\"",
  "\"Hm. A jingle. Many small hard things knocking together. Not my anvil. My anvil does not jingle.\"",
  "\"Hm. Old wood. A creak, long, as if something took a weight it was not built for.\"" ];
const SMELL = [
  "\"Wind's coming down the lane. Coal smoke on it. Under the smoke, licorice. The licorice is her.\"",
  "\"Wind's coming down the lane. Warm bread on it. Under the bread, licorice. The licorice is her.\"",
  "\"Wind's coming down the lane. Old beer on it. My yard. And licorice. If she's in my yard, I'm counting her as a customer.\"" ];
const SIGHT = [
  "\"Something shut, dear. A lid. Thump. Like a letterbox, only bigger and with a child in it, I expect.\"",
  "\"Two bare feet, dear, disappearing under something. Very quick. Very grubby.\"",
  "\"Something tall wobbled, dear, and didn't fall. Somebody steadied it from behind. Somebody small.\"" ];

const NEW_SPOT = (s, not) => { const z = SS(s), cand = []; for (let i = 0; i < HIDE.length; i++) if (i !== z.spot && i !== not) cand.push(i); z.spot = cand[Math.floor(Math.random() * cand.length)]; };
const HIDING = (s) => RL.on(s) && !!SS(s).hiding && !RL.has(s, ID);

RL.station({ id: ID, name: "Hide and Seek", place: LID, host: "nell", color: "gold",
  clue: "Ready or not: the Magpie hides in the Old Lanes.", note: "Well Court in the Old Lanes. The neighbors are nosy; ask them." });
RL.npc("nell", LID, ["old_lanes", 29, 32], "rl_nell", (s) => !SS(s).hiding);
RL.npc("vigo", LID, ["old_lanes", 37, 29], "rl_nell_vigo", HIDING, { tag: "nell" });
RL.npc("maeve", LID, ["old_lanes", 6, 28], "rl_nell_maeve", HIDING, { tag: "nell" });
RL.npc("clementine", LID, ["old_lanes", 21, 33], "rl_nell_clem", HIDING, { tag: "nell" });
RL.SPOTS.push(() => {
  if (typeof S === "undefined" || !S || !HIDING(S)) return [];
  return HIDE.map((h, i) => ({ id: "rl_nell:" + i, label: h.label, map: h.map, tx: h.tx, ty: h.ty, lid: LID, action: { id: "rl_nell_look_" + i, scene: "rl_nell_look_" + i } }));
});

// ═══════════ Nell ═══════════
scene("rl_nell", { steps: [
  { when: (s) => RL.has(s, ID), say: "nell", text: "\"Found me once. Doesn't count twice.\" She grins with the gap in her teeth. \"Go on, you've got marbles to get. I've got pockets to fill.\"" },
  { when: (s) => !RL.has(s, ID) && RL.on(s) && RL.marbles(s) >= RL.NEED, say: "nell", text: "\"Five! You've got five! Go, go, the square, everybody's shouting! I'll hide from somebody else.\"" },
  { when: (s) => !RL.has(s, ID) && !RL.on(s), say: "nell", text: "\"No more hiding. The committee said. The committee's got a whistle and Dot.\"" },
  { when: (s) => !RL.open(s, ID), end: true },
  { when: (s) => !SS(s).intro, text: "Something tugs your sleeve. A thin, barefoot girl in a fisherman's jacket three sizes too big grins up at you. In her fist, held up between finger and thumb, a marble shines like a drop of honey." },
  { when: (s) => !SS(s).intro && !MET_(s, "nell"), say: "nell", text: "\"Nell. I'm a station. Nobody asked me. I asked me.\"", alias: AL("nell") },
  { when: (s) => !SS(s).intro && !MET_(s, "nell"), ...MEET("nell", "Nell Fairweather") },
  { when: (s) => !SS(s).intro && MET_(s, "nell"), say: "nell", text: "\"It's you! I'm a station. Nobody asked me. I asked me.\"" },
  { when: (s) => !SS(s).intro, say: "nell", text: "\"Gold marble. Real gold. Not real gold. The committee gave it me 'cause nobody can find me. Dot can't find me. Dot's been trying for three years.\"" },
  { when: (s) => !SS(s).intro, say: "nell", text: "\"Hide and seek. I hide round here, you find me. Look in the wrong place and I move, 'cause I'll hear you. The neighbors'll tell you stuff. They always tell Dot stuff.\"" },
  { when: (s) => !SS(s).intro, say: "victoria", text: "\"There are six places near Well Court a person her size fits: the rain barrel and the horseshoe bench at the smithy, the bread crates and the back steps at the bakery, the cellar hatch and the bottle crates at the Ash and Ante.\"" },
  { when: (s) => !SS(s).intro, say: "nell", text: "\"...How d'you know that.\"" },
  { when: (s) => !SS(s).intro, say: "victoria", text: "\"I looked.\"" },
  { when: (s) => !SS(s).intro, say: "ashton", text: "\"And what shall I do?\"" },
  { when: (s) => !SS(s).intro, say: "nell", text: "\"You stand there. You're shiny. You're bait.\"" },
  { when: (s) => !SS(s).intro, run: (s) => { SS(s).intro = 1; } },
  { when: (s) => !!SS(s).intro && (SS(s).moves || 0) > 0, say: "nell", text: "\"Again? You're not bad. You're not good. Again!\"" },
  { choice: [
    { text: "\"Ready. Go and hide.\"", hint: "Hide and seek", goto: "hide" },
    { text: "\"Not yet.\"", steps: [{ say: "nell", text: "\"Not yet's fine. I'm good at waiting. I'm good at everything except school.\"" }] }] },
  { end: true },
  { label: "hide" },
  { say: "nell", text: "\"Count to twenty! Out loud! With your eyes shut! No peeking, the shiny one's watching you!\"" },
  { sfx: "booster_card_whoosh", text: "You get as far as three. Bare feet slap on the cobbles, a jacket flaps round a corner, and then there is nothing in Well Court but the fig tree and the well." },
  { run: (s) => { const z = SS(s); z.hiding = 1; z.asked = {}; NEW_SPOT(s, -1); } },
  { say: "victoria", text: "\"One neighbor will give us one sense. Two senses should be enough to tell six places apart.\"" },
] });

// ═══════════ Anwohner ═══════════
const ASK = (k) => ({ run: (s) => { const z = SS(s); z.asked = z.asked || {}; z.asked[k] = (z.moves || 0) + 1; } });
const AGAIN = (k) => (s) => { const z = SS(s); return !!(z.asked && z.asked[k] === (z.moves || 0) + 1); };
scene("rl_nell_vigo", { steps: [
  { when: (s) => !MET_(s, "vigo"), text: "In the doorway of the smithy stands a bald man as big as the door, gray beard tucked into a scorched leather apron, a hammer hanging from one hand like a spoon." },
  { when: (s) => !MET_(s, "vigo"), say: "vigo", text: "\"Hm. Vigo. Stahl. I make hooks and hinges.\" He looks down the lane. \"And I am a witness, it seems.\"", alias: AL("vigo") },
  { when: (s) => !MET_(s, "vigo"), ...MEET("vigo", "Vigo Stahl") },
  { when: AGAIN("vigo"), say: "vigo", text: "\"Hm. Same as before. I do not hear things twice.\"" },
  { when: (s) => !AGAIN("vigo")(s), say: "vigo", text: "\"The little magpie. Hm. I was at the anvil. I did not see. But I heard.\"" },
  { say: "vigo", text: (s) => SND[HIDE[SS(s).spot || 0].snd] },
  ASK("vigo"),
  { when: (s) => !SS(s).vigoAsh, say: "ashton", text: "\"Hollow, jingling, creaking. You'd make a splendid music critic, Mr. Stahl.\"" },
  { when: (s) => !SS(s).vigoAsh, say: "vigo", text: "\"Hm.\" It is impossible to tell whether that is a yes.", run: (s) => { SS(s).vigoAsh = 1; } },
] });
scene("rl_nell_maeve", { steps: [
  { when: (s) => !MET_(s, "maeve"), text: "Outside the Ash and Ante a tall woman with a copper braid is chalking tonight's specials on a board, counting under her breath." },
  { when: (s) => !MET_(s, "maeve"), say: "maeve", text: "\"Fourteen, fifteen. New faces. Three of them.\" A chalk mark. \"Maeve Tolland. This is my house. You're looking for the Fairweather girl.\"", alias: AL("maeve") },
  { when: (s) => !MET_(s, "maeve"), ...MEET("maeve", "Maeve Tolland") },
  { when: AGAIN("maeve"), say: "maeve", text: "\"Same as I said. I don't say things twice. I count them.\"" },
  { when: (s) => !AGAIN("maeve")(s), say: "maeve", text: "\"Didn't see her. Smelled her. Nobody gets past my door without me knowing what they had for lunch.\"" },
  { say: "maeve", text: (s) => SMELL[HIDE[SS(s).spot || 0].smell] },
  ASK("maeve"),
  { when: (s) => !SS(s).maeveVic, say: "victoria", text: "\"Coal smoke is the smithy. Bread is the bakery. Old beer is here.\" She says it the way other people tick a list. \"That leaves two places each.\"", run: (s) => { SS(s).maeveVic = 1; } },
] });
scene("rl_nell_clem", { steps: [
  { when: (s) => !MET_(s, "clementine"), text: "On the bench by the well sits a tiny woman with a white bun skewered by three pencils, sorting letters on her knee and watching the whole court over her spectacles." },
  { when: (s) => !MET_(s, "clementine"), say: "clementine", text: "\"Clementine Arbuckle. Postmistress. Tea break.\" She squares the letters. \"I see everything in this court, dear. It's very tiring.\"", alias: AL("clementine") },
  { when: (s) => !MET_(s, "clementine"), ...MEET("clementine", "Clementine Arbuckle") },
  { when: AGAIN("clem"), say: "clementine", text: "\"I told you, dear. Speak up if you didn't hear. I always hear.\"" },
  { when: (s) => !AGAIN("clem")(s), say: "clementine", text: "\"The Fairweather girl? She went by like a parcel nobody signed for. I didn't see where. I saw what.\"" },
  { say: "clementine", text: (s) => SIGHT[HIDE[SS(s).spot || 0].sight] },
  ASK("clem"),
] });

// ═══════════ Suchen ═══════════
HIDE.forEach((h, i) => scene("rl_nell_look_" + i, { steps: [
  { when: (s) => !HIDING(s), end: true },
  { when: (s) => SS(s).spot !== i, text: h.look },
  { when: (s) => SS(s).spot === i, text: h.look.split(".")[0] + ". And two eyes look back at you, and a gap where a front tooth should be." },
  { when: (s) => SS(s).spot === i, jump: "found" },
  // falsch: Nell zieht um
  { run: (s) => { const z = SS(s); z.moves = (z.moves || 0) + 1; z.looks = (z.looks || 0) + 1; NEW_SPOT(s, i); RL.miss(s, ID); }, sfx: "ui_cancel" },
  { text: "Behind you, somewhere else in the Lanes, a giggle and the slap of bare feet on cobbles. Then quiet. She's moved." },
  { when: (s) => (SS(s).moves || 0) === 1, say: "victoria", text: "\"The neighbors will have seen her go. What they told us before is about the old hiding place.\"" },
  { when: (s) => (SS(s).moves || 0) === 3, say: "ashton", text: "\"I'm beginning to think she's not hiding from us so much as performing for us. I respect that enormously.\"" },
  { end: true },
  { label: "found" },
  { sfx: "reveal", say: "nell", text: "\"AWW.\" She unfolds out of the hiding place like a pocketknife. \"Nobody finds me! Dot never finds me! How'd you find me?\"" },
  { say: "victoria", text: (s) => (SS(s).moves || 0) === 0 ? "\"We asked the neighbors, and then we listened to them.\"" : "\"We asked the neighbors. Twice. They were very patient.\"" },
  { say: "nell", text: "\"Neighbors. Snitches, the lot of them.\" She doesn't sound sorry. She sounds proud of the Lanes." },
  { run: (s) => { const z = SS(s); z.hiding = 0; z.found = 1; } },
  { say: "nell", text: "\"Here. Gold marble. I didn't even breathe on it.\" She breathes on it, polishes it on her jacket, and drops it in your palm." },
  RL.MARBLE(ID),
  { say: "nell", text: "\"And the committee left cards for whoever found me. Nobody was gonna. Pick one before I find it first.\"" },
  ...RL.PICK({ prompt: "Nell turns out a pocket: three cards, slightly warm. Pick one for your rally box." }),
  { say: "nell", text: "\"And these.\" Two brass coins with the town crest. \"Found 'em. Things get lost. I find them. It's a service.\"" },
  RL.TOKENS(2, "From Nell. Found, she says."),
  { say: "ashton", text: "\"Bait, she called me. I've been called worse by people with shoes.\"" },
] }));
})(defineWorld, defineScene);
