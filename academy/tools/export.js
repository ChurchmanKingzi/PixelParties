// ENTFALLEN (14.12.2026): Der Export nach public/campaign/scenes/academy/ war eine tote Kopie aller Szenen — der Story-Modus
// liest public/campaign/scenes/ nicht rekursiv, gespielt wird die Academy aus public/academy/ (tools/build-game.js). Die Datei
// bleibt nur, damit gewohnte Befehlsketten nicht abbrechen; sie tut nichts mehr und kann später ganz weg.
console.log('export.js: entfällt (Szenen kommen nur noch über tools/build-game.js ins Spiel).');
