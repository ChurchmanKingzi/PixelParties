'use strict';
// Hilfsprozess zu `trials-3e.test.js` (kein eigener Test): mittlere Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const fremd = (s) => ({ hero: 0, heroOwner: s, charmedOwner: s });
/** Wie oft gibt es die Karte (Hand, Deck, Ablage, Gelöscht, Brett beider Seiten)? */
const gesamt = (g, name) => g.ps.reduce((n, p) => n + [p.hand, p.mainDeck, p.potionDeck || [], p.discardPile, p.deletedPile, ...p.supportZones.flat(), ...(p.surpriseZones || [])].flat().filter(c => c === name).length, 0);
/** Coolness Stack von Spieler 0 (letzte = oberste). */
const mitStapel = (karten, a, b, o) => game({ area: WOW, ...a }, b, { ...o, mut: (g) => { for (const c of karten) { g.ps[0].coolnessStack.push(c); g.e._trackCard(c, 0, 'coolnessStack'); } } });
const vomStapel = async (g) => { const r = await g.run(g.e.actionPlayTopOfCoolnessStack(0)); await g.settle(); return !!r; };
/** Sofortige Zusatzaktion (Coffee): die genannte Karte wählen, wenn sie angeboten wird. */
const sofort = (g, name) => g.on(/./, (ep) => ep.eligibleCards?.includes(name) ? { cardName: name, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[ep.ownerIdx].hand.indexOf(name) } : { cancelled: true }, { kind: 'heroAction' });

const SZENEN = {
  // Vengeful Attack: nach einem Platztausch (Teleport) ist der Hero wählbar, der getötet hat, nicht sein alter Platz
  racheTausch: async () => {
    const g = await game({ heroes: [{ abil: [KF], sup: [BIRD] }], hand: ['Vengeful Attack'] }, { hand: ['Fireball', 'Teleport'], heroes: [{ abil: [DM, MA] }] }, { phase: 3, active: 1 });
    g.on(/Fireball \|/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); g.on(/Teleport/, ['hero-1-0', 'hero-1-1'], { kind: 'target' }); const t = await g.play(1, 'Teleport', { hero: 0 }); await g.end(); await g.phase(3);
    let z; g.on(/Vengeful Attack \|/, (pt) => { z = pt.validTargets.filter(t => !t.ineligible).map(t => t.id + ' ' + t.cardName); return [z[0].split(' ')[0]]; }, { kind: 'target' });
    return [t, await g.play(0, 'Vengeful Attack', { hero: 0 }), z];
  },
  // The White Eye: abwerfen muss, wer den getroffenen Hero KONTROLLIERT
  augeKontrolle: async () => {
    const r = [];
    for (const nimm of [0, 1]) { const g = await game({ hand: ['Icebolt', BIRD], heroes: [{ abil: [DE, DM], sup: ['The White Eye'] }] }, { hand: [BIRD, BIRD] }, { phase: 3 }); if (nimm) await klau(g, 1, 0, 2);
      g.on(/Icebolt \|/, [nimm ? 'hero-0-2' : 'hero-1-0'], { kind: 'target' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push(g.ps.map(p => p.hand.length)); }
    return r;
  },
  // Stealth: eine Senkung durch Forbidden Grimoire oder Ethan zählt — der Icebolt ist dann Level 0 bzw. 1
  stealthSenkung: async () => {
    const r = [];
    for (const sup of [[], ['Forbidden Grimoire of a Forgotten Sorceress'], ['Ethan, the Prodigy'], ['The White Eye']]) { const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DE, DM], sup }] }, { heroes: [{ abil: [['Stealth']] }] }, { phase: 3 });
      let z; g.on(/Icebolt \|/, (pt) => { z = pt.validTargets.filter(t => !t.ineligible && t.owner === 1).map(t => t.id); return null; }, { kind: 'target' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push(z); }
    return r;
  },
  // Alliance: sind alle übrigen Heroes des Nutzers durch Stealth unwählbar oder besiegt, ist der Alliance-Hero wählbar (auch wenn sie nur eine zweite Alliance schützt)
  bundStealth: async () => {
    const r = [], S = { abil: [x3('Stealth')] };
    for (const [a, b, zwei] of [[{}, {}], [S, S], [S, { hp: 0, maxHp: 400 }], [S, {}], [{}, { hp: 0, maxHp: 400 }, 1]]) { const g = await game({ hand: ['Alliance', 'Alliance'], heroes: [{ abil: [KF] }, { ...a, abil: a.abil || [KF] }, b] }, { hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { phase: 3 });
      g.on(/Discard|discard/, 'no', { kind: 'confirm', always: true }); g.on(/Alliance/, ['hero-1-0'], { kind: 'target', always: true }); await g.play(0, 'Alliance', { hero: 0 }); if (zwei) { await g.end(); await g.end(); await g.phase(3); await g.play(0, 'Alliance', { hero: 1 }); }
      await g.end(); await g.phase(3); let z; g.on(/Quick Attack \|/, (pt) => { z = pt.validTargets.filter(t => !t.ineligible && t.owner === 0).map(t => t.id); return null; }, { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); r.push(z); }
    return r;
  },
  // Knife Throw: auch negiert ist es die einzige Attack des Zuges, die Ersatzaktion darf keine weitere Attack sein
  messerNegiert: async () => {
    const r = [];
    for (const karte of ['Knife Throw', 'Quick Attack']) { const g = await game({ hand: [karte, 'Critical Strike', BIRD], heroes: [{ abil: [KF, SM], sup: ['Blade of the Swamp Witch'] }] }, { hand: ["The Master's Plan"], heroes: [{ abil: [DE, MA, SU] }] }, { phase: 3 });
      let z = null; g.on(/./, (ep) => { z = ep.eligibleCards; return { cancelled: true }; }, { kind: 'heroAction' }); await g.play(0, karte, { hero: 0 }); r.push([zahl(g, /Master's Plan/) > 0, z, g.ps[0]._soleAttackTurn === g.gs.turn]); }
    return r;
  },
  // Coreling: „may activate its active effect this turn" anderer Karten bleibt den ganzen Zug; die Haste vom Spirit fällt weiter mit ihm
  corelingHaste: async () => {
    const g = await game({ hand: ['Divine Gift of the Deepsea', 'Coreling'], heroes: [{ abil: [SM], sup: ['Foresta, the Guard'] }] }, {}, { phase: 2 }); g.on(/Deepsea/, 'Coreling', { kind: 'cardGallery' });
    await g.play(0, 'Divine Gift of the Deepsea', { hero: 0 }); await g.phase(3); await g.phase(4); const slot = g.sup(0)[0].indexOf('Coreling'); const r = [await g.creature(0, 0, slot)];
    const h = await game({ hand: ['Coreling'], heroes: [{ abil: [SM], sup: ['Spirit of the Ultimate Gun'] }] }, {}, { phase: 3 }); await h.play(0, 'Coreling', { hero: 0, slot: 1 }); const c = h.inst(0, 0, 1); r.push(!!c.counters._hasHaste); await h.run(h.e.actionMoveCard(h.inst(0, 0, 0), 'discard')); r.push(!!c.counters._hasHaste);
    return r;
  },
  // Coreling: ein Sieg mit einer übernommenen Creature zählt für ihren Kontrolleur, nicht für ihren Besitzer
  corelingTat: async () => {
    const r = [];
    for (const eigen of [1, 0]) { const g = await game({ hand: ['Coreling'], area: 'Tree of Golden Apples', heroes: [{ sup: eigen ? ['Coreling'] : [] }] }, { heroes: [{ hp: 50, maxHp: 400, sup: eigen ? [] : ['Coreling'] }] }, { phase: 2, mut: (g) => g.rules.push({ t: /Tree/, a: [eigen ? 'hero-1-2' : 'equip-1-0-0'], kind: 'target', p: 0 }) });
      g.on(/Coreling/, ['hero-1-0'], { kind: 'target' }); const a = await g.creature(0, 0, 0, eigen ? {} : { owner: 1, heroOwner: 1, charmedOwner: 1 }); r.push([a, g.hp(1, 0), await g.play(0, 'Coreling', { hero: 1 }), g.sup(0)[1][0]]); }
    return r;
  },
  // Jump in the River: der Schutz endet mit dem Zug des Gegners, Burn und Poison treffen zu Beginn des eigenen Zuges wieder
  flussEnde: async () => {
    const r = [];
    for (const st of ['burned', 'poisoned']) for (const hand of [[], ['Jump in the River']]) { const g = await game({}, { hand, heroes: [{ abil: [['Fighting', 'Fighting']], st: { [st]: { appliedTurn: 3, appliedBy: 0, stacks: 1 } } }] }); const a = !!g.ps[1].heroes[0].buffs?.submerged; await g.end(); r.push([a, 400 - g.hp(1, 0)]); }
    return r;
  },
  // Jump in the River: eine Creature, die von allem unberührt ist (Baihu, Hot Skull Potato), ist kein anderes Ziel und hält den Schutz nicht
  flussUnberuehrt: async () => {
    const r = [], tot = { hp: 0, maxHp: 400 };
    for (const c of [BIRD, 'Cardinal Beast Baihu', 'Hot Skull Potato', '']) for (const karte of ['Quick Attack', 'Venom Infusion']) { const g = await game({ hand: [karte], heroes: [{ abil: [KF, DE] }] }, { hand: ['Jump in the River'], heroes: [{ abil: [['Fighting', 'Fighting']], sup: [c] }, tot, tot] }, { phase: 3 });
      if (/Skull/.test(c)) g.inst(1, 0, 0).counters._cardinalImmune = 1; g.on(new RegExp(karte), ['hero-1-0'], { kind: 'target' }); await g.play(0, karte, { hero: 0 }); r.push([400 - g.hp(1, 0), !!g.ps[1].heroes[0].statuses.poisoned]); }
    return r;
  },
  // Blackport Soldier #55: auch die eigene Heilung wirkt nicht auf die eigenen Creatures (ihre eigene schon); ohne ihn wird geheilt
  soldatHeilung: async () => {
    const r = [];
    for (const s of ['Blackport Soldier #55', 'Barkeeper']) for (const karte of ['Heal', 'Healing Melody']) { const g = await game({ hand: [karte], heroes: [{ abil: [SU, MA, SM], sup: [BIRD, s] }] }, {}, { phase: 3 }); g.inst(0, 0, 0).counters.currentHp = 60;
      g.on(/./, ['equip-0-0-0'], { kind: 'target' }); await g.play(0, karte, { hero: 0 }); r.push(g.hp(0, 0, 0)); if (karte === 'Heal') { await g.run(g.e.actionHealCreature(g.inst(0, 0, 0), g.inst(0, 0, 0), 20)); r.push(g.hp(0, 0, 0)); } }
    return r;
  },
  // Open Invitation: unter Hatusbal des Gegners wird der Ascended Hero nicht zurückgemischt
  einladung: async () => {
    const r = [], KM = 'Kohta, Master of Super-Killing';
    for (const gegner of ['Santa Klaus', 'Hatusbal, the Leader of Tusca']) { const g = await game({ hand: ['Open Invitation', KM], heroes: [{ name: 'Kohta, the Silent Observer' }] }, { heroes: [{ name: gegner }] }, { phase: 2 }); await g.play(0, 'Open Invitation', {}); await g.end(); const a = g.ps[0].heroes[0].name; await g.end(); r.push([a, g.ps[0].heroes[0].name, g.ps[0].mainDeck.includes(KM)]); }
    return r;
  },
  // Barkeeper: Siege und Jenny sperren nur Karten aus Deck oder Ablage, das Beer kommt von außerhalb; Cats of the Pharaoh und eine Hand-Sperre sperren es
  wirt: async () => {
    const r = [];
    for (const [sup, feld, wert] of [[], ['Siege'], [null, 'searchLocked', 'deck'], [null, 'searchLocked', true], [null, 'handLocked', true]]) { const g = await game({ hand: ['Barkeeper'] }, { heroes: [{ sup: sup ? [sup] : [] }] }, { phase: 3 }); if (feld) g.ps[0][feld] = wert; await g.play(0, 'Barkeeper', { hero: 0 }); r.push(g.ps[0].hand.filter(c => c === 'Beer').length); }
    return r;
  },
  // Last Resort: auch ein Abzug an der Handkopie (Fiona, Divine Gift of Magic) senkt die Stufe nicht; ein anderer Spell wird gesenkt
  letzterAusweg: async () => {
    const r = [];
    for (const karte of ['Last Resort', 'Flame Avalanche']) { const g = await game({ hand: [karte], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }] }, {}, { phase: 3 }), cd = g.e._getCardDB()[karte]; g.ps[0]._handLevelOffsetsTransient = { 0: -3 };
      r.push([cd.level - g.e.aktuelleStufe(cd, 0, { handIdx: 0 }), !!g.state[0].handLevelOffsetsTransient?.[0], await g.play(0, karte, { hero: 0 })]); }
    const g = await game({ hand: ['Divine Gift of Magic', 'Last Resort'], heroes: [{ abil: [['Magic Arts']] }] }, {}, { phase: 2 }); r.push([await g.play(0, 'Divine Gift of Magic', { hero: 0 }), await g.phase(3), await g.play(0, 'Last Resort', { hero: 1 })]);
    return r;
  },
  // Memory Wipe: „They must send“ — die Abilities wählt, wer den Hero kontrolliert
  wischWahl: async () => {
    const g = await game({ hand: ['Memory Wipe'], heroes: [{ abil: [DE] }, { abil: [['Fighting'], ['Toughness', 'Toughness'], ['Wealth', 'Wealth']] }] }, {}, { phase: 3 }); await klau(g, 1, 0, 1); const n = g.prompts.length;
    g.on(/Memory Wipe/, ['hero-0-1'], { kind: 'target', p: 0 }); await g.play(0, 'Memory Wipe', { hero: 0 }); return [g.prompts.slice(n).map(x => x.pi), g.ps[0].abilityZones[1].flat().length, gesamt(g, /Fighting|Toughness|Wealth/)];
  },
  // Forbidden Grimoire: auch ein Spell, der als Reaction, Surprise oder Ersatzaktion nur dank ihm gewirkt wird, verbraucht es — mit eigener Stufe bleibt es
  grimoireWege: async () => {
    const r = [], G = 'Forbidden Grimoire of a Forgotten Sorceress', da = (g) => g.sup(0)[0].includes(G), tot = { hp: 0, maxHp: 400 };
    for (const [karte, angriff, abil] of [['Spectral Armor', 'Quick Attack', []], ['Spectral Armor', 'Quick Attack', [MA]], ['Silence', 'Fireball', []], ['Silence', 'Fireball', [DE, MA]]]) { const g = await game({ hand: [karte], heroes: [{ abil, sup: [G] }, tot, {}] }, { hand: [angriff], heroes: [{ abil: [KF, DM] }] }, { phase: 3, active: 1 });
      g.on(new RegExp(angriff), ['hero-0-0'], { kind: 'target' }); g.on(/Pick which Hero/, { optionId: 'hero-0' }); await g.play(1, angriff, { hero: 0 }); r.push([g.ps[0].discardPile.includes(karte), da(g)]); }
    for (const abil of [[], [DM, MA]]) { const g = await game({ heroes: [{ abil, sup: [G], sur: 'Booby Trap' }] }, { hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { phase: 3, active: 1 }); g.on(/Quick Attack/, ['hero-0-0'], { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); r.push([g.ps[0].discardPile.includes('Booby Trap'), da(g)]); }
    for (const abil of [[DE], [DE, DM]]) { const g = await game({ hand: ['Icebolt', 'Fireball'], heroes: [{ abil, sup: [G] }] }, { hand: ['Invisibility Cloak'] }, { phase: 3 }); g.on(/Icebolt/, ['hero-1-0'], { kind: 'target' }); g.on(/Cloak/, () => ({ cardName: 'Fireball', handIndex: g.ps[0].hand.indexOf('Fireball'), heroIdx: 0 }), { kind: 'heroAction' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push([g.ps[0].discardPile.includes('Fireball'), da(g)]); }
    return r;
  },
  // Forbidden Grimoire: auf einem übernommenen Hero und bei einem negierten Spell geht es ebenso in die Ablage (die seines Besitzers)
  grimoireFremd: async () => {
    const r = [], G = 'Forbidden Grimoire of a Forgotten Sorceress';
    for (const abil of [[], [DM]]) { const g = await game({ hand: ['Fireball'] }, { heroes: [{ abil, sup: [G] }] }, { phase: 3 }); await klau(g, 0, 1, 0); g.on(/Fireball/, ['hero-1-1'], { kind: 'target' }); r.push([await g.play(0, 'Fireball', fremd(1)), g.sup(1)[0].includes(G), g.ps.map(p => p.discardPile.includes(G))]); }
    const g = await game({ hand: ['Fireball'], heroes: [{ sup: [G] }] }, { hand: ["The Master's Plan"], heroes: [{ abil: [DE] }] }, { phase: 3 }); r.push([await g.play(0, 'Fireball', { hero: 0 }), g.hp(1, 0), g.sup(0)[0].includes(G)]);
    return r;
  },
  // Legendary Sword: beim übernommenen Hero beschwört ER, mit seinen Stufen in seine Zone
  schwertFremd: async () => {
    const g = await game({ hand: ['Heavy Hit', BIRD], heroes: [{ abil: [SM] }] }, { heroes: [{ abil: [KF, SM], sup: ['Legendary Sword of a Barbarian King'] }] }, { phase: 3 }); await klau(g, 0, 1, 0);
    g.on(/Heavy Hit/, ['hero-1-1'], { kind: 'target' }); g.on(/Summon/, (ep) => ({ cardName: BIRD, handIndex: g.ps[0].hand.indexOf(BIRD), heroIdx: ep.heroIdx, zoneSlot: 1 }), { kind: 'heroAction' }); await g.play(0, 'Heavy Hit', fremd(1)); return [g.sup(0)[0], g.sup(1)[0], g.inst(1, 0, 1)?.controller];
  },
  // Charme Stufe 3: auch die Creatures in den Support Zones des Heroes sind bis Zugende unberührt; danach wieder angreifbar
  charmeZonen: async () => {
    const r = [];
    for (const mit of [1, 0]) for (const karte of ['Fireball', 'Quick Attack', 'Flame Avalanche', 'Capture']) { const g = await game({ hand: [karte], heroes: [{ abil: [x3('Charme')] }, { abil: [KF, DM, SM] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 2 });
      if (mit) { g.on(/Charme/, ['hero-1-0'], { kind: 'target' }); await g.freeAbility(0, 0, 0); } await g.phase(3); g.on(new RegExp(karte), ['equip-1-0-0'], { kind: 'target' }); await g.play(0, karte, { hero: 1 }); const da = g.sup(1)[0][0]; if (!g.gs.result) await g.end(); r.push([da, Object.keys(g.inst(1, 0, 0)?.counters || {}).filter(k => /mmune|untarget|Schutz/.test(k)).length]); }
    return r;
  },
  // Charme Stufe 1 mit Luck: die Ansage gilt wie bei eigenem Luck bis zum eigenen nächsten Zug
  charmeLuck: async () => {
    const r = [];
    for (const eigen of [1, 0]) for (const zug of [1, 3]) { const g = await game({ heroes: [{ abil: [eigen ? ['Luck', 'Luck'] : ['Charme']] }], deck: Array(20).fill(BIRD) }, { hand: ['Fireball', 'Fireball'], heroes: [{ abil: [eigen ? [] : ['Luck', 'Luck'], DM] }] }, { phase: 2 });
      g.on(/Charme/, (pt) => [pt.validTargets.find(t => !t.ineligible && /Luck/.test(t.cardName + t.id)).id], { kind: 'target' }); g.on(/Luck/, { cardName: 'Fireball' }); const a = await g.freeAbility(0, 0, 0); for (let i = 0; i < zug; i++) await g.end(); await g.phase(3); const v = g.ps[0].hand.length; g.on(/Fireball/, ['hero-0-1'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([a, g.ps[0].hand.length - v, !!g.ps[0].heroes[0]._luckDeclared]); }
    return r;
  },
  // Truth-Seeing Eye: auch der Schaden der Attacks und Spells lässt sich nicht umleiten (Bubbles, Brachion, Johanna, Mean Cute Cat, Prophecy of Tempeste)
  augeUmleiter: async () => {
    const r = [], fall = { bubbles: [[{ sup: [BIRD] }, { name: 'Bubbles, the Bouncy Bunny' }], 'equip-1-0-0'], brachion: [[{ sup: ['Gigantisaur Brachion'] }], 'hero-1-0'], johanna: [[{}, { name: 'Johanna, Crusader of Light' }], 'hero-1-0'], katze: [[{ sup: ['Mean Cute Cat', 'Coreling'] }], 'hero-1-0'], tempeste: [[{}, { sup: ['Prophecy of Tempeste'] }], 'hero-1-0'] };
    for (const [n, [heroes, ziel]] of Object.entries(fall)) for (const sup of [[], ['Truth-Seeing Eye']]) { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF], sup }] }, { hand: [BIRD], heroes }, { phase: 3 }); g.on(/Quick Attack/, [ziel], { kind: 'target', p: 0 }); const [a, b, c] = ziel.split('-').slice(1), v = g.hp(+a, +b, c === undefined ? undefined : +c); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(`${n} ${v - g.hp(+a, +b, c === undefined ? undefined : +c)}`); }
    return r;
  },
  // Enhanced Guard Dog: auch wer genau eine Karte ohne Zerstörung ablegen lässt (Areas, Overheat, Exorcism, Barrel Home, Memory Wipe), wird von ihm ganz negiert
  hundFenster: async () => {
    const AR = 'Graveyard of Limited Power', HUND = 'Enhanced Guard Dog', zwei = s => [s, s], r = [];
    const feld = (heroes, x = {}) => ({ hand: [HUND], heroes, ...x }), alles = [zwei('Destruction Magic'), zwei('Decay Magic'), zwei('Magic Arts')], sm = zwei('Summoning Magic');
    const fall = [
      ['Overheat', feld([{ abil: [sm], sup: ['', 'Charm of Balance'] }]), alles, 3], ['Cleansing of the Land', feld([{ abil: [sm] }], { area: AR }), alles, 2], ['Attack of a God', feld([{ abil: [sm] }], { area: AR }), [zwei('Fighting')], 3],
      ['Reality Crack', feld([{ abil: [sm] }], { area: AR }), alles, 2], ['Cataclysm', feld([{ abil: [sm] }], { area: AR }), alles, 3], ['Exorcism', feld([{ abil: [sm], sup: ['', 'Guardian Angel'] }]), [['Decay Magic']], 3], ['Exorcism', feld([{ abil: [sm], sup: ['', 'Guardian Angel'] }]), alles, 3],
      ['Barrel Home', feld([{ sup: [BIRD, BIRD, BIRD] }, { abil: [sm] }]), [zwei('Decay Magic'), zwei('Decay Magic')], 3], ['Memory Wipe', feld([{ abil: [['Fighting']] }, { abil: [sm] }]), [[...zwei('Decay Magic'), 'Decay Magic']], 3],
    ];
    for (const [karte, gegner, abil, phase] of fall) { const g = await game({ hand: [karte], deck: [AR], heroes: [{ abil }] }, gegner, { phase }); g.on(/Memory Wipe/, ['hero-1-0'], { p: 0 }); await g.play(0, karte, { hero: 0 }); r.push(`${karte}: Hund ${zahl(g, /Enhanced Guard Dog/)} Verlust ${g.ps[1].discardPile.length} HP ${g.hp(1, 0)} Area ${(g.gs.areaZones[0] || []).join()}`); }
    const e = await game({ heroes: [{ sup: ['Excavator Bucket'] }] }, feld([{ abil: [sm] }], { area: AR }), { phase: 2 }); await e.equip(0, 0, 0); r.push(`Bucket: ${zahl(e, /Enhanced Guard Dog/)} ${(e.gs.areaZones[1] || []).length}`);
    return r;
  },
  // Fire Bomb: Enhanced Guard Dog wird nur bei genau einer Karte seiner Seite gefragt, auch bei einer Ability, und negiert dann die ganze Bombe
  bombeHund: async () => {
    const r = [], sm = ['Summoning Magic', 'Summoning Magic'];
    for (const [n, sup, mein, wahl] of [['zwei', ['', 'Charm of Balance', 'Shield of Life'], [], 'equip'], ['je eine', ['', 'Charm of Balance'], ['Shield of Life'], 'equip'], ['Ability', [], [], 'ability']]) {
      const g = await game({ hand: ['Fire Bomb'], heroes: [{ sup: mein }] }, { hand: ['Enhanced Guard Dog'], heroes: [{ abil: [sm], sup }] }, { phase: 2 });
      g.on(/Fire Bomb/, pt => { const z = pt.validTargets.filter(t => t.type === wahl && !t.ineligible).map(t => t.id); return wahl === 'ability' ? ['ability-1-0-0'] : z; }, { p: 0 }); await g.play(0, 'Fire Bomb', {});
      r.push(`${n}: Hund ${zahl(g, /Enhanced Guard Dog/)} Verlust ${g.ps[1].discardPile.length}/${g.ps[0].discardPile.filter(c => c !== 'Fire Bomb').length}`);
    }
    return r;
  },
  // Trap Sabotage: negiert Enhanced Guard Dog die Karte, bleiben auch die Kopien der Surprise in Hand und Deck
  sabotageHund: async () => {
    const r = [];
    for (const ja of [true, false]) { const g = await game({ hand: ['Trap Sabotage'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }] }, { hand: ['Enhanced Guard Dog', 'Booby Trap'], deck: ['Booby Trap'], heroes: [{ abil: [['Summoning Magic', 'Summoning Magic']], sur: 'Booby Trap' }] }, { phase: 2 }); if (!ja) g.on(/Enhanced Guard Dog/, 'no'); await g.play(0, 'Trap Sabotage', { hero: 0 }); r.push(g.ps[1].discardPile.length); }
    return r;
  },
  // Disarm: auch der einzige mögliche Hero wird gewählt, Glass Wall und Create Secret Room reagieren
  disarmEinzig: async () => {
    const r = [];
    for (const zweiter of [[], ['Shield of Life']]) { const g = await game({ hand: ['Disarm'], heroes: [{ abil: [['Decay Magic']] }] }, { heroes: [{ abil: [['Magic Arts', 'Magic Arts']], sur: 'Glass Wall', sup: ['Shield of Life'] }, { sup: zweiter }] }, { phase: 2 }); g.on(/^Disarm/, pt => [pt.validTargets.find(t => !t.ineligible && t.heroIdx === 0 && t.owner === 1).id], { p: 0, always: true }); await g.play(0, 'Disarm', { hero: 0 }); r.push(`Glass Wall ${zahl(g, /Glass Wall/) > 0} Schild ${g.sup(1, 0, 0)}`); }
    return r;
  },
};

(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
