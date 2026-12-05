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
  ],
  [
   {
    "id": "s3_1",
    "cab": "Spore Storm '91",
    "title": "Feed the Vermin",
    "tier": "medium",
    "attract": "SPORE STORM '91\nTHE MUSHROOM EATS WHAT YOU SUMMON...\n...OR WHAT YOU LEFT LYING AROUND",
    "hint": "That Vermin is a garbage disposal with a hair trigger, so think about which of your Creatures you'd actually like it to eat.",
    "solved": "Ha! You fed my mushroom a live grenade. That's exactly the kind of table manners I respect."
   },
   {
    "id": "s3_2",
    "cab": "Mummy Bounce Arena",
    "title": "Hand It Back",
    "tier": "medium",
    "attract": "MUMMY BOUNCE ARENA\nTHE GUARDS RETURN TO SENDER\nYOU PICK THE SENDER",
    "hint": "Those Guards only ever bounce something that isn't the card you just played, so choose a Hero where 'something else' can mean exactly one thing.",
    "solved": "You turned my bouncers into a courier service. Hand it back, hand it forward, burn it all down. Beautiful."
   },
   {
    "id": "s3_3",
    "cab": "Poker Face Pinball",
    "title": "Call the Bluff",
    "tier": "medium",
    "attract": "POKER FACE PINBALL\nTHEY HOLD ALL THE CARDS...\n...MAKE THEM HOLD ONE MORE",
    "hint": "Their health bars are a decoy; count the cards left in that deck, and remember a frozen Hero can't flip anything over.",
    "solved": "Seven cards out of a six-card deck. You didn't beat my cabinet, you bankrupted it."
   },
   {
    "id": "s3_4",
    "cab": "Heist Hustle 2000",
    "title": "Pay Them Back Later",
    "tier": "medium",
    "attract": "HEIST HUSTLE 2000\nSTEAL IT. SPEND IT. GIVE IT BACK.\nORDER OF OPERATIONS NOT INCLUDED",
    "hint": "Every coin you hand them is a coin they can spend on that Ring, so ask yourself when you can afford to be generous.",
    "solved": "You robbed them, blew them up, and paid them back with their own cannon. That's not a heist, that's accounting."
   }
  ],
  [
   {
    "id": "s4_1",
    "cab": "Mummy Mail Express",
    "title": "Return to Sender",
    "tier": "medium",
    "attract": "MUMMY MAIL EXPRESS\nONE PACKAGE. NO RETURN ADDRESS.\nPLEASE FORWARD TO THE FAIRY",
    "hint": "Getting mummified isn't the end of a Hero, it's a new job description, so read what the Token lets you do.",
    "solved": "You signed for my package and mailed it straight to the fairy. Postage paid, return to sender!"
   },
   {
    "id": "s4_2",
    "cab": "Hex Refund",
    "title": "Curse Refund",
    "tier": "medium",
    "attract": "HEX REFUND\nTHEY CURSE YOUR SPELL. YOU KEEP THE CHANGE.\nINSERT WORTHLESS COIN TO CONTINUE",
    "hint": "A Curse that cancels a free Spell still pays out its refund, so pick a caster who'd fumble it on purpose.",
    "solved": "You handed my witch a free Spell to ruin and pocketed the refund. That's not a counter-play, that's a coupon."
   },
   {
    "id": "s4_3",
    "cab": "Great Escape Turbo",
    "title": "Escape Eats the Armor",
    "tier": "medium",
    "attract": "GREAT ESCAPE TURBO\nEVERY ESCAPE HAS A PRICE\nMAKE SURE THEY PAY WITH THE ARMOR",
    "hint": "Escape always costs a card, and they've only got one card left to spend, so make Toras run first.",
    "solved": "He escaped, sure, by throwing his buddy's armor out the window. Then you blew up the window."
   },
   {
    "id": "s4_4",
    "cab": "Snowball Siege",
    "title": "Freeze Your Own Counterspeller",
    "tier": "hard",
    "attract": "SNOWBALL SIEGE\nTHEIR BANNER FREEZES ANYONE YOU HIT\nSO HIT THE ONE WHO TALKS BACK",
    "hint": "That Banner Bearer freezes whoever takes the first hit, and you'd really like a certain smug wizard to stop moving his lips.",
    "solved": "You made my own flag freeze my own counterspeller. That's the cruelest snowball fight I've ever lost."
   }
  ]
 ],
 "corner": null
};
