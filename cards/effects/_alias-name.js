'use strict';
// ═══════════════════════════════════════════
//  SHARED: ZUSATZNAMEN (W73c, Shroomasaur)
//
//  „… give this Creature the name of any other card IN ADDITION to its own name for the rest of the turn."
//  Der Zusatzname hängt an der Instanz (`counters._zusatzName`); die Engine räumt ihn zu Beginn des nächsten Zuges ab. Wo ein Skript fragt „heißt diese Karte X?" — und X NICHT die Karte
//  selbst ist (eine ANDERE Karte zählt, sucht oder beschränkt Karten dieses Namens: Damus/Armageddon zählen „Ifrit", „You can only control 1 X" …) —, fragt es hier statt `inst.name === X`.
//  NICHT hierher gehören Stellen, an denen der Name nur die IDENTITÄT einer Karte mit eigener Wirkung bedeutet (das Skript der Karte selbst, Engine-Funde „die gerade gespielte Instanz"):
//  der Zusatzname gibt keine Wirkung, nur den Namen.
// ═══════════════════════════════════════════

/**
 * ALLE Zusatznamen einer Instanz oder eines Todesdatensatzes, der jüngste zuerst: jeder gilt „for the rest of the turn", ein zweiter im selben Zug (Field Standard, Megu) löscht den ersten nicht.
 */
function zusatzNamen(x) {
  const c = x?.counters;
  if (c?._zusatzName) return [c._zusatzName, ...(c._zusatzNamenFrueher || [])];
  return x?.zusatzNamen?.length ? x.zusatzNamen : x?.zusatzName ? [x.zusatzName] : [];
}

/** Trägt die Instanz (oder ein Objekt mit `name`/`counters`) den Namen `name` — eigenen ODER Zusatznamen? */
function hatName(inst, name) {
  if (!inst) return false;
  return inst.name === name || zusatzNamen(inst).includes(name);
}

/** Trägt sie irgendeinen Namen aus `sammlung` (Set oder Array)? */
function hatNameIn(inst, sammlung) {
  if (!inst || !sammlung) return false;
  const hat = typeof sammlung.has === 'function' ? (n) => sammlung.has(n) : (n) => sammlung.includes(n);
  return hat(inst.name) || zusatzNamen(inst).some(hat);
}

/** Alle Namen der Instanz, die in `sammlung` stehen (für „verschiedene Namen zählen"). */
function namenIn(inst, sammlung) {
  if (!inst || !sammlung) return [];
  const hat = typeof sammlung.has === 'function' ? (n) => sammlung.has(n) : (n) => sammlung.includes(n);
  const out = [];
  if (hat(inst.name)) out.push(inst.name);
  for (const z of zusatzNamen(inst)) if (hat(z) && !out.includes(z)) out.push(z);
  return out;
}

/** Der (jüngste) Zusatzname einer Instanz — oder eines Ereignis-Datensatzes (Tod/Eintritt tragen `zusatzName`), sonst `null`. */
function zusatz(x) {
  if (!x) return null;
  return zusatzNamen(x)[0] || null;
}

/**
 * Namensfamilien („X of Kings", Spider, Loyal …): trifft `fn(name)` auf den eigenen Namen ODER den Zusatznamen der Instanz zu?
 * `fn` bekommt je einen Namen (String); `x` darf eine Instanz oder ein Datensatz mit `name` sein.
 */
function anyName(x, fn) {
  if (!x) return false;
  if (x.name != null && fn(x.name)) return true;
  return zusatzNamen(x).some(z => z !== x.name && !!fn(z));
}

module.exports = { zusatzNamen, hatName, hatNameIn, namenIn, zusatz, anyName };
