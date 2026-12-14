// Gegenstände der Runde-7-Systeme vom Markt und aus der Altstadt (96-market.js, 96-lanes.js), 16×16 wie sprites-items.js:
//   Werkstoffe für Vigos Schmiedestücke (Bar Iron bei Vigo, Brass Scrap und Silver Wire an Merricks Kiste, Black Sand vom Strand
//   am Headland) und die vier fertigen Stücke, die Rowan für eine Person machen lässt (STORY.crafted, 96-lanes.js).
// Prüfen: node tools/sprites.js
(function () {
  'use strict';
  const P = window.PPSPR = window.PPSPR || {};
  P.items = Object.assign(P.items || {}, {
    bar_iron: { name: "Bar Iron", kind: 'material', shop: "Vigo Stahl's smithy", use: "Material for a piece from Vigo's forge.",
      text: "A short bar of wrought iron with Vigo's stamp on one end. It is heavier than it has any right to be.",
      px: ["................", "................", "................", "................", "...KKKKKKKKKKK..", "..K111111111YK..", ".K1YYYyYYYYYYK..", ".KKKKKKKKKKKK2K.",
        ".K222222222223K.", ".K333333333334K.", ".KKKKKKKKKKKKKK.", "................", "................", "................", "................", "................"] },
    brass_scrap: { name: "Brass Scrap", kind: 'material', shop: "Merrick's crate on the Market Square", use: "Material for a piece from Vigo's forge.",
      text: "Old doorknobs, a ship's hinge and half a candlestick, all brass, all waiting to be something else.",
      px: ["................", "................", "................", "................", "................", "................", "......K.........", ".....KGK...KK...",
        "....KGEgK.KGgK..", "...KGEGgKKEGggK.", "..KgGGgBKGJGgBK.", ".KGEGgBKgGEGgBK.", ".KgggBBKBgggBBK.", "..KKKKKKKKKKKKK.", "................", "................"] },
    silver_wire: { name: "Silver Wire", kind: 'material', shop: "Merrick's crate on the Market Square", use: "Material for a piece from Vigo's forge.",
      text: "A coil of real silver wire out of a jeweler's clearance. Merrick swears it is not tin. Vigo checks anyway.",
      px: ["................", "................", "................", "......KKKK......", "....KKH11HKK....", "...KH1KKKK1HK...", "..KH1K....K1YK..", "..K1K......K1K..",
        "..KYK......KYK..", "..KY1K....K1YK..", "...KY1KKKK1YK...", "....KKYYYYKK1K..", "......KKKK...KHK", "................", "................", "................"] },
    black_sand: { name: "Black Sand", kind: 'material', shop: "The little beach on the Headland", use: "Vigo casts brass in it. Material for a piece from his forge.",
      text: "A cloth bag of fine black volcanic sand. It packs like wet flour and holds the shape of anything pressed into it.",
      px: ["................", "................", "................", "....KKKKKKKK....", "...K44k4k44kK...", "...KK3K44K3KK...", "....KFFFFFFK....", "...KFfFFFFFBK...",
        "..KFfFFFFFFFBK..", "..KFFFFFFFFFBK..", "..KFFFFFFFFBBK..", "..KBFFFFFFFBBK..", "...KBBBBBBBBK...", "....KKKKKKKK....", "..4.k........k4.", "................"] },
    brass_lens_cap: { name: "Brass Lens Cap", kind: 'curio', use: "Made by Vigo for one person only.",
      text: "A brass cap cast to fit one old camera exactly, with a felt lining and a tiny engraved H on the rim.",
      px: ["................", "................", ".....KKKKKK.....", "...KKGGGGGGKK...", "..KGJEEEEEEGgK..", ".KGJEggggggEGgK.", ".KGEgBBBBBBgEgK.", ".KGEgBkkkkBgEgK.",
        ".KGEgBkkkkBgEgK.", ".KGEgBBBBBBgEgK.", ".KGgEggggggEggK.", "..KGgEEEEEEggK..", "...KKggggggKK...", ".....KKKKKK.....", "................", "................"] },
    forged_cowbell: { name: "Forged Cowbell", kind: 'curio', use: "Made by Vigo for one person only.",
      text: "A hand-forged iron cowbell on a leather strap, with a deep, slightly flat note that carries over two fields.",
      px: ["................", "......KKKK......", ".....KbzzbK.....", ".....KK..KK.....", ".....K2KK2K.....", "....K122222K....", "....K1222223K...", "...K12222223K...",
        "...K12222233K...", "..K1222222233K..", "..K1222222333K..", ".K122222223333K.", ".KKKKKKKKKKKKKK.", "......K33K......", ".......KK.......", "................"] },
    barbers_shears: { name: "Barber's Shears", kind: 'curio', use: "Made by Vigo for one person only.",
      text: "A pair of hand-forged barber's shears with brass finger rings. They close with a sound like a decision.",
      px: ["................", "....K......K....", "....KK....KK....", "....K1K..K1K....", ".....K1KK1K.....", ".....KH11HK.....", "......K1YK......", "......KJYK......",
        ".....KYKKYK.....", "....KYK..KYK....", "...KKK....KKK...", "..KGGGK..KGGGK..", ".KGK.GK..KG.KGK.", ".KGK.GK..KG.KGK.", "..KGGGK..KGGGK..", "...KKK....KKK..."] },
    silver_cup_handle: { name: "Silver Cup Handle", kind: 'curio', use: "Made by Vigo for one person only.",
      text: "A curved handle of drawn silver wire over a brass core, shaped to fit one small trophy cup.",
      px: ["................", "................", "....KKKKKK......", "...KH1111HK.....", "...KKKKKK1YK....", "..........K1YK..", "...........K1YK.", "...........K1YK.",
        "...........K1YK.", "...........K1YK.", "..........K1YK..", "...KKKKKKK1YK...", "...KH111111K....", "....KKKKKKK.....", "................", "................"] },
  });
})();
