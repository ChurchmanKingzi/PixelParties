// Coin-Op Cove: Gus' Rätsel-Automaten (arcade.js). Je Set vier Automaten, vom leichtesten zum schwersten; die Puzzles liegen
// verschlüsselt unter data/academy-puzzles/<id>.json. Felder: cab (Automat), title, tier, attract (Bildschirm), hint (Gus nach dem
// zweiten Fehlversuch), solved (Gus beim ersten Lösen); der Eck-Automat dazu pro (berühmter Profi) und lore.
window.PPArcadeData = {
 "sets": [
  [
   {
    "id": "s1_1",
    "cab": "Quick Draw '89",
    "title": "Free Shot First",
    "tier": "easy",
    "attract": "QUICK DRAW '89\nTWO FOES. ONE ACTION. ZERO EXCUSES.\nINSERT 1 SC TO DRAW",
    "hint": "Rule one from the beta: the first swing of the turn is on the house, so spend the freebie on the guy who doesn't need the big stick.",
    "solved": "Free shot first, heavy hitter second, exactly like the '89 patch notes said."
   },
   {
    "id": "s1_2",
    "cab": "Inferno Blitz",
    "title": "Already Burning",
    "tier": "easy",
    "attract": "INFERNO BLITZ\nEVERYTHING BURNS... EVENTUALLY\nHIGH SCORE: NOBODY",
    "hint": "Burn ticks for sixty when their turn starts, so nobody has to drop dead tonight; everybody just has to be at sixty or less with a flame on them.",
    "solved": "Sixty, sixty, sixty, toast; cleanest burn math this cabinet's seen since the beta."
   },
   {
    "id": "s1_3",
    "cab": "Brain Drain Deluxe",
    "title": "Pay With the Skull",
    "tier": "easy",
    "attract": "BRAIN DRAIN DELUXE\nTOO DUMB FOR THE SPELL? PAY THE DIFFERENCE.\nNO REFUNDS",
    "hint": "Wisdom lets the smart guy cast above his pay grade, but he settles the bill in cards, so pick the card that fights back on its way out.",
    "solved": "Fireball on the big two and the necklace hits the floor swinging; you just turned a tax into a weapon."
   },
   {
    "id": "s1_4",
    "cab": "Monkee Money Mania",
    "title": "Keep One Coin",
    "tier": "easy",
    "attract": "MONKEE MONEY MANIA\nINVEST! INVEST! INVEST!\nBANK RUNS NOT INCLUDED",
    "hint": "Logan's prospectus has one line of fine print nobody read in the beta either: the second your wallet hits zero, the whole portfolio evaporates.",
    "solved": "Forty-four in, one in the pocket, two-twenty out; Logan wants you on his newsletter."
   }
  ],
  [
   {
    "id": "s2_1",
    "cab": "Snake Bite Turbo",
    "title": "Venom Before Vial",
    "tier": "easy",
    "attract": "SNAKE BITE TURBO\nVENOM FIRST, QUESTIONS LATER\n1 SC = 1 BITE",
    "hint": "That snake is a picky eater and only spits into a clean target, so think hard about which of your two poisons goes in first.",
    "solved": "One stack from the snake, two from the vial, ninety on the tick; textbook toxicology."
   },
   {
    "id": "s2_2",
    "cab": "Mediblaster 3000",
    "title": "Bad Medicine",
    "tier": "easy",
    "attract": "MEDIBLASTER 3000\nTHE CURE IS WORSE THAN THE DISEASE\nPATENT PENDING",
    "hint": "A Heal stays a Heal only until somebody wires it backwards, and the Decay guy can do that wiring without punching his time card.",
    "solved": "You healed a demon to death; back in the beta we called that the bedside-manner exploit."
   },
   {
    "id": "s2_3",
    "cab": "Holy Smokes!",
    "title": "Knock Out the Saint",
    "tier": "easy",
    "attract": "HOLY SMOKES!\nTHE SAINT PROTECTS HER FLOCK\nUNLESS SHE'S SEEING STARS",
    "hint": "Johanna's halo only works while she's awake, so ask yourself what in your hand can ring her bell before you light the candles.",
    "solved": "Ring her bell, then torch the whole chapel; Johanna never saw it coming, literally."
   },
   {
    "id": "s2_4",
    "cab": "Volcano Smash II",
    "title": "Strike While It's Hot",
    "tier": "medium",
    "attract": "VOLCANO SMASH II\nHEAT IT. HAMMER IT. HIT IT TWICE.\nTURBO EDITION",
    "hint": "The volcano hammer only really wakes up against something that's already burning, and your two swings aren't worth the same, so match each swing to the right head.",
    "solved": "Burn, equip, tap the little guy, then two-forty on the big one plus the tick; that's the full volcano combo."
   }
  ]
 ],
 "corner": null
};
