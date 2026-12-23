'use strict';
// Gemeinsame Orte des Film-Werkzeugs. Alles Erzeugte (Aufnahme, Bilder, Videos, Wegwerf-Datenbank) liegt im Arbeitsordner, nie im Repo.
const path = require('path'), fs = require('fs'), os = require('os');
const WURZEL = path.join(__dirname, '..', '..', '..');
const PARTIE = process.env.FILM_PARTIE || 'heinz-chaos';
const ARBEIT = path.resolve(process.env.FILM_DIR || path.join(os.tmpdir(), 'pp-film', PARTIE));
fs.mkdirSync(ARBEIT, { recursive: true });
module.exports = { WURZEL, PARTIE, ARBEIT, PARTIE_DIR: path.join(__dirname, '..', 'partien', PARTIE), BUEHNE: path.join(__dirname, '..', 'buehne'), PORT: +(process.env.PORT || 3991), DB: path.join(ARBEIT, 'film.db'), BASIS: 'http://127.0.0.1:' + (process.env.PORT || 3991) };
