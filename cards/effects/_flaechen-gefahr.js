'use strict';
// ═══════════════════════════════════════════
//  CPU-Baustein: Enthält das Deck des Gegners überhaupt Flächenschaden an Creatures?
//
//  Spielgestalter 29.12.2026 (Deepsea Idol): „Sie ist extrem wertvoll gegen Decks, die Flächenschaden an Creatures verursachen können, aber wertlos gegen Decks, die das nicht tun.
//  … Dazu ist es erlaubt, dass die CPU das Deck ihres Gegners durchleuchtet und checkt, ob *überhaupt* AoE darin enthalten ist." — nur für diese Ja/Nein-Frage und ihre Dichte.
//  Erkannt am Karten-Vertrag `hitsMultipleTargets` (dazu wenige Texte ohne die Flagge) und dem Wort „damage"; keine Kartennamen.
// ═══════════════════════════════════════════
const { loadCardEffect } = require('./_loader');

const TEXT = /\bdamage[^.]{0,60}\bto (?:all|every|each)\b|deal[^.]{0,40} damage to (?:them|those)\b/i;
const _merk = new Map();

/** Kann diese Karte mehreren Creatures auf einmal schaden? */
function istFlaechenKarte(engine, name) {
  if (_merk.has(name)) return _merk.get(name);
  const text = String(engine._getCardDB()[name]?.effect || '').replace(/\n/g, ' ');
  let ja = false;
  if (/damage/i.test(text)) { try { ja = !!loadCardEffect(name)?.hitsMultipleTargets || TEXT.test(text); } catch { ja = TEXT.test(text); } }
  _merk.set(name, ja);
  return ja;
}

/** { kopien, dichte }: Flächenkarten in Deck, Hand, Potion Deck, Heroes und Creatures aller Gegner von `pi`; `dichte` je Karte im Deck samt Hand. */
function flaechenGefahr(engine, pi) {
  let kopien = 0, karten = 0;
  (engine.gs.players || []).forEach((ps, i) => {
    if (i === pi || !ps) return;
    const vorrat = [...(ps.mainDeck || []), ...(ps.hand || []), ...(ps.potionDeck || [])];
    karten += vorrat.length;
    for (const n of vorrat) if (istFlaechenKarte(engine, n)) kopien++;
    for (const h of ps.heroes || []) if (h?.name && h.hp > 0 && istFlaechenKarte(engine, h.name)) kopien += 2;
  });
  for (const c of engine.cardInstances || []) if (c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) !== pi && istFlaechenKarte(engine, c.name)) kopien += 2;
  return { kopien, dichte: karten ? kopien / karten : 0 };
}

module.exports = { istFlaechenKarte, flaechenGefahr };
