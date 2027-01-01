'use strict';
// „Immer fragen, außer es gibt nur eine mögliche Zone" (Spielgestalter 1.1.2027): jede dieser Karten fragt ihren Spieler nach der Support Zone und legt genau dorthin (hier: die letzte angebotene).
const { game, out, errs, DB } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const H = (o = {}) => ({ hp: 400, maxHp: 400, ...o });
const DM = x3('Destruction Magic'), DC = x3('Decay Magic'), MA = x3('Magic Arts'), SU = x3('Support Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
// Karte → [eigener Sitz, Gegner, Phase, Spielzug, Umbau?]
const sz = {
  'Calamitusk':[{deck:['Chaorc Rider Warg'],heroes:[H({name:'Calamitusk, the Chaorc War Chief',abil:[SM],sup:['Bird']}),H(),H()]},{},2,g=>g.heroFx(0,0)],
  'Bomblebee Cluster':[{hand:['Bomblebee Cluster',...Object.keys(DB).filter(n=>/Bomblebee/.test(n)&&DB[n].cardType==='Creature').slice(0,3)],heroes:[H({abil:[SM]}),H(),H()]},{},3,g=>{g.on(/Cluster/,'yes',{kind:'confirm',p:0});return g.play(0,g.ps[0].hand[1],{hero:0,slot:0})}],
  'Army of the Cute':[{hand:['Army of the Cute','Cute Bunny'],heroes:[H({abil:[SM,MA,SU]}),H(),H()]},{},3,g=>g.play(0,'Army of the Cute',{hero:0})],
  'Elven Druid':[{deck:Object.keys(DB).filter(n=>/^Elven/.test(n)&&DB[n].cardType==='Creature'&&!/Druid|Rider/.test(n)).slice(0,4),heroes:[H({abil:[SM],sup:['Elven Druid']}),H(),H()]},{},2,g=>g.creature(0,0,0)],
  'Hunting':[{hand:['Fireball'],heroes:[H({abil:[DM,x3('Hunting')]}),H(),H()]},{heroes:[H({sup:['Bird']}),H(),H()]},3,g=>{g.on(/Hunting/,'yes',{kind:'confirm',p:0});g.on(/Fireball/,'equip-1-0-0',{kind:'target'});return g.play(0,'Fireball',{hero:0})}],
  'Klaus':[{hand:['Burning Finger','Forbidden Zone','Bird'],heroes:[H({name:'Klaus, the Cult Leader',abil:[DC]}),H(),H()]},{},3,g=>g.play(0,'Forbidden Zone',{hero:0})],
  'Orthos':[{hand:Object.keys(DB).filter(n=>/^Loyal/.test(n)&&DB[n].cardType==='Creature'&&!/Pinpom/.test(n)).slice(0,2),heroes:[H({name:'Orthos, the Loyal Guard Dog',abil:[SM]}),H(),H()]},{},3,g=>{g.on(/Orthos/,'yes',{kind:'confirm',p:0});return g.play(0,g.ps[0].hand[0],{hero:0,slot:0})}],
  'Omikron':[{heroes:[H({name:'Omikron, the Faceless Illusionist',abil:[MA]}),H(),H()]},{},2,g=>{g.on(/Omikron/,{cardName:'Bird'},{kind:'cardGallery'});return g.heroFx(0,0)}],
  'Glorious Rebirth':[{hand:['Glorious Rebirth'],heroes:[H({abil:[SU,SM,MA]}),H(),H()]},{},3,g=>g.play(0,'Glorious Rebirth',{hero:0}),g=>{g.ps[0].coolnessStack=['Bird']}],
  'Vullary':[{hand:['Bird'],heroes:[H({abil:[SM],sup:['Unsettling Opportunist Vullary']}),H(),H()]},{},2,g=>g.creature(0,0,0),g=>{g.e.cardInstances.find(c=>/Vullary/.test(c.name)).counters.attachedHero='Cute Princess Mary'}],
  'Surprise Party':[{hand:['Surprise Party'],deck:['Bird'],heroes:[H({abil:[SM,MA,SU]}),H(),H()]},{},3,g=>g.play(0,'Surprise Party',{hero:0})],
  'Inya':[{hand:['Fireball'],heroes:[H({name:'Card Game Player Inya',abil:[DM]}),H(),H()]},{},3,g=>{g.on(/Inya/,'yes',{kind:'confirm',p:0});return g.play(0,'Fireball',{hero:0})}],
  'Sentient Bomb Golems':[{deck:['Sentient Bomb Golems'],heroes:[H({abil:[SM],sup:['Sentient Bomb Golems']}),H(),H()]},{},3,g=>g.end()],
  'Leprochaun':[{heroes:[H({sup:['Disease Fairy Leprochaun']}),H(),H({sup:['Bird','Bird']})]},{},3,async g=>{await g.end();await g.end()}],
  'Biomancy':[{hand:['Acid Vial'],heroes:[H({abil:[x3('Biomancy')]}),H(),H()]},{},2,g=>{g.on(/Biomancy/,'yes',{kind:'confirm',p:0});g.on(/Acid/,'hero-1-0',{kind:'target'});return g.play(0,'Acid Vial',{})}],
  'Paraseed Zombie':[{hand:['Acid Vial']},{hand:['Paraseed Zombie','Paraseed'],heroes:[H({hp:50,abil:[DC]}),H(),H()]},2,g=>{g.on(/Acid/,'hero-1-0',{kind:'target'});g.on(/Paraseed/,'yes',{kind:'confirm',p:1});return g.play(0,'Acid Vial',{})}],
  'Paraseed':[{hand:['Fireball'],heroes:[H({abil:[DM]}),H(),H()]},{heroes:[H({sup:['Paraseed']}),H(),H()]},3,g=>{g.on(/Fireball/,'equip-1-0-0',{kind:'target'});return g.play(0,'Fireball',{hero:0})}],
  'Forceful Revival':[{hand:['Forceful Revival'],discard:['Bird'],heroes:[H({abil:[SM,FI,SU]}),H(),H()]},{},3,g=>g.play(0,'Forceful Revival',{hero:0})],
  'Crimson Web':[{hand:['Fireball'],heroes:[H({abil:[DM]}),H(),H()]},{heroes:[H({sur:'Crimson Web',abil:[DC,MA,SU]}),H(),H()]},3,g=>{g.on(/Crimson/,'yes',{kind:'confirm',p:1});g.on(/Fireball/,'hero-1-0',{kind:'target'});return g.play(0,'Fireball',{hero:0})}],
  'Gathering Storm':[{hand:['Gathering Storm'],heroes:[H({abil:[DM,DC,MA]}),H(),H()]},{},3,g=>g.play(0,'Gathering Storm',{hero:0})],
  'Petrification Break':[{hand:['Petrification Break'],heroes:[H({abil:[SU,MA,DC],st:{stunned:{appliedTurn:3,appliedBy:1}}}),H(),H()]},{},3,g=>g.play(0,'Petrification Break',{hero:0})],
  'Piggyfication':[{hand:['Piggyfication','Piggyfied Hero'],heroes:[H({abil:[DC,MA,SU]}),H(),H()]},{},3,g=>{g.on(/Piggyf/,'hero-1-0',{kind:'target'});return g.play(0,'Piggyfication',{hero:0})}],
  'Spirit of the Heart Bow':[{heroes:[H({abil:[SM],sup:['Spirit of the Heart Bow']}),H(),H()]},{heroes:[H({sup:['Bird']}),H(),H()]},2,g=>g.creature(0,0,0)],
  'Argos':[{hand:['Invader from the Cosmic Depths','Analyzer from the Cosmic Depths'],heroes:[H({name:'Argos, the Eye of the Cosmos'}),H(),H()]},{},2,g=>g.heroFx(0,0),g=>{g.ps[0].heroes[0].changeCounters=6;g.ps[0].heroes[0]._changeCounters=6}],
  'Gate to the Armory':[{hand:['Gate to the Armory'],deck:['Glass Sword'],heroes:[H({abil:[SU,MA,FI]}),H(),H()]},{},3,g=>g.play(0,'Gate to the Armory',{hero:0})],
  'Pinta':[{potions:['Bird','Bird'],heroes:[H({name:'Pinta, the Singing Ship',abil:[SM]}),H(),H()]},{},2,g=>{g.ps[0].heroes[0]._startingHeroOf=0;return g.heroFx(0,0)}],
  'Tushu':[{hand:['Fireball'],heroes:[H({name:'Tushu, the Knowledge Keeper',abil:[DM]}),H(),H()]},{},2,async g=>{g.on(/Tushu/,{optionId:'scroll_place'},{kind:'optionPicker'});g.on(/Tushu/,'yes',{kind:'confirm',always:true});await g.heroFx(0,0);await g.phase(3);return g.play(0,'Fireball',{hero:0})}],
  'Old Couple':[{hand:['Old Couple','Psychic Scout'],deck:['Skeleton Archer','Cute Dog','Archer','Informant','Coreling','Cute Bunny','Psychic Scout'],heroes:[H({abil:[SM,SU]}),H(),H()]},{},3,g=>{g.on(/Old Couple/,'yes',{kind:'confirm',p:0});return g.play(0,'Psychic Scout',{hero:0,slot:0})}],
  'Hel':[{deck:['Diver Helmet'],hand:['Dangerous Knowledge'],heroes:[H({abil:[MA,DC]}),H(),H()]},{heroes:[H({name:'Hel, the Bound Specter'}),H(),H()]},2,g=>g.play(0,'Dangerous Knowledge',{hero:0})],
  'Initiation Ritual':[{hand:['Initiation Ritual'],gold:60,heroes:[H(),{name:'Zamorin, the Spice Rajah',hp:0,maxHp:400},{name:null}]},{},2,g=>g.play(0,'Initiation Ritual',{ids:['hero-0-1']})],
  '???':[{deck:['Gon, the Frostbringer'],heroes:[H({name:'???, the Shapeshifter'}),H(),H()]},{},2,g=>g.heroFx(0,0)],
  'Energy Aura':[{hand:['Energy Aura'],heroes:[H({abil:[SU,MA,DM]}),H(),H()]},{},3,g=>g.play(0,'Energy Aura',{hero:0})],
};
(async () => {
  const erg = {};
  for (const [n, [a, b, phase, zug, mut]] of Object.entries(sz)) {
    if (process.env.NUR && !new RegExp(process.env.NUR).test(n)) continue; errs.length = 0;
    try {
      const g = await game({ gold: 50, heroes: [H(), H(), H()], ...a }, { gold: 50, heroes: [H(), H(), H()], ...b }, { phase, mut }); for (const i of g.e.cardInstances) if (i.turnPlayed) i.turnPlayed = 1;
      let ziel = null, angebot = 0;
      g.on(null, (ep) => { const q = ep.zones.at(-1); if (!ziel) { ziel = { ...q, owner: q.owner ?? ep.ownerIdx }; angebot = ep.zones.length; } return { owner: q.owner, heroIdx: q.heroIdx, slotIdx: q.slotIdx }; }, { kind: 'zonePick', always: true });
      await zug(g); erg[n] = ziel && [angebot > 1, !!g.ps[ziel.owner].supportZones[ziel.heroIdx][ziel.slotIdx].length]; if (errs.length) erg[n] = { fehler: errs.slice(0, 3).join(' | ').slice(0, 600) };
    } catch (e) { erg[n] = { fehler: String(e && e.stack).slice(0, 600) }; }
  }
  out('ERGEBNIS ' + JSON.stringify(erg)); process.exit(0);
})();
