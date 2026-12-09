<script>/* 60v-visitor-host.js */
// WER WIRD DER HOST? (Spielgestalter, 9.12.2026; Bibel plot.HOSTS._common.pick)
//   Der Besucher übernimmt im Morgengrauen von Tag 27 Rowans Romance-Partnerin. Entschieden wird in der Nacht von Tag 26:
//   1) die feste Route (STORY.romance.route: pippa, inya, marit, fiona; sunny über die späte Route),
//   2) sonst Freya, wenn zwischen ihnen irgendetwas war (ein Abend, eine Nacht) und Rowan es nicht beendet hat (freya_ended),
//   3) sonst die Kandidatin mit der höchsten Affinität (aff_<id>; Freya nur, wenn nicht beendet); Gleichstand nach HOST_ORDER.
//   STORY.visitorHost(s) liefert die id; Akt 2 legt sie in der Nacht von Tag 26 als s.vars.host ab und liest danach nur noch die.
//   Vorher wird niemand hervorgehoben: Akt-1-Szenen dürfen diese Funktion nicht lesen.
(function () {
const HOST_ORDER = ["sunny", "fiona", "pippa", "marit", "inya", "freya"];
const ROUTES = ["pippa", "inya", "marit", "fiona", "sunny"];
const freyaHad = (s) => { const f = s.flags || {}, v = s.vars || {};
  return !f.freya_ended && (!!f.freya_slept || (v.freya_visits || 0) > 0 || (v.freya_nights || 0) > 0); };
STORY.HOST_ORDER = HOST_ORDER;
STORY.visitorHost = (s) => {
  const v = s.vars || {}, f = s.flags || {};
  if (v.host) return v.host;
  const R = STORY.romance, route = R && R.route ? R.route(s) : (v.romance_route || null);
  if (route && ROUTES.indexOf(route) >= 0) return route;
  if (freyaHad(s)) return "freya";
  let best = null, bestA = -Infinity;
  for (const id of HOST_ORDER) {
    if (id === "freya" && f.freya_ended) continue;
    const a = v["aff_" + id] || 0;
    if (a > bestA) { best = id; bestA = a; }
  }
  return best;
};
})();
</script>
