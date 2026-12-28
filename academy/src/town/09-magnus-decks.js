<script>/* 09-magnus-decks.js */
// MAGNUS WECHSELT WIRKLICH SEIN DECK (Spielgestalter 8.12.2026: „Magnus soll tatsächlich regelmäßig sein Deck wechseln, wie er
// ja in seinen Texten oft behauptet.“). Bibel: cast.CAST.magnus.deckPool, decks.DECKS.magnus.rotation.
//
// POOL: alle Starter- und Structure-Decks des Spiels (data/SampleDecks), die KEINE andere Figur der Academy spielt — Stadt-Herausforderer
//   (Bibel group "town": Marisol, László, Edda/Mika, Hamish, Vigo, Ravi, Enzo, Constance, Juno, Dex/Dunstan, Inés …) zählen nicht, die
//   dürfen dasselbe Deck haben. Belegt und darum NICHT im Pool: Heal Burn (bis 10.12.2026 Camille, seither frei; Pool noch nicht nachgezogen), Suicide Bombers (Willas), Bamboo Warrior (Lucas),
//   Big Stomp (Baylee), Bone Rush (Isolde), Boom Boom Kaboom (Tobias), Burning Inferno (Branden), Cool Gang (Lilia), Crystal Gifts
//   (Livvie), Cute Commando (Marit), Deepsea Terror (Saoirse), Elven Vanguard (Hedda), End of the World (Ophelia), Guardians of the
//   Treasure Cave (Gideon), Lightning Caller (Rex), Man's Best Friends (Anni), Mawstruck (Marrow), Null and Void (bis 22.12.2026 Victoria, seither frei; Pool noch nicht nachgezogen), Parts of the
//   Soul (Eloise), Pew-Pew (Priya), Sacrificial Demons (Fiona), Shifting Sandlands (Viktor), Slimy Infestation (Pippa), Slip 'n Slide
//   (Sunny), Spell Industrialization (Ashton), Grand Rebellion (Tariq); Gather That Storm ist Rowans Grundliste (nie im Pool; als
//   vorgemerkter Moment in 05-helpers.js). Kommt ein neues Deck ins Spiel oder bekommt eine Figur eines dieser Decks, Pool hier anpassen.
// DECKDATEIEN: academy/data/decks/magnus/magnus_<kurz>.txt (unverändert aus data/SampleDecks, nur „Name: This Week: …“), daraus
//   public/campaign/decks/academy_magnus_<kurz>.txt (tools/decks.py). One-Two-Punch bleibt academy_magnus.txt (Bibel decks.DECKS.magnus).
//   Sprüche je Deck: data/duel-lines.json unter magnus_<kurz> (der Server sucht sie unter der Deck-Id, server.js academyLinesFor).
// TAKT: Tag 1 ist ein Montag. Woche 1 (Tag 1–7) One-Two-Punch, danach wechselt er montags, meist jede Woche, manchmal nach zwei
//   (DUR, zyklisch). Dazu: Schlägt Rowan ihn in einem Duell, wirft er das Deck am NÄCHSTEN Tag weg (Duell-Spruch „I'm dropping this
//   deck tomorrow anyway“), höchstens ein Wechsel je Tag; s.vars.mg_drop (Anzahl), s.vars.mg_drop_from (Tag, ab dem der letzte gilt).
// ANBINDUNG: _head.html (Duell-Schritt: ohne eigenes deckId/deckOverride/swap/opponentDeckOverride spielt die Figur STORY.deckRota.deckId,
//   danach STORY.deckRota.after), _tail.html (People-Fenster und „Deck learned“ zeigen das Deck der Woche: STORY.deckRota.shown).
//   In Texten: MG_DECK(s) → { id, name, heroes, key, wr, why, starter } (wr: Siegquote als Wörter, why: sein Grund, in seiner Stimme),
//   MG_FRESH(s) (true, wenn er das Deck heute zum ersten Mal spielt).
(function () {
  const P = (id, name, heroes, key, wr, why, starter) => ({ id, name, heroes, key, wr, why, starter: !!starter });
  const POOL = [
    P("magnus", "One-Two-Punch", ["Bill, the Angry Auctioneer", "Ghuanjun, the Undead Martial Artist", "Elana, the Rocky Rebel"],
      [["Ghuanjun, the Undead Martial Artist", "May make up to three different attacks in a turn if nobody else acts; his targets cannot drop below one health that turn."],
       ["Bill, the Angry Auctioneer", "Starts the game with two equipment cards already searched."],
       ["Elana, the Rocky Rebel", "Reshuffles her hand for one more card each turn."]],
      "fifty-nine point four", "Three attacks a turn, and nobody on the island has a sideboard for it."),
    P("magnus_hellfire", "Hellfire Battery", ["Tempeste, the Weather Fairy", "Baaliel, the Demon General", "Thalia, the Fun Fairy"],
      [["Baaliel, the Demon General", "Summons Horned Demons at any level, one of them each turn as a free Action; every defeated target powers them all up."],
       ["Tempeste, the Weather Fairy", "Takes the hits so that his other Heroes take a hundred less from everything."],
       ["Thalia, the Fun Fairy", "Makes his Support Spells cheaper, one copy of each per turn."]],
      "fifty-seven point nine", "Demons that grow every time anything dies. The numbers love a snowball."),
    P("magnus_cosmos", "Depths of the Cosmos", ["Blackstache, Scourge of the Pixel Seas", "Argos, the Eye of the Cosmos", "Cooldin, King of Coolness"],
      [["Argos, the Eye of the Cosmos", "Counts the cards in your hand every turn and turns that number into a Cosmic Depths Creature."],
       ["Blackstache, Scourge of the Pixel Seas", "Nobody can end his turn early, and Terror does nothing to him."],
       ["Cooldin, King of Coolness", "Plays a cheap Area for free once a turn, and ends the turn on it."]],
      "fifty-eight point two", "It punishes a full hand. Everybody here holds a full hand."),
    P("magnus_cult", "Join our Cult", ["Tharx, the Never-Losing General", "Klaus, the Cult Leader", "Ingo, Investor of Evil"],
      [["Klaus, the Cult Leader", "Casting a Decay Spell drops a smaller Creature straight from his hand into play."],
       ["Ingo, Investor of Evil", "Four Gold for every Creature that lands in a Support Zone."],
       ["Tharx, the Never-Losing General", "Draws a card for every Creature that has survived a turn."]],
      "fifty-eight point eight", "A Hero called the Never-Losing General. I didn't pick it for the name. Mostly."),
    P("magnus_idej", "Idej Illusions", ["Lizbeth, the Reaper of the Light", "Idej Lord Daiyo", "Elana, the Rocky Rebel"],
      [["Idej Lord Daiyo", "Starts the game with three Idej Projections already attached."],
       ["Lizbeth, the Reaper of the Light", "On his turn she uses every Ability your Heroes have, as if they were hers."],
       ["Elana, the Rocky Rebel", "Reshuffles his hand for one more card each turn."]],
      "fifty-nine point one", "It plays your own Abilities against you. I like a deck that reads the other person's notes."),
    P("magnus_sunfencer", "Sun Fencer Frenzy", ["Kazena, the Storming Rebel", "Taio, the Sun Fencer", "Bill, the Angry Auctioneer"],
      [["Taio, the Sun Fencer", "Twenty more Attack for every Artifact he wears; with an expensive one his Destruction Spells get cheaper."],
       ["Bill, the Angry Auctioneer", "Starts the game with two equipment cards already searched."],
       ["Kazena, the Storming Rebel", "Draws up to seven cards once a turn, and then nothing more that turn."]],
      "fifty-eight point five", "Bill again, with a better sword. Continuity is fine when it's statistically justified."),
    P("magnus_venom", "Venom Swamp", ["Medea, the Swamp Witch", "Zsos'Ssar, the Serpent Warlord", "Fiona, the Princess of Blackport"],
      [["Medea, the Swamp Witch", "Everything of yours takes double damage from Poison."],
       ["Zsos'Ssar, the Serpent Warlord", "Poisons his own side to cast Decay Magic, and hits forty harder for every Poisoned target on the board."],
       ["Fiona, the Princess of Blackport", "Twenty Gold every time something bad happens to her."]],
      "fifty-seven point six", "Yes, it's a Starter Deck. The numbers don't know what a starter is.", true),
    P("magnus_steamdwarf", "Steam Dwarf Mines", ["Cute Nerd Magenta", "Layn, Defender of Deri", "Alice, the Puppeteer Girl"],
      [["Cute Nerd Magenta", "Discards a card once a turn to send exactly the card she wants from the deck to the discard pile."],
       ["Layn, Defender of Deri", "Every Creature she summons gets a hundred more HP."],
       ["Alice, the Puppeteer Girl", "Deals fifty damage for every Creature of his that has survived a turn."]],
      "fifty-eight point three", "An engine. You can chart an engine."),
    P("magnus_morph", "Morph and Kill", ["Alice, the Puppeteer Girl", "Waflav, the Metamorphing Monstrosity", "Cooldin, King of Coolness"],
      [["Waflav, the Metamorphing Monstrosity", "Every target he defeats gives him a counter to spend on three cards, an extra Ability or three Abilities at once."],
       ["Alice, the Puppeteer Girl", "Deals fifty damage for every Creature of his that has survived a turn."],
       ["Cooldin, King of Coolness", "Plays a cheap Area for free once a turn, and ends the turn on it."]],
      "fifty-nine point zero", "It gets stronger every time it wins a fight. I identify with the principle."),
    P("magnus_weapons", "Great Weapon Master", ["Arthor, the King of Blackport", "Toras, Master of all Weapons", "Fiona, the Princess of Blackport"],
      [["Toras, Master of all Weapons", "Forty more Attack for every differently named weapon he carries, but never more than one target."],
       ["Arthor, the King of Blackport", "Every Spell he casts makes you discard a card while you hold more than one."],
       ["Fiona, the Princess of Blackport", "Twenty Gold every time something bad happens to her."]],
      "fifty-eight point seven", "One Hero, every weapon in the box. It's a spreadsheet with a sword."),
    P("magnus_poison", "Poison Torture", ["Fiona, the Princess of Blackport", "Reiza, the Chief Tormentor", "Medea, the Swamp Witch"],
      [["Reiza, the Chief Tormentor", "Each single-target hit stuns and poisons; once all your targets are Poisoned she acts twice a turn."],
       ["Medea, the Swamp Witch", "Everything of yours takes double damage from Poison."],
       ["Fiona, the Princess of Blackport", "Twenty Gold every time something bad happens to her."]],
      "fifty-seven point eight", "Stun, poison, repeat. It isn't pretty. Pretty has no column."),
    P("magnus_spellbound", "Spellbound Chaos", ["Victorica, the Eternal Empress", "Chaos-Diamond, the Cracked Keeper", "Tryse, the Shadow Slayer"],
      [["Chaos-Diamond, the Cracked Keeper", "Spends his Action to cast the top two Spells of a fixed fifteen-Spell Potion Deck for free."],
       ["Tryse, the Shadow Slayer", "Every target he defeats makes you discard two random cards, twice a turn."],
       ["Victorica, the Eternal Empress", "Clears one of his own Pollution Tokens each turn."]],
      "fifty-eight point one", "It's called Chaos, and it's the most deterministic list I've run. Names are marketing."),
    P("magnus_divinity", "To Attain Divinity", ["Barker, the Monster Tamer", "Archibald, the Archmage", "Kazena, the Storming Rebel"],
      [["Archibald, the Archmage", "Casts a Normal Spell he discards as a free Action, once a turn."],
       ["Barker, the Monster Tamer", "Puts a cheap Creature into play before his first turn starts."],
       ["Kazena, the Storming Rebel", "Draws up to seven cards once a turn, and then nothing more that turn."]],
      "fifty-nine point three", "Slow, then inevitable. I've decided I can be patient for a week."),
    P("magnus_blackport", "Shadows over Blackport", ["Bill, the Angry Auctioneer", "Arthor, the King of Blackport", "Jenny, the Class Fairy"],
      [["Arthor, the King of Blackport", "Every Spell he casts makes you discard a card while you hold more than one."],
       ["Jenny, the Class Fairy", "Takes Abilities back into his hand to draw that many cards."],
       ["Bill, the Angry Auctioneer", "Starts the game with two equipment cards already searched."]],
      "fifty-eight point six", "Your hand, emptied, one Spell at a time. Very tidy."),
    P("magnus_gates", "Gates to Hell", ["Nicolas, the Hidden Alchemist", "Silent Water Mizune", "Treasure Huntress Semi"],
      [["Nicolas, the Hidden Alchemist", "Lets him put Potions in his main deck, two a turn."],
       ["Silent Water Mizune", "Sends his own Surprises to the discard pile to draw cards."],
       ["Treasure Huntress Semi", "Six more Gold every turn."]],
      "fifty-seven point seven", "Potions in the main deck. It looks wrong, and it wins, and I only care about the second part."),
    P("magnus_sparks", "Flying Sparks", ["Enigma, the Seller of Secrets", "Lilly, the Charming Infiltrator", "Alice, the Puppeteer Girl"],
      [["Enigma, the Seller of Secrets", "Looks at the top five cards of YOUR deck and takes two copies of the one he likes."],
       ["Lilly, the Charming Infiltrator", "Draws a card whenever he takes one of yours."],
       ["Alice, the Puppeteer Girl", "Deals fifty damage for every Creature of his that has survived a turn."]],
      "fifty-eight point four", "It shops in your deck. I've always wanted to see what other people are carrying."),
    P("magnus_butterflies", "Dance of the Butterflies", ["Elana, the Rocky Rebel", "Beato, the Butterfly Witch", "Willy, the Valiant Leprechaun"],
      [["Willy, the Valiant Leprechaun", "Five cards or thirty Gold at the end of his first turn, and no hand limit until the next."],
       ["Beato, the Butterfly Witch", "Can use any level 1 Spell or Creature."],
       ["Elana, the Rocky Rebel", "Reshuffles his hand for one more card each turn."]],
      "fifty-seven point five", "A gambler's deck. I've done the math on the gamble. It's not a gamble if you've done the math."),
    P("magnus_kingzi", "Bloody King Zi", ["Cooldin, King of Coolness", "Timeless King Zi", "Kazena, the Storming Rebel"],
      [["Timeless King Zi", "Shows you three Spells from his deck; you choose one, he casts it free, the other two are deleted."],
       ["Kazena, the Storming Rebel", "Draws up to seven cards once a turn, and then nothing more that turn."],
       ["Cooldin, King of Coolness", "Plays a cheap Area for free once a turn, and ends the turn on it."]],
      "fifty-nine point two", "You choose which Spell hits you. People hate it. The win rate doesn't.")
  ];
  // Dauer der Abschnitte in Wochen (zyklisch): „every week or two“
  const DUR = [1, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2];
  const week = (day) => Math.max(0, Math.floor(((day || 1) - 1) / 7));
  const segOf = (w) => { let s = 0, t = 0; for (;;) { t += DUR[s % DUR.length]; if (w < t) return s; s++; } };
  const segStart = (s) => { let t = 0; for (let i = 0; i < s; i++) t += DUR[i % DUR.length]; return t * 7 + 1; };   // erster Tag des Abschnitts
  const drops = (s) => { const v = (s && s.vars) || {}, n = v.mg_drop || 0; return n - (n > 0 && (s.day || 1) < (v.mg_drop_from || 0) ? 1 : 0); };
  const idx = (s) => (segOf(week(s && s.day)) + drops(s)) % POOL.length;
  const cur = (s) => POOL[idx(s)];
  // Seit wann (Tag) spielt er das aktuelle Deck: Montag des Abschnitts oder der Tag nach Rowans letztem Sieg, was später kommt
  const since = (s) => { const v = (s && s.vars) || {}, d = s.day || 1, a = segStart(segOf(week(d))), b = d >= (v.mg_drop_from || 0) ? (v.mg_drop_from || 0) : 0; return Math.max(a, b); };
  const BY = {}; POOL.forEach(p => { BY[p.id] = p; });
  STORY.deckRota = {
    pool: POOL,
    // Deck-Id fürs Duell (academy_<id>.txt) oder null (dann das Deck der Figur)
    deckId: (id, s) => id === "magnus" ? cur(s).id : null,
    // Deck für People-Fenster und „Deck learned“ ({ name, heroes, key }) oder null
    shown: (id, s) => { if (id !== "magnus") return null; const p = cur(s); return { name: "This Week: " + p.name, heroes: p.heroes, key: p.key }; },
    // Nach einem Duell: Rowan hat Magnus geschlagen → morgen ein neues Deck (höchstens ein Wechsel je Tag)
    after: (id, s, won) => { if (id !== "magnus" || !won) return; s.vars = s.vars || {}; const d = (s.day || 1) + 1;
      if (s.vars.mg_drop_from === d) return; s.vars.mg_drop = (s.vars.mg_drop || 0) + 1; s.vars.mg_drop_from = d; },
    since, byId: (k) => BY[k] || null
  };
  STORY.MG_DECK = cur;
  STORY.MG_SINCE = since;
})();
// Kurzformen für Szenen (global wie die übrigen Helfer)
const MG_DECK = (s) => STORY.MG_DECK(s);
const MG_FRESH = (s) => !!s && STORY.MG_SINCE(s) === s.day;   // heute zum ersten Mal mit diesem Deck
</script>
