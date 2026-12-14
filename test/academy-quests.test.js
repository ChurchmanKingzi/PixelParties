'use strict';
// Rahmen der Figuren-Quests (academy/src/quests/70-quests.js): Start bei 50 Zuneigung, eine Quest zur Zeit, Reihenfolge des Erreichens,
// frühestens am Folgetag, Visitor-Sperre ab Tag 26, Skill am Ende.
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { load } = require('../academy/tools/lib');

const STORY = load(path.join(__dirname, '..', 'academy', 'src'));
const ctx = STORY.__ctx;
const Q = STORY.quest, QUEST = ctx.QUEST;
const run = (step, s) => step.run(s);
// Testquests (nur hier angemeldet; echte Quests melden sich in ihren Dateien an)
for (const id of ['zz_a', 'zz_b', 'freddie']) if (!Q._def(id)) Q.def(id, { title: id, start: 'x_' + id });
const neu = (day, aff) => ({ day, minutes: 600, flags: {}, vars: Object.assign({}, ...Object.entries(aff || {}).map(([k, v]) => ({ ['aff_' + k]: v }))) });

test('Start erst ab 50 Zuneigung, nur eine Quest zur Zeit, die zuerst erreichte zuerst', () => {
  const s = neu(5, { zz_a: 49, zz_b: 50 });
  assert.equal(Q.ready(s, 'zz_a'), false);
  assert.equal(Q.ready(s, 'zz_b'), true);
  s.vars.aff_zz_a = 60;
  assert.equal(Q.ready(s, 'zz_a'), false, 'zz_b hat die 50 zuerst erreicht');
  run(QUEST.begin('zz_b'), s);
  assert.equal(Q.active(s), 'zz_b'); assert.equal(Q.ready(s, 'zz_a'), false, 'eine läuft schon');
  assert.equal(QUEST.log, undefined, 'kein Questlog'); run(QUEST.stage('zz_b', 2), s); assert.equal(Q.stage(s, 'zz_b'), 2);
  run(QUEST.finish('zz_b'), s);
  assert.equal(Q.done(s, 'zz_b'), true); assert.equal(Q.active(s), null);
  assert.equal(Q.ready(s, 'zz_a'), false, 'frühestens am nächsten Tag'); s.day = 6;
  assert.equal(Q.ready(s, 'zz_a'), true); assert.equal(Q.ready(s, 'zz_b'), false, 'schon gespielt');
});

test('Visitor: ab Tag 26 beginnt keine Quest einer Wirts- oder Opferfigur; laufende Quest schützt', () => {
  const s = neu(26, { freddie: 70 }); s.vars.host = 'sunny';
  assert.equal(Q.blocked(s, 'freddie'), true); assert.equal(Q.ready(s, 'freddie'), false);
  s.day = 25; assert.equal(Q.ready(s, 'freddie'), true);
  run(QUEST.begin('freddie'), s); s.day = 40;
  assert.equal(Q.protects(s, 'freddie'), true, 'fällt nicht, solange die Quest läuft');
  const t = neu(30, { freddie: 70 }); t.vars.host = 'fiona';
  assert.equal(Q.blocked(t, 'freddie'), false, 'bei anderem Wirt kein Opfer');
  assert.equal(Q.blocked(neu(30, {}), 'nathan'), true, 'Nathan fällt in jedem Lauf');
});
