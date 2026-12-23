'use strict';
// Legt in der Wegwerf-Datenbank des Films das Spielerkonto und sein Deck an (Aufruf durch film.js, PP_DB_PATH zeigt auf den Arbeitsordner).
const path = require('path'); const O = require('./ort'); process.env.PP_DB_PATH = O.DB; delete process.env.TURSO_DATABASE_URL; delete process.env.TURSO_AUTH_TOKEN; process.chdir(O.WURZEL);
const db = require('../../../db'), bcrypt = require('bcryptjs'), P = require(path.join(O.PARTIE_DIR, 'partie.js'));
const liste = o => Object.entries(o).flatMap(([n, k]) => Array(k).fill(n));
(async () => {
  await db.run("DELETE FROM decks WHERE id='film-deck'"); await db.run("DELETE FROM users WHERE id='film-user'");
  await db.run('INSERT INTO users (id,username,password_hash,avatar,color,email,email_verified) VALUES (?,?,?,?,?,?,1)', ['film-user', P.spieler, bcrypt.hashSync('film1234', 6), null, '#00f0ff', 'film@test.local']);
  await db.run('INSERT INTO decks (id,user_id,name,main_deck,heroes,potion_deck,side_deck,is_default) VALUES (?,?,?,?,?,?,?,1)', ['film-deck', 'film-user', 'Film', JSON.stringify(liste(P.deck.main)), JSON.stringify(P.deck.helden), JSON.stringify(liste(P.deck.pot)), '[]']);
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
