<script>/* 93-talk-sd.js */
// BAUSTEINE FÜR TAGES-DIALOGE (sd_<figur>_<tag>_<abschnitt>, 91s-schedule.js): die einmaligen, frischen Gespräche eines Tagesplan-Abschnitts.
//   STORY.sd.scene(id, tag, slot, steps)  legt scene("sd_<id>_<tag>_<slot>") an: Ansicht übernehmen, Schritte, Pauschalzeit, Ende.
//   STORY.sd.say(id, text, opt) → { say: id, text, alias } · STORY.sd.me(text) → { say: "rowan", text }
//   STORY.sd.RANK(s) Platz von Rowans Team in der Rallye (1–12) · STORY.sd.fish(id) Fischname des Teams, in dem die Figur lief ("Eels")
//   STORY.sd.rank(id) Platz des Teams der Figur (1–12) bzw. 0 · STORY.sd.team(id) Teamschlüssel · STORY.sd.mates(id) die beiden anderen
// Die Hülle (Fragerunde, Deck, Geschenk, Duell) kommt von 99-talk-route.js; der Abschnitt selbst steht im Plan (91u-plans-*.js).
(function (world, scene) {
const OUTSIDE = (s) => typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside;
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const say = (id, text, o) => Object.assign({ say: id, text, alias: AL(id) }, o || {});
const me = (text, o) => Object.assign({ say: "rowan", text }, o || {});
const RLX = () => STORY.rally || {};
const team = (id) => { const T = RLX().TEAMS || {}; return Object.keys(T).find(k => (T[k].members || []).indexOf(id) >= 0) || null; };
const mates = (id) => { const k = team(id), T = RLX().TEAMS || {}; return k ? T[k].members.filter(m => m !== id) : []; };
const fish = (id) => { const k = team(id), F = RLX().FISH || {}; return k ? (F[k] || k) : ""; };
const RANK = (s) => (RLX().rank ? RLX().rank(s) : 0);
const rank = (id, s) => { const k = team(id); if (!k || !RLX().standings) return 0; return RLX().standings(s).findIndex(r => r.k === k) + 1; };
function mk(id, tag, slot, steps, o) {
  o = o || {};
  scene("sd_" + id + "_" + tag + "_" + slot, { steps: [
    { bg: "@view", when: OUTSIDE },
    ...steps,
    { talk: true, time: o.time || 5 },
    { end: true }
  ] });
}
STORY.sd = { scene: mk, say, me, RANK, rank, fish, team, mates };
})(defineWorld, defineScene);
</script>
