'use strict';
// Folge 3 „Hint Hunting“: keine Partie, sondern drei Puzzles aus der Bibliothek des Spiels (data/puzzles: „Already Burning“, „Return to Sender“, „Spend It for Her“).
// Solange nur die Szenen ohne Spielfeld gebaut sind, liefert Folge 2 die Partie im Hintergrund (sie ist nie zu sehen).
module.exports = {
  ...require('../nathan-dom/partie.js'),
  karten: ['Silent Water Mizune', /* Szene 2 */ 'Tharx, the Never-Losing General', 'Layn, Defender of Deri', 'Ingo, Investor of Evil', 'Alice, the Puppeteer Girl', 'Wall Breaker General Ralzish', 'Gathering Storm'],
  figuren: ['chuck-the-crazy-veteran', 'wall-breaker-general-ralzish'],
};
