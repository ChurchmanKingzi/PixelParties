'use strict';
// ═══════════════════════════════════════════════════════════════════
//  SKILL TEST — ZENTRALE REGEL- UND BALANCE-KONSTANTEN
//
//  Alles, was man am Modus später drehen will, steht HIER (und in
//  `skilltestLegal` in data/cards.json für den Kartenpool). Server,
//  Bots und Client lesen dieselben Werte; nichts davon ist in der
//  Engine verstreut.
// ═══════════════════════════════════════════════════════════════════

const CONFIG = {
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 8,

  // ── Vorbereitung ───────────────────────────────────────────────
  HAND_SIZE: 18,
  // Semi-fixe Raten der Startkarten (Spieler-Vorgabe 6.10.): Heroes 3–5,
  // Abilities 1–5, Creatures 4–12, der Rest verteilt sich auf Artifacts,
  // Potions und Attacks/Spells. Ascended Heroes: nie.
  HAND_RATES: {
    heroes:    [3, 5],
    abilities: [1, 5],
    creatures: [4, 12],
  },
  // Mindestzahl „Rest"-Karten (Artifacts/Potions/Attacks/Spells), damit
  // 5 + 5 + 12 = 22 > 18 nicht möglich ist: die Stichprobe der drei
  // Bereiche wird so lange gekürzt, bis mindestens so viel übrig bleibt.
  MIN_REST_CARDS: 3,
  // Gewichte der Rest-Verteilung. `AttackSpell` zieht gleichverteilt aus
  // der Vereinigung beider Kartentypen (= überwiegend Spells).
  REST_WEIGHTS: { Artifact: 30, Potion: 12, AttackSpell: 58 },

  // ── Recycler ───────────────────────────────────────────────────
  RECYCLE_EVERY: 2,          // nach jeder 2. eingeworfenen Karte kommt eine neue
  RECYCLE_GOLD: 4,           // +Gold je eingeworfener Karte
  // Heldenpartner (Nutzer 7.10.): Karten, die GARANTIERT mit dem Hero auf der Hand liegen, zusätzlich zu den Spells, die sein Text namentlich nennt
  // (Luna → Firewall, Sol Rym → Chain Lightning …, siehe hand-rules.js).
  HERO_PARTNERS: {
    'Cute Princess Mary': ['Cute Phoenix'],
    'Baaliel, the Demon General': ['Horned Demon'],
    'Damus, the Prophet of Apocalypse': ['Ifrit'],
    'Arthor, the King of Blackport': ['The White Eye'],
  },
  // Zufällige Partner: der Held bringt `count` [min, max] verschiedene Karten aus `from` mit (Tsu'Ki: 1–3 Lunatic-Ausrüstungen). `from` leer = alle legalen
  // Karten, deren Name mit `prefix` beginnt.
  HERO_RANDOM_PARTNERS: { "Tsu'Ki, the Lunatic Princess": { prefix: 'Lunatic Cycle', count: [1, 3] } },
  // Typ-Gewichte für die Recycler-Ausgabe. `null` = reiner Zufall über
  // den verbleibenden Pool (Spieler-Vorgabe: „zufällige neue Karte").
  RECYCLER_TYPE_WEIGHTS: null,

  // ── Timer (Defaults; im Raum-Dialog änderbar / abschaltbar) ─────
  DEFAULT_PREP_TIMER_SEC: 300,
  DEFAULT_TURN_TIMER_SEC: 90,
  PREP_TIMER_RANGE: [30, 1800],
  TURN_TIMER_RANGE: [15, 600],

  // Start-Gold: ein Resource-Tick am Spielbeginn (+4 plus Boni wie Wealth).
  START_GOLD_TICK: 4,

  // Die vier Cardinal Beasts sind alle legal, aber je Partie fehlt EIN zufälliges davon (pool.js) — es sind nie alle vier
  // gleichzeitig im Spiel („You win the game“-Fenster bleibt so klein). Leere Liste = keine Rotation.
  CARDINAL_BEASTS: ['Cardinal Beast Baihu', 'Cardinal Beast Qinglong', 'Cardinal Beast Xuanwu', 'Cardinal Beast Zhuque'],

  // ── Lookahead (Monte-Carlo-Suche der Bots, skilltest/mcts.js) ───
  // Vor einer verbrauchenden Aktion spielt der Bot die besten Kandidaten ein paar Mal probeweise durch (Schnappschuss der Engine →
  // Aktion → die übrigen Sitze bis zum nächsten eigenen Zug mit der Standard-Policy → Stellung bewerten → zurück) und wählt den
  // besten. Live-Spiele nutzen es standardmäßig; Training und Simulation nur mit `runGame({ mcts })` (sonst viel zu langsam).
  MCTS: {
    ENABLED: true,         // Bots im Live-Spiel suchen (PP_ST_MCTS=0 schaltet ab)
    ROLLOUTS: 2,           // Rollouts je Kandidat (Grundwert; Persona-Gewicht `lookahead` skaliert ihn)
    TOP_K: 5,              // höchstens so viele Kandidaten (nach Heuristik) werden gegeneinander simuliert
    MAX_MS: 1200,          // Zeitbudget je Entscheidung (live; 0 = unbegrenzt, z. B. in Tests)
    MAX_PARALLEL: 2,       // höchstens so viele Suchen zugleich im Prozess (viele Räume); weitere Entscheidungen fallen nach der Heuristik (0 = unbegrenzt)
    ROUNDS: 1,             // so oft kommt der Sitz in der Simulation wieder an die Reihe, bevor bewertet wird
    MAX_SIM_TURNS: 60,     // Sicherheitsgrenze: simulierte Züge je Rollout
    SIM_GEGNER: 4,         // höchstens so viele fremde Züge spielt ein Rollout nach der eigenen Aktion durch: er läuft am Stück, und solange steht der ganze Server (0 = alle bis zum nächsten eigenen Zug)
    WIN_BONUS: 2500, LOSS_PENALTY: 2500, ELIM_BONUS: 450,   // Endwerte in Einheiten der Stellungsbewertung (policy.sideValue)
    LEADER_BLEND: 0.35,    // Anteil des stärksten Gegners an der Bewertung der Gegner (Rest: Mittel) — wer führt, ist die Gefahr
    FAIL_PENALTY: 60,      // eine Aktion, die gar nicht zählt (Zug nicht verbraucht), wird abgewertet
    PRIOR_WEIGHT: 0.35,    // Gewicht der Heuristik-Rangfolge neben dem Simulationsergebnis
    FOCUS_SEATS: 3,        // so viele Gegner (die stärksten) werden als Ziel-Fokus probiert (Planvarianten: wen angreifen?); 0 = keine Zielvarianten
    VARIATION_TOP: 3,      // …für die so vielen vordersten Kandidaten, die unter Gegnern ein Ziel wählen
    FOCUS_PENALTY: 0.1,    // Fokus-Arme müssen die Standard-Zielwahl um so viele Streuungen schlagen
    COMMON_RANDOM: true,   // gemeinsame Zufallszahlen: der k-te Rollout jedes Kandidaten nutzt denselben Zufallsstrom (weniger Rauschen im Vergleich)
  },

  // Sicherheitsnetz: nach so vielen Rounds endet die Partie (die meisten Heroes/HP gewinnen). 0 = aus.
  MAX_ROUNDS: 150,

  // ── Belohnungen (SC) ───────────────────────────────────────────
  SC_PER_ROUND: 1,
  SC_PER_OUTLASTED_PLAYER: 5,
  SC_WIN_BONUS: 5,
};

// Karten, die der Modus grundsätzlich NIE verwendet — unabhängig vom
// Feld `skilltestLegal` (Sicherheitsnetz: selbst ein versehentlich auf
// true gesetzter Eintrag gelangt nicht in den Pool).
const HARD_EXCLUDED_TYPES = new Set(['Ascended Hero', 'Token', 'Creature/Token']);

// Ausnahmen, mit denen `skilltestLegal` initial auf false gesetzt wird.
// Danach wird das Feld per Hand in cards.json kuratiert — das Skript
// scripts/skilltest/set-skilltest-legal.js überschreibt vorhandene Werte NIE.
const INITIAL_ILLEGAL_NAMES = new Set([
  'Divinity',                  // nur als Start-Ability (s. START_ABILITY_BAN_EXEMPT)
  'Performance',
  'Attack',                    // der Basisangriff ist im Modus ein virtueller Klick-Angriff
  'Flying Island in the Sky',  // Layout-Probleme bei 8 Spielern
]);

// Start-Abilities ignorieren die Pool-Sperre (z. B. Zhigao startet mit
// Divinity ×2). Sie sind keine „existierenden Karten" im Sinn der
// Einmaligkeitsregel.
const START_ABILITY_BAN_EXEMPT = true;

module.exports = {
  CONFIG, HARD_EXCLUDED_TYPES, INITIAL_ILLEGAL_NAMES, START_ABILITY_BAN_EXEMPT,
};
