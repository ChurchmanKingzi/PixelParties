<script>/* 49-card-gifts.js */
// KARTEN SCHENKEN UND HERAUSFORDERN NACH DEN PLACEMENTS (Wunsch des Autors: „Und jeder, den man anspricht, sollte immer
// herausgefordert werden können (wobei natürlich nicht jeder immer annimmt), und man sollte Leuten Karten schenken können,
// um Affection zu erhöhen.“) — Mechanik und Reaktionen der Erstsemester hier; Reaktionen der übrigen Figuren in 49b-card-gifts-staff.js.
//
// REAKTIONSDATEN (verbindliches Format, gilt auch für 49b-card-gifts-staff.js):
//   STORY.cardGift = STORY.cardGift || { lines: {} };
//   STORY.cardGift.lines["georgie"] = {
//     tiers: { low: ["\"…\""], mid: ["\"…\""], high: ["\"…\""], top: ["\"…\""] },
//            // low: uncommon (Commons sind nicht schenkbar) · mid: rare/prismatic · high: super/storm/spectral · top: stained/umbra
//            // 1–3 Varianten je Stufe; Text der Figur inkl. Anführungszeichen wie in say-Schritten
//     key:  { "Kartenname": "\"…\"" },        // Schlüsselkarten ihres Decks (gist/plan): besondere Reaktion, bei jeder Seltenheit
//     hero: { "Heldenname": "\"…\"" },        // ihre Helden
//     rarity: { "rare|Kartenname": "\"…\"" }, // optional: ganz bestimmte Karte + Seltenheit (hat Vorrang vor key/hero)
//     extra: ["Kartenname"],                  // optional: auch schenkbar, obwohl nicht im Deck (Reaktion über hero/key bzw. rarity)
//     after: "Erzähltext danach (optional)",
//     learn: LEARN("…"),                      // optional: erste Gabe einer Schlüssel-/Lieblingskarte oder eines Helden
//            oder { "Kartenname": LEARN("…") } // bzw. je Karte (erste Gabe genau dieser Karte); Schlüssel müssen im Katalog stehen
//     learnAny: LEARN("…")                    // optional: erste Kartengabe überhaupt an diese Figur
//   };
//   Eine Zeile, die NICHT mit einem Anführungszeichen beginnt, ist Erzähltext (wie in 48-finds.js).
(function(world,scene){
STORY.cardGift = STORY.cardGift || { lines: {} };
STORY.cardGift.lines = STORY.cardGift.lines || {};
STORY.duelTalk = STORY.duelTalk || { lines: {} };
STORY.duelTalk.lines = STORY.duelTalk.lines || {};

// ── Duelldecks (aus public/campaign/decks/academy_<id>.txt im Spiel-Repo, Start-Fähigkeiten der Helden aus src/cards.json,
//    Schlüsselkarten aus DATA.people[id].deck.key bzw. den ersten vier Einträgen von decks.DECKS.<id>.gist, Lieblingskarten aus
//    cast.CAST.<id>.gifts „Card: …“). h Helden · a Start-Fähigkeiten (nicht schon im Main Deck) · m Main Deck · p Potion Deck ·
//    k Schlüsselkarten · f Lieblingskarten; Zahlen = Stellen in CG_N. Nach Deckänderungen neu erzeugen (Erzeuger im Bericht).
const CG_N = ["Ingo, Investor of Evil","Orthos, the Loyal Guard Dog","Alice, the Puppeteer Girl","Summoning Magic","Wealth","Toughness","Destruction Magic","Alchemy","Beer","Book of Doom","Cute Cheese","Dark Gear","Divine Gift of the Guardian","Loyal Bone Dog","Loyal Hountriever","Loyal Labradoodle","Loyal Pinpom","Loyal Rottweiler","Loyal Shepherd","Loyal Terrier","Magnetic Glove","Performance","The Yeeting","Wheels","Elixir of Quickness","Magic Lamp","Magnetic Potion","Monster in a Bottle","Resuscitation Potion","Legendary Explorer Dajan","Xiong, the Bamboo Guardian","Taio, the Sun Fencer","Adventurousness","Biomancy","Thieving","Amazing Finding","Cool Repair","Earth-Shattering Hammer, Relic of Deri","Fighting","Golden Ankh","Hammer Throw","Heavy Hit","Legendary Sword of a Barbarian King","Quick Attack","Relic in the Sky","Shattered Trident, Treasure of the Deepsea","Sky Archeologist","Spirit of the Barbarian Sword","Spirit of the Super-Killing Knife","Super-Killing Knife, the Tool of Liquidation","The Sun Sword","Thieving Strike","Treasure Chest","Treasure Hunter's Backpack","Weapon Collecting Wight","Cooldin, King of Coolness","Victorica, the Eternal Empress","Wisdom","Divine Gift of Fire","Eraser Beam","Golden Wings","Goldify","Leadership","Magic Mirror","Mana Mining","Pollution Piranha","Pollution Spewer","Pyroblast","Rain of Arrows","Rain of Death","Reincarnation","Shard of Chaos","Tea","The Great Clock Tower \"Big Gwen\"","Rakah, the Loan Shark","Kit, the Shark Researcher","Serket, Dread of the Desert","Creativity","Cannibalism","Terror","Aggressive Town Guard","Blow of the Venom Snake","Deepsea Idol","Doctor Fester","Greatmaw Shark","Greatmaw Siren","Hardy Slime","Harpyformer Choir","Infected Greatmaw","Infinitely Reproducing Slime","Occultism","Thicket","Güldefaber, the King of Dwarfs","Alex, Trainer of Heroes","Alchemic Journal","Divine Gift of the Deepsea","Field Standard","Giga Steroids","Gigantisaur Ankylos","Gigantisaur Brachion","Gigantisaur Chimera","Gigantisaur King Trex","Gigantisaur Pteranos","Gigantisaur Raptoren","Gigantisaur Spinor","Gigantisaur Stegon","Gigantisaur Stomp","Gigantisaur Triceras","Juice","Rocket Sneeze","Smuggler's Pier","The Great Wall of Deri","Training","Klaus, the Cult Leader","Silent Water Mizune","Rafflesia, the Poison Princess","Magic Arts","Support Magic","Decay Magic","Frost Breaker","Ice Sculpture Garden","Icebolt","Icy Grave","Mischief Invasion","Mischief Militia - Banner Bearer","Mischief Militia - Bear Rider","Mischief Militia - Chilly Dog","Mischief Militia - Chilly Wizard","Mischief Militia - Heli Troopers","Mischief Militia - SnowItAll","Mischief Militia - Thaw Blader","Sculpture Guards","Sculpture Theft","Snowstorm Mischief","The White Army","Willy, the Valiant Leprechaun","Codumbus, the Clueless Voyager","Zwei, the Lucky Thief","Pillage","Accidental Dodge","Buttap","Cloud Pillow","Haressassin","Luck","Pocket Catapult","Scavenging Crane","Smug Coin","The Oracle of Heaven","Thebinxan War Counselor","Time Tyrant","Luna Pele, the Flame Dancer","Barker, the Monster Tamer","Singing","Angry Cheese","Boiling Oil","Candlestick Squire","Coffee","Dance of the Flame Pillars","Dichotomy of Luna and Tempeste","Fireshield","Goff, the Burnbringer","Gon, the Frostbringer","Grunge Harpyformer","Heart of the Mountain","Heat Wave","Luna Kiai","Mountain Tear River","Outbreak","Waitress","Calamitusk, the Chaorc War Chief","Chaorc Cannon Fodder","Chaorc Corpse Cannibal","Chaorc Friendly Fireballer","Chaorc Interception","Chaorc Pyre Grill Master","Chaorc Rider Warg","Chaorc Ruin Mourner","Chosen Sacrifice","Fireball","Suspicious Monster","Madaga, the Forsaken Seafarer","Champion, the Stormbringer","Attack","Begin the Race!","Crocodile Race Boat","Declare the Winner","Eager Oarsman","Frog Race Boat","Navigation","Race Boat Captain","Snake Race Boat","Whale Race Boat","Bloom, the Maniacal Botanist","Pes'zet, the Plague Bringer","Idol of Crestina","Inventing","Klaus' Mom","Paraseed","Paraseed Control","Paraseed Greenhouse","Paraseed Zombie","Plant Golem","Poison Pollen","Poisoned Well","Sickly Cheese","Stowaway","The Warlord's Bite","Toxic Fumes","Venom Infusion","Cute Princess Mary","Kazena, the Storming Rebel","Charme","Crushing Defeat","Cute Crown","Cute Hydra","Embodiment of Biseria","Golden Bananas","Hell Fox","Pure Advantage Camel","Cute Nerd Magenta","Layn, Defender of Deri","Glass of Marbles","Mystery Box","Ska Harpyformer","Steam Dwarf Brewer","Steam Dwarf Diver","Steam Dwarf Dragon Pilot","Steam Dwarf Engineer","Steam Dwarf Exterminator","Steam Dwarf Miner","Bottled Flame","Bottled Lightning","Tsu'Ki, the Lunatic Princess","Shu'Chaku, the Blood Moon Projection","Fern, the Ship Slave","Trade","Heal","Lunar Eclipse","Lunatic Cycle - Crescent Moon","Lunatic Cycle - Full Moon","Lunatic Cycle - Gibbous Moon","Lunatic Cycle - Half Moon","Lunatic Cycle - New Moon","Lunatic Golem","Lunatic Hawk","Play Money","Junshi, the Tactical Genius","Kasperov, the King of Kings [B]","Tharx, the Never-Losing General","Learning","Bishop of Kings [B]","Bishop of Kings [W]","Board of Kings","Castling","Knight of Kings [B]","Knight of Kings [W]","Pawn Chain","Pawn Sacrifice","Pawn of Kings [B]","Pawn of Kings [W]","Queen of Kings [B]","Queen of Kings [W]","Rook of Kings [B]","Rook of Kings [W]","Toras, Master of all Weapons","Boris, the Guardian of Blackport","Blade of the Frostbringer","Breaking Strike","Club of Gobbo","Critical Strike","Glass Sword","Muscle Training","Phalanx Pike","Sacred Hammer of the Volcano","Shield of Death","Warhorse","Whirlwind Strike","Logan, the Investment Monkee","Rool, the Troll Guard","Bamboo Shield","Cheeky Monkee","Criminal Monkee","Golden Apple","Magic Ruby","Mimic","Nimble Monkee","Non-Fungible Monkee","Resilient Monkee","Thep, the Court Scribe","Necromancy","Sandy Blob","Soul Shard Ib","Soul Shard Ka","Soul Shard Khet","Soul Shard Ren","Soul Shard Sekhem","Soul Shard Shut","Acid Vial","Beato, the Butterfly Witch","Hulijing, the Foxdemon","Nomu, Wanderer of Worlds","Diplomacy","Clausss, the No-Nonsense Cultist","Cool Rescuer Monia","Dream Dust","Dream World Portal","Dream World Switcheroo","Healing Melody","Smug Mastermind Antonia","Wolflesia, the Canine Flower","Elana, the Rocky Rebel","Asriel, the Sapling Sacrificer","Bouldor Demon","Guardian of Teocuilatl","Herbithorn Demon","Hydrogen Demon","Infernous Demon","Serpentous Demon","Temple of Sacrifice","Afflicted Pests","Afflicted Vermin","Aquatic Arrows","Booby Trap","Cactus Creature","Cosmic Skeleton","Defending the Gate","Mummy Maker Machine","Noble Mummy Guards","Spider Avalanche","Telekinesis","Ushabti of the Great Pharaoh","Water Golem","Fiedel, the Mercenary Mage","Saya, the Plant Princess","Divine Gift of Biseria","Frost Rune","Heart of Ice","Iceage","Instant Cryo Stasis","Mischief Militia - Colored Snow","The Master's Plan","Elixir of Cold","Healing Potion","Petrifying Potion","Smoke Vial","Cute Starlet Megu","Fun-Fun Circus Clown","Fun-Fun Circus Director","Fun-Fun Circus Elephant","Fun-Fun Circus Strongman","Rubin, the Dragoneer Champion","Resistance","Black-Thorn Dragon","Blue-Ice Dragon","Burning Finger","Dragolfin","Flaming Dragonegg","Green Dragoneer","Icy Dragonegg","Red Dragoneer","Shimmering Dragonegg","Sorbereus, the Adapting Dragon","Victory Phoenix Cannon","Mao, the Vengeful Guardian","Guardian Beast Gou","Guardian Beast Hou","Guardian Beast Hu","Guardian Beast Ji","Guardian Beast Long","Guardian Beast Ma","Guardian Beast She","Guardian Beast Tu","Guardian Beast Yang","Guardian Beast Zhu","The First Circle of Hell","Tears of Creation","Alleria, the Queen of Spiders","Sabrina, the Psychic Witch","Premonition","Boots of Hermes","Box Spider","Brain Spider","Crimson Skull Spider","Diamond Spider","Flooding","Glass Wall","Jumper Spider","Jumpscare","Masterpiece","See through the Ruse","Spider Dance","Spider Hive","Spider Silk Bridge","Spike Trap","Toxic Trap","Trapping","Maya, the Nature Fairy","Friendship","Elven Archer","Elven Druid","Elven Forager","Elven Leader","Elven Rider","Psychic Scout","Snow Cannon","Future Tech Gunslinger Riffel","Visionary Genius Heinz","Don Quisto, the Gold Seeker","Blueprints","Future Tech Battery","Future Tech Copy Device","Future Tech Database","Future Tech Drone","Future Tech Fists","Future Tech Gun","Future Tech Jetpack","Future Tech Lamp","Future Tech Mech","Future Tech Organnon","Future Tech Prototypes","Iterative Testing","Misfire","Mysterious Core","The Core's Awakening","Krates, the Smartass","Koperniko, the Stargazer","Kassaran, Seer of Everything","Aurora Borealis","Brilliant Idea","Holy Cheese","Magic Hammer","Nerdy Cheese","Teleportal","Bubbles, the Bouncy Bunny","Bunny Bombs","Cannon Tower","Cheering Rabbit","Cute Bunny","Skull Necklace","Teal Fishing Rod","Winged Haressassin","Teocuilatl, the Embodiment of Gods","Homerun!","Strong Shield","The Hands of Big Gwen","Vampiric Sword","Sparrow, the Bumbling Buffoon","Stealth","Barkeeper","Philosopher's Stone","Potion Juggler","Stranglehold","The Brewer's Blade","Elixir of Immortality","Elixir of Strength","Flashbang","Life Serum","Poison Vial","Sword in a Bottle","Garius, the Great Reformer","3-Headed Giant","Field Cannon","Fruit Bat, Nosferapple","Inconspicuous Lawn Gnome","Lamenting Knight","Mr. Jiggles","Pinaxolotl","Shapeshift","Skeleton Archer","Wise Village Elder","Future Tech Bazooka","Future Tech Escape Device","Future Tech Laser Cannon","Darion, the Blood-Crazy Groundskeeper","Cecilia, the Harrowing Crusader","Bluff","Crusader's Arm-Cannon","Crusader's Cutlass","Crusader's Flintlock","Gravedigger's Shovel","Motharch Squire","Shield of Life","Wanted Poster","Enigma, the Seller of Secrets","Lilly, the Charming Infiltrator","Gabby, the Boarding Broad","Cell Escape","Gather Intel","Infiltration","Informant","Live Show","Love Shot","Mine! Mine! Mine!","Secret Entrance","Mary Crestmas","Arthor, the King of Blackport","Divinity","Accusation","Crystal Well","Distracting Crystal","Intrude","Laser Volley","Letter of Misinformations","Loot the Leftovers","Magic Amber","Mana Absorbing Crystal","No Retreat!","Rain of Spores","Silence","Slow","Spreading Rumor","Weakening Crystal","Potion of Greed","Nicolas, the Hidden Alchemist","Bamboo Staff","Fire Bomb","Metal Harpyformer","Bill, the Angry Auctioneer","Ghuanjun, the Undead Martial Artist","Challenge","Divine Gift of Coolness","Ferocious Tiger Kick","Initiation Ritual","Jump in the River","Slippery Fridge","Strong Ox Headbutt","Tool Freezer","Kent, the Indebted Apprentice","Debt-O-Tron Damage Fees","Debt-O-Tron Model Backup Duplicator","Debt-O-Tron Model Loan Shredder","Debt-O-Tron Model Missing Parts","Debt-O-Tron Model Money Printer","Debt-O-Tron Model Scrap Plow","MOE Bomb","Secret Lab Entrance","Cute Annoyance Mini","Cute Bird","Cute Cat","Cute Dog","Cute Phoenix","Divine Gift of Balance","Forceful Revival","Frolake","Grave Worm","Gravedigger Slap","Populated Island Turtle","Hive's Crown","Sparkfly Architect","Sparkfly Attendant","Sparkfly Queen","Sparkfly Worker","Rha'Bi, the Living Skeleton","Vacarn, the Dark Goblin Necromancer","Styx, the Gate to the Spirit World","Magic Arrows","Raise the Minions!","Skeleton Death Knight","Skeleton Healer","Skeleton Mage","Skeleton Necromancer","Skeleton Priest","Skeleton Reaper","Skeleton Wizard","The Bonegrinder","Treasure Skeleton","Winged Skeleton","Censpartan War Counselor","Cykyran War Counselor","Gorinthian War Counselor","Harpthenean War Counselor","Minocrete War Counselor","War Chest","War Council Gathering Place","Baaliel, the Demon General","Archer of Teocuilatl","Basketskull","Doom Clock","Doom Prophecy","Ferocious Jaguar Warrior","Swift Eagle Warrior","Warrior of Teocuilatl","Dante, the Wanderer of Hell","Feral, the Fortress Breaker","Madame Guillotine, the Great Equalizer","Cataclysm","Reality Crack","The Eighth Circle of Hell","The Fifth Circle of Hell","The Fourth Circle of Hell","The Second Circle of Hell","The Seventh Circle of Hell","The Sixth Circle of Hell","The Third Circle of Hell","Damus, the Prophet of Apocalypse","Pseudonia, the Skill Devourer","Armageddon","Ifrit","Cloud in a Bottle","Pinta, the Singing Ship","Tempeste Moana, the Rain Singer","Alice, the Transfer Student","Angler Angel","Sentient Bomb Golems","Soul Transmigration Ritual","Assault Eagle","Bomb Mite","Doomed Pirate","Golden Ladybug","Gravedigger","Sky Shaman","Spearman","Stellan, the Calm Cat","Cloudy Slime","Cute Camera","Cuteness Sensor","Fiery Slime","Icy Slime","Martyry","Shadowy Slime","Shiny Slime","Slime Rancher","Sparky Slime","Splashy Slime","Bow Sniper Darge","Treasure Huntress Semi","Angelfeather Arrow","Archer","Arrow Slit","Bomb Arrow","Flame Arrow","Golden Arrow","Poisoned Arrow","Racket Arrow","Rainbow's Arrow","Zamorin, the Spice Rajah","Kerthwack, the Reality Breaker","Secret Blue Spice","Secret Golden Spice","Secret Green Spice","Secret Red Spice","Secret Spice Jar","Elixir of Recovery","Horn in a Bottle","Planet in a Bottle","Bakhm, the Desert Digger","Cybug ANTS","Cybug BEE","Cybug CENTIPEDE","Cybug LADYBUG","Cybug LOCUST","Cybug RHINOCEROS","Cybug SCARAB","Excavator Bucket","Magic Amethyst","Troop Annihilation","Arnold, the Maximum Lotl","Escape","Natas, the Master of Hell","Anti Magic Shield","Divine Punishment","Drowned Remains","Off Duty","Rusty Touch","Shamanic Curse","Storm Ring","Reiza, the Chief Tormentor","Zsos'Ssar, the Serpent Warlord","Locke, the Unseen Saboteur","Blade of the Swamp Witch","Stinky Stables","Teppes, the Deepsea Vampire","Siphem, the Deepsea Demon","Dark Deepsea God","Deepsea Bats","Deepsea Jack O' Lantern","Deepsea Monstrosity","Deepsea Mummy","Deepsea Pirate","Deepsea Primordium","Deepsea Werewolf","Deepsea Witch","The Sacred Jewel","Von Pixmarck, the Iron Chancellor","George, the Mad Tyrant King","Nero Zira, the Mastermind","Capture","Powder Keg","Great Detective Doq","Timeless King Zi","Friedhelm, the Misled Avenger","Cool Cheese","Hunting","I Found You!","Massacre","Surefire Shot","Hel, the Bound Specter","Slippery Ice","Slippery Narw","Slippery Pengu","Slippery Polar","Slippery Skates","Slippery Snobbit","Slippery Snowman","Slippery Spikeblock","Slippery Whoolmoth","Johanna, Crusader of Light","Kappa Sword Slash","Kirin Firebreath","Rebelliokai Backup Bakus","Rebelliokai Camouflaged Kappa","Rebelliokai Courtly Kirin","Rebelliokai Kind Kitsune","Rebelliokai Oblivious Oni","Rebelliokai Terror Tengu","Rebelliokai Timid Tanuki","Tanuki Escape","Tengu Windstorm","Diamond, the Keeper of Peace","Broghan, the Frozen Guardian of the North","Xal, the Animated Armor","Dead Guardian","Regeneration","Spiky Armor","Stoneskin","Hatusbal, the Leader of Tusca","Forbidden Zone","Staff of the Teleporter","Tuscan Aristocrat","Tuscan Artist","Tuscan Mystic","Tuscan Prisoner","Archibald, the Archmage","Tempeste, the Weather Fairy","The Final Trial","Trial of Annoyance","Trial of Coolness","Trial of Dominance","Trial of Knowledge","Trial of Loyalty","Andras, the Human Weapon","Sid, the King of Thieves","Ancient Tech Infinite Energy Core","Kohta, the Silent Observer","Bomblebee","Bomblebee Cluster","Burning Fuse","Carpet Bomblebee","Dive Bomblebee","Time Bomblebee","Null, the Mage Slayer","Interference","Fans in High Positions","Lovely Teddy","Rosie, the School Idol","Tazune, the Angry Hot-Blood","Bomb Berserker Bartas","Luna, the Flame Fairy","Explosion","Firewall","Last Resort","Phoenix Bombardment","Phoenix Tackle","Unreasonable Anger","Tri Fecta, the Puppet Master","Omikron, the Faceless Illusionist","Create Illusion","Tri Ad, the Puppet Mistress","Idej Lord Daiyo","Idej Lord Nobunakin","Idej Lord Todugawin","Idej Blade - Gensui","Idej Blade - Hakai","Idej Blade - Manabi","Idej Blade - Naosu","Idej Projection","Idej Projector","Idej Sword - Kogarasu","Idej Sword - Muras","Idej Sword - Onima","Ida, the Adept of Destruction","Fire Bolts","Flame Avalanche","Skull Carpet Bombing","Vena, the Bounty Huntress","Charm of Balance","Thalia, the Fun Fairy","Cute Wings","Heart-Shaped Bow, the Final Proof of Cuteness","Light Ball","Magic Cobalt","Magic Emerald","Magic Sapphire","Moonlight Butterfly","Pink Sky","Shooting Star","Magic Topaz","Cute Conversion","Chuck, the Crazy Veteran","Maho, the Cute Magical Girl","Chain Lightning","Energy Drain","White Dragoneer"];
const CG_DECKS = {
  anni: {h:[0,1,2],a:[3,4,5,6],m:[7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23],p:[24,25,26,27,28],k:[1,0,2,15],f:[1,18,19]},
  ashdown: {h:[29,30,31],a:[32,33,34],m:[35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,4,54],p:[],k:[29,30,31,37],f:[]},
  ashton: {h:[55,56,0],a:[57,3,4],m:[7,11,58,59,39,60,61,62,63,20,64,65,66,67,68,69,70,71,72,73,23],p:[24,26,28],k:[67,66,65],f:[60]},
  baraka: {h:[74,75,76],a:[77,78,79],m:[80,81,82,83,38,39,84,85,86,87,41,88,89,90,43,3,91,52],p:[],k:[74,75,76,84],f:[84,75,88]},
  baylee: {h:[92,75,93],a:[5,4,77],m:[94,10,95,38,97,98,99,100,101,102,103,104,105,106,107,39,108,21,109,110,3,112,20],p:[24,25,26],k:[100,101,106],f:[99]},
  bex: {h:[113,114,115],a:[116,117],m:[118,119,39,120,121,122,123,124,125,126,127,128,129,130,131,132,133,3,134],p:[],k:[128,130,125,127],f:[]},
  blum: {h:[135,136,137],a:[4,138,34],m:[139,35,140,141,38,39,142,41,143,144,43,145,146,3,147,148,149,52],p:[],k:[143,145,140,147],f:[]},
  branden: {h:[93,150,151],a:[38,112,152],m:[153,154,155,156,157,6,158,58,159,160,39,161,162,163,164,165,166,167,3,52,168],p:[],k:[150,164,163,165],f:[165,164,163]},
  brant: {h:[74,76,169],a:[78,79,62],m:[80,170,171,172,173,174,175,176,177,82,38,178,39,41,90,43,3,179],p:[],k:[176,172,171,175],f:[175,174]},
  cas: {h:[180,136,181],a:[143,138,5],m:[80,182,183,36,184,185,82,186,38,187,39,41,188,43,189,190,3,52,191],p:[],k:[191,187,190,184],f:[189,185]},
  cati: {h:[192,193,113],a:[33],m:[80,118,39,194,195,196,197,198,199,200,201,202,203,204,205,3,206,207,52,208],p:[],k:[197,192,193],f:[197,192,201]},
  chuck: {h:[209,798,210],a:[211,112,32,117],m:[8,212,10,213,214,11,82,215,39,216,87,217,62,218,3,52],p:[24,26,28],k:[209,214,210,798],f:[]},
  dex: {h:[219,220,2],a:[211,77,5,6],m:[80,10,58,221,39,108,62,222,21,223,224,225,226,227,228,229,3],p:[230,231,28],k:[228,229,225,226],f:[]},
  dmitri: {h:[232,233,234],a:[235],m:[32,36,38,39,236,41,237,238,239,240,241,242,243,244,116,245,43,117,52,4],p:[],k:[242,238,241],f:[242,232,237]},
  dom: {h:[246,247,683],a:[249,301],m:[250,251,252,253,797,82,39,254,255,62,116,256,257,258,259,260,261,262,263,3,52],p:[],k:[252,259,258,247],f:[252,261]},
  eberhart: {h:[264,265,93],a:[112],m:[182,266,267,268,36,269,38,270,39,41,271,272,43,273,274,50,5,52,275,4,276],p:[],k:[264,93,265,269],f:[264]},
  ed: {h:[277,92,278],a:[5,138],m:[279,280,281,82,39,282,216,108,283,284,285,286,245,144,287,146,3,235,52,4],p:[],k:[277,280,285],f:[285,280]},
  eloise: {h:[219,288,2],a:[211,77,249,116,6],m:[32,9,10,221,39,222,289,290,291,292,293,294,295,296,3,52],p:[297,230,231,28],k:[],f:[]},
  felix: {h:[298,299,300],a:[301],m:[80,302,303,82,304,305,306,39,236,307,122,113,116,203,115,308,3,91,112,309],p:[],k:[308,302,309,305],f:[304,305]},
  fiona: {h:[310,169,311],a:[77,78,62],m:[312,170,171,172,174,175,176,177,82,95,178,39,313,87,314,315,316,90,317,3,179,318],p:[],k:[317,315,314],f:[]},
  freddie: {h:[114,75,180],a:[116,77,188],m:[32,319,320,321,322,9,323,324,10,325,6,39,20,326,327,68,328,3,329,52,330,331],p:[],k:[114,331,321],f:[]},
  freya: {h:[332,113,333],a:[116],m:[118,334,119,335,39,336,337,122,338,124,125,127,339,130,131,132,133,3,117,340],p:[297,341,342,343,344],k:[337,133,338],f:[125,133]},
  gani: {h:[345,299,114],a:[211,301],m:[80,141,82,346,347,348,349,39,142,87,194,62,116,152,3,91,52],p:[],k:[349,346,348,347],f:[346,347,345]},
  georgie: {h:[310,350,799],a:[77,351,32,211],m:[7,352,353,154,800,82,6,58,801,59,178,159,356,39,357,162,358,108,501,359,360,802],p:[24,27,28],k:[350,358,356,802],f:[360]},
  gideon: {h:[55,363,2],a:[78,38,6,3],m:[7,10,82,12,364,365,366,367,368,369,370,371,372,373,62,20,68,374],p:[24,26,28,375],k:[369,365,366],f:[363]},
  hana: {h:[376,332,377],a:[378],m:[379,380,381,382,118,383,384,335,385,39,386,387,116,388,389,328,390,391,392,393,3,340,394,395],p:[],k:[376,332,377],f:[]},
  hedda: {h:[151,396,248],a:[112,397,62],m:[80,8,379,82,398,399,400,401,402,39,108,20,289,21,403,404,3,5,23],p:[],k:[401,399,400],f:[400,399]},
  helical: {h:[405,406,407],a:[32],m:[408,409,410,411,412,413,414,415,416,417,418,419,39,195,420,62,116,421,422,144,3,423,52],p:[],k:[],f:[409]},
  imara: {h:[424,425,426],a:[378,249],m:[153,427,428,354,6,178,39,429,194,116,430,20,431,117,432,52,362,57],p:[],k:[425,426,424,20],f:[424,52,425]},
  inya: {h:[2,433,396],a:[6],m:[80,434,435,436,141,437,82,397,39,142,87,236,108,438,3,117,439,91,5,52,440,465],p:[],k:[2,433,434,142],f:[436,437]},
  jessica: {h:[441,265,135],a:[62,143],m:[279,268,38,39,282,216,41,442,283,284,245,144,43,146,443,444,50,52,445,275,4],p:[],k:[441,135,265],f:[282,52]},
  josie: {h:[446,30,193],a:[447,118],m:[7,448,8,33,81,38,39,40,41,108,449,450,43,451,3,452,52,168],p:[297,453,454,455,342,456,457,344,458],k:[7,33,193,30],f:[8]},
  junho: {h:[459,75,396],a:[62,397],m:[460,80,435,141,77,82,95,461,462,142,87,463,108,464,465,466,145,467,468,3,179,91,5,469],p:[],k:[459,463,75,396],f:[]},
  kenji: {h:[405,264,234],a:[32,195,235],m:[408,38,409,470,410,411,471,413,414,415,416,472,419,39,41,422,43,52],p:[],k:[422,414,472,413],f:[408]},
  keoni: {h:[473,474,234],a:[301,235],m:[32,475,267,268,36,476,477,478,38,39,479,40,41,480,144,43,273,274,481,146,50,395,52,53,482,275,4],p:[],k:[473,474,234,36],f:[36,480,473]},
  leona: {h:[483,484,485],a:[378,235,34],m:[486,211,118,38,487,39,282,142,488,489,490,491,116,492,43,493,3,51,52],p:[],k:[483,484,488],f:[483,484]},
  livvie: {h:[55,494,495],a:[7,211,496,4],m:[497,498,118,6,499,334,500,501,62,502,503,504,505,506,21,507,508,509,393,510,340,511],p:[230,231,24,26,512,28],k:[498,494,495],f:[498]},
  lucas: {h:[219,30,513],a:[211,77,33,7],m:[297,279,514,269,453,38,515,221,39,40,342,41,25,516,222,21,43,28,223,375,51,276],p:[24,25,26],k:[30,514,279,269],f:[30,279]},
  magnus: {h:[517,518,310],a:[301,235,289],m:[81,519,141,36,77,520,521,38,41,522,523,271,21,273,524,451,525,50,526,276],p:[],k:[518,517,310],f:[]},
  maisie: {h:[527,210,784],a:[195,235,32,117,38],m:[9,141,36,528,529,530,531,532,533,62,144,274,481,438,146,447,5],p:[],k:[527,531,532],f:[529]},
  marit: {h:[406,536,303],a:[195,211],m:[537,437,538,539,540,82,541,461,38,542,543,107,221,39,544,545,87,546,438,3],p:[24,26,28],k:[540,537,538],f:[]},
  mika: {h:[483,484,2],a:[378,235,211,488,6],m:[80,322,10,11,82,58,159,547,522,108,21,223,548,549,550,551,3,52],p:[24,26,27,28],k:[550,547,548,549],f:[]},
  mikoto: {h:[552,553,554],a:[5,62,118],m:[354,324,82,6,39,13,555,116,289,556,557,558,559,560,561,562,563,3,564,565,566],p:[],k:[564,556,561],f:[13]},
  nathan: {h:[248,220,114],a:[5],m:[567,10,568,82,39,569,570,87,62,116,20,571,3,148,572,573],p:[],k:[567,568,569],f:[572,570]},
  noor: {h:[377,574,114],a:[378,116,62],m:[575,576,354,177,118,82,6,577,578,579,39,313,87,3,580,340,52,581],p:[],k:[577,578,576],f:[577]},
  octavia: {h:[582,583,584],a:[],m:[322,354,585,6,178,159,39,62,143,116,430,586,587,588,589,590,591,592,593,52],p:[],k:[582,583,584],f:[582]},
  ophelia: {h:[594,755,733],a:[3,5,32,6,397,378,351],m:[153,596,354,141,10,543,608,442,194,597,20,466,145,783,146,190,526,52],p:[],k:[596,597,594,10],f:[594,597,596]},
  pilar: {h:[599,600,601],a:[188,152,116,118,488],m:[80,602,10,82,6,39,87,89,144,403,68,603,604,3,111,52],p:[605,606,436,607,608,609,489,284,466,145,610,611,147,149,469],k:[601,599,600,89],f:[599,600]},
  pippa: {h:[2,612,151],a:[6,3,62,117,112],m:[7,613,614,10,615,616,617,20,618,21,68,619,620,621,622,623,23],p:[24,25,26,28],k:[2,612,151],f:[614]},
  priya: {h:[210,624,625],a:[32,117],m:[626,627,628,629,521,38,630,39,631,40,41,62,632,43,633,634,52],p:[],k:[624,210,625,626],f:[634,631]},
  rafa: {h:[635,513,636],a:[116],m:[297,7,448,8,453,24,38,39,342,41,26,449,144,457,450,43,637,638,639,640,641,3,52,4],p:[230,231,598,642,455,643,27,644,512],k:[635,640,637,638],f:[640]},
  rana: {h:[645,376,114],a:[289,79,118,116],m:[646,647,648,649,650,651,652,653,414,39,654,20,3,395,53,655,23],p:[],k:[650,649,646],f:[651,655]},
  rox: {h:[93,656,518],a:[289],m:[182,81,141,268,657,521,38,39,41,271,43,525,5,112,52,275,276],p:[],k:[656,93,518,112],f:[271]},
  sammy: {h:[658,332,377],a:[301,378],m:[659,324,118,660,661,39,142,116,421,465,662,663,389,664,204,508,509,393,665,3,340,526],p:[],k:[658,340,663],f:[658]},
  santangel: {h:[666,667,668],a:[447],m:[669,81,118,38,39,40,41,202,203,43,204,509,670,451,72,340,206,51,208],p:[],k:[666,667,668,41],f:[]},
  saoirse: {h:[671,672,151],a:[289,118,62,112],m:[156,10,673,674,675,676,677,678,679,680,681,12,39,290,3,682],p:[],k:[671,672,151,680],f:[]},
  sebastian: {h:[683,684,685],a:[78,195],m:[80,686,118,82,301,38,39,282,142,41,284,201,687,43,205,3,52,4],p:[],k:[301,683,684,685],f:[683,684]},
  shirin: {h:[688,689,690],a:[],m:[354,141,691,38,178,39,40,236,41,442,692,693,122,194,116,430,694,203,378,43,695,51,235,52,276],p:[],k:[688,689,690,693],f:[688,689]},
  sunny: {h:[55,696,0],a:[7,116,289,4],m:[94,156,10,82,325,541,39,62,654,20,697,698,699,700,701,702,703,704,705,3,23],p:[297,24,515,25,26,27,28],k:[704,703,705],f:[699]},
  tariq: {h:[706,181,219],a:[38,117,5,211,77],m:[97,221,195,707,708,222,709,710,711,712,713,714,715,3,716,717],p:[],k:[181,219,706,707],f:[712]},
  tavita: {h:[718,719,720],a:[351,488],m:[80,141,721,607,39,86,236,442,722,274,481,146,723,724,443,117,5,235,112],p:[],k:[719,718,720,235],f:[718,719]},
  teobalt: {h:[725,113,658],a:[301],m:[118,82,726,39,142,122,62,465,662,663,204,509,727,3,340,728,729,730,731],p:[],k:[725,658,113],f:[729]},
  thandi: {h:[298,732,733],a:[],m:[141,397,39,236,429,442,194,108,62,116,351,146,724,443,117,734,5,52,735,736,737,738,739,57],p:[],k:[734,739,738,737],f:[734,739]},
  tobias: {h:[740,741,93],a:[351,34,112],m:[742,182,141,520,657,38,39,41,108,20,271,272,43,273,404,525,5,52,4,23],p:[],k:[740,741,93],f:[741,740]},
  trixie: {h:[743,2,75],a:[77,447],m:[80,744,745,746,747,10,82,6,748,39,142,20,687,68,3,91,749,52,23],p:[],k:[744,747,748],f:[744]},
  victoria: {h:[298,209,786],a:[211,62,397],m:[626,427,537,437,787,270,39,282,60,236,307,788,789,504,654,116,790,791,283,792,796,793,794,634,795,117,52],p:[],k:[793,282,283],f:[793]},
  viktor: {h:[300,645,114],a:[116,112,289,79],m:[32,319,320,322,9,323,324,10,325,6,39,20,326,327,218,68,328,3,329,52,330],p:[],k:[645,300,114],f:[]},
  vivienne: {h:[345,484,485],a:[488,34],m:[435,211,752,38,39,282,142,41,490,491,753,116,492,43,754,493,152,3,52],p:[],k:[211,491,490,493],f:[345,152]},
  willas: {h:[780,756,625],a:[38,32],m:[7,8,141,11,6,58,781,782,39,121,430,20,762,67,404,362,23],p:[453,24,26,28],k:[780,362,6,762],f:[]},
  wren: {h:[764,765,743],a:[447],m:[80,435,141,766,77,82,461,39,142,217,195,116,466,145,535,3,432,91,52,767],p:[],k:[764,767,765,743],f:[767]},
  zeynep: {h:[768,769,770],a:[143,488],m:[141,38,178,39,40,236,41,442,771,772,773,774,775,776,777,778,779,430,43,51,52,276,57],p:[],k:[775,768,769],f:[775,768,776]}
};

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// MECHANIK
//
// HERAUSFORDERN (Szene duelw_<id>, Option „Challenge <Name> to a duel.“ in jeder Hülle talkw_* aus 99-talk-route.js):
//   sichtbar ab Tag 1 nach den Placements (vars.pl_phase === "done") und an allen späteren Tagen (vorher gilt CHAL aus
//   46-isle-challenge.js), für jede Figur mit Duelldeck (CG_DECKS, = public/campaign/decks/academy_<id>.txt) und Tomi (spielt
//   nie, sagt immer ab). Verschwindet für den Tag nach einem gespielten Duell (vars.duelw_day_<id>) oder einer festen Absage
//   (vars.duelw_no_<id>); Absagen wegen Uhrzeit (Nacht, Unterricht, Abendessen, Cup) lassen sie stehen.
//   Antwort: die erste passende Regel (DW_VERDICT):
//     again   heute schon gespielt (auch Inselduell chal_<id>_done oder Placement-Gegner an Tag 1)
//     night   22:30–07:00 (außer cfg.nightOwl: Dmitri)
//     class   Unterricht Mo–Fr ab Tag 3, 09:00–12:30 (Bibel: CLASS_RULE/TIMETABLE, Morning + Midday; nicht Tag 19); gilt nicht für cfg.town
//     supper  Tag 1, Willkommensessen (ab 18:00, bis supper_done) · cup: Freshman Cup (Tag 19/20, 08:30–17:30)
//     chuck   Chuck: vor Tag 15 nie (Autorenregel); danach Montag 15:00–16:45 (Story Hour) oder ab Zuneigung 6
//     never   cfg.never (Tomi)
//     staff   cfg.staff/cfg.town und Zuneigung (Delta s.vars.aff_<id>) unter cfg.need (Standard 3)
//     cold    Zuneigung unter cfg.cold (Standard −4)
//     rel     eine Figur, die Rowan gerade folgt (follow_<x>), ist ihr zuwider (OPINION(id, x) ≤ −2)
//     rank    cfg.rank (Elitäre): Rowan hatte höchstens einen Placement-Sieg und Zuneigung unter 4 (Ladder: PLACEMENT(s).wins)
//     busy    an manchen Tagen keine Lust (fester Würfel aus Figur und Tag, cfg.busy Prozent, Standard 15; nie bei der ersten Frage)
//     yes     Zusage (cfg.yesUp, wenn Rowan auf der Tafel über der Figur steht) → optional Wette (cfg.bet, WAGER aus
//             05-helpers.js; nie mit Georgie/Branden; „plain“ heißt jetzt: um den Tischpreis) → Tischpreis (DP_ASK, siehe
//             TISCHPREIS unten und in 05-helpers.js: immer, außer eine vereinbarte Wette verspricht schon Greifbares) → Wahl
//             „You're on.“ / „Actually... I'll sit this one out.“ (ZURÜCKZIEHEN unten: Malus, für heute abgesagt) → Duell
//   Duell: Id "dw_<id>_<Tag>" (eindeutig je Tag; Ergebnis in s.duels), opponent, opponentName; 30 Minuten; Fragen/Absagen 2.
//   Danach: win/lose-Zeile (Sieg/Niederlage aus Rowans Sicht), erste Partie +1 Zuneigung (cfg.affEach: jede Partie),
//   NOTE je Ausgang; vars.duelw_day_<id>, duelw_n_<id> (Partien), duelw_w_<id> (Rowans Siege).
//
// KARTEN SCHENKEN (Szene cgift_<id>, Option „Give <Name> a card.“): ab Tag 1 abends (Stufe evening1) bzw. Tag 2, höchstens
//   eine Karte je Figur und Tag (vars.cardgift_day_<id>), NUR WENN ROWAN IHR DECK KENNT (flags.deck_known_<id>, gesetzt durch
//   DECK(id), ein Duell gegen sie oder den Kartenschritt; Wunsch des Autors) und eine passende Kopie übrig hat:
//     Kandidaten = Karten im Deck der Figur (Helden, deren Start-Fähigkeiten, Main Deck, Potion Deck; CG_DECKS), die Rowan
//     besitzt (s.owned) und von denen er MEHR Kopien hat, als sein aktuelles Deck (s.deck) braucht. Er wählt Karte und Seltenheit
//     (welche Kopie); das Deck behält die übrigen Kopien und bleibt gültig. Auswahlfenster: src/cardgift-ui.js (io.fx
//     "cardgift:<id>"); ohne es zwei Auswahlschritte im Text (Karte, Kopie).
//     NUR AB UNCOMMON (Wunsch des Autors: „Karten, die man verschenkt, müssen mindestens Uncommon sein.“): Common-Kopien sind
//     nie wählbar (CG_OKRAR). HERKUNFT: Eine Karte in der Seltenheit, die Rowan von genau dieser Figur bekommen oder gewonnen hat
//     (s.cardFrom[id] enthält "Karte|seltenheit", gesetzt vom card-Schritt mit from: id), kann er ihr nicht zurückschenken –
//     auch nicht eine zweite Kopie derselben Seltenheit aus anderer Quelle (einfache, sichere Regel). Geschenke von Figuren an
//     Rowan sind ohnehin Common (05-helpers.js, Belohnungen).
//   Zuneigung (CG_AFF): Basis nach Seltenheit × Bedeutung × Wiederholung, gerundet, 1 bis 15:
//     Basis   uncommon 1 · rare 2 · prismatic 3 · super 4 · storm 5 · spectral 6 · stained 7 · umbra 8 (common: nicht schenkbar)
//     ×1,9 Schlüsselkarte (DATA.people[id].deck.key bzw. Bibel-gist; Held oder Karte) · ×1,75 Lieblingskarte (Bibel gifts
//     „Card: …“) · ×1,6 eigener Held · ×1 sonst; dieselbe Karte an dieselbe Figur zum 2./3.+ Mal ×0,5 / ×0,25.
//     Beispiele: Uncommon-Karte +1 · Uncommon-Schlüsselkarte +2 · Rare-Schlüsselkarte +4 · Prismatic-Held +5 · Storm-Schlüsselkarte +10 · Umbra-Held +13 ·
//     Umbra-Lieblingskarte +14 · Umbra-Schlüsselkarte +15 (das Maximum; nur so erreichbar).
//   Reaktion (STORY.cardGift.lines[id], Format oben; sonst CG_GEN): Erzählzeile der Übergabe nach Stufe, dann
//     rarity["<seltenheit>|<Karte>"] ODER key[Karte] / hero[Held] (bei high/top zusätzlich die Stufenzeile) ODER die Stufenzeile;
//     after; AFF-Popup; erste Gabe einer Schlüssel-/Lieblingskarte bzw. eines Helden: lines.learn (LEARN-Schritt), erste Gabe
//     überhaupt: lines.learnAny. Gesetzt: Flag cardgift_<id>_<karte> (Kleinbuchstaben, Nicht-Buchstaben → _),
//     vars.cardgift_day_<id>, vars.cardgifts_given, vars["cgn_<id>_<karte>"] (Anzahl), s.cardGiftLog = [[Karte, Seltenheit, id,
//     Tag, AFF], …] (die letzten 60), s.npcDeckUp[id][Karte] (die Figur spielt die Kopie, siehe AUFWERTUNG IM DECK DER FIGUR),
//     NOTE bei der ersten Gabe einer Karte.
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const CG_ORDER = ["common", "uncommon", "rare", "prismatic", "super", "storm", "spectral", "stained", "umbra"];
const CG_LABEL = { common: "Common", uncommon: "Uncommon", rare: "Rare", prismatic: "Prismatic", super: "Super Rare", storm: "Storm Rare", spectral: "Spectral", stained: "Stained Rare", umbra: "Umbra" };
const CG_TIER = { common: "low", uncommon: "low", rare: "mid", prismatic: "mid", super: "high", storm: "high", spectral: "high", stained: "top", umbra: "top" };
const CG_BASE = { uncommon: 1, rare: 2, prismatic: 3, super: 4, storm: 5, spectral: 6, stained: 7, umbra: 8 };   // common: nicht schenkbar
const CG_MULT = { key: 1.9, fav: 1.75, hero: 1.6, card: 1 }, CG_REPEAT = [1, 0.5, 0.25];
const CG_NO = new Set(["rowan", "marrow", "lilia"]);
const CG_SLUG = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const CG_NAMES_DECK = (id) => { const d = CG_DECKS[id]; if (!d) return []; const out = []; for (const k of ["h", "a", "m", "p"]) for (const i of d[k]) { const n = CG_N[i]; if (out.indexOf(n) < 0) out.push(n); } return out; };
// Zusätzlich schenkbar: Karten außerhalb ihres Decks mit eigener Reaktion (CGL[id].extra; zählen als „card“, kein Deck-Upgrade)
const CG_NAMES = (id) => { const out = CG_NAMES_DECK(id); for (const n of ((CG_DATA(id) || {}).extra || [])) if (out.indexOf(n) < 0) out.push(n); return out; };
const CG_KIND = (id, n) => { const d = CG_DECKS[id]; if (!d) return "card"; const has = (k) => d[k].some(i => CG_N[i] === n);
  return has("k") ? "key" : has("f") ? "fav" : has("h") ? "hero" : "card"; };
// Rowans Sammlung und Deck wie in cards-ui.js (ensure): vor dem ersten Öffnen des Kartenfensters aus DATA.rowan abgeleitet
const CG_ROWAN = () => (typeof DATA !== "undefined" && DATA && DATA.rowan) || null;
function CG_BUILD(s) {
  const R = CG_ROWAN(), owned = {}, deck = { name: "", heroes: [], main: {}, potions: {} }; if (!R) return { owned, deck };
  const add = (n, k) => { const o = (owned[n] = owned[n] || {}); o.common = (o.common || 0) + k; };
  for (const h of R.heroes || []) add(h.name, 1); for (const c of R.main || []) add(c.name, c.n); for (const c of R.potions || []) add(c.name, c.n);
  for (const [n, k] of Object.entries(s.collection || {})) add(n, k);
  deck.name = R.name; deck.heroes = (R.heroes || []).map(h => h.name);
  for (const c of R.main || []) deck.main[c.name] = c.n; for (const c of R.potions || []) deck.potions[c.name] = c.n;
  return { owned, deck };
}
const CG_OWNED = (s) => s.owned || CG_BUILD(s).owned;
const CG_DECK = (s) => s.deck || CG_BUILD(s).deck;
const CG_USED = (d, n) => ((d.main || {})[n] || 0) + ((d.potions || {})[n] || 0) + ((d.heroes || []).indexOf(n) >= 0 ? 1 : 0);
const CG_TOTAL = (o, n) => Object.values(o[n] || {}).reduce((a, k) => a + (k > 0 ? k : 0), 0);
const CG_SPARE = (s, n) => CG_TOTAL(CG_OWNED(s), n) - CG_USED(CG_DECK(s), n);
// Herkunft: Kopien, die Rowan von dieser Figur hat (s.cardFrom[id] = ["Karte|seltenheit", …]); schenkbar nur ab Uncommon
const CG_FROM = (s, id) => ((s && s.cardFrom) || {})[id] || [];
const CG_OKRAR = (s, id, n, r) => !!CG_BASE[r] && CG_FROM(s, id).indexOf(n + "|" + r) < 0;
// Kandidaten: [{ n, spare, kind, rar: [[seltenheit, anzahl], …] }] (nur schenkbare Seltenheiten)
function CG_CANDS(s, id) {
  if (!s) return []; const o = CG_OWNED(s), out = [];
  for (const n of CG_NAMES(id)) { const sp = CG_SPARE(s, n); if (sp < 1) continue;
    const rar = CG_ORDER.filter(r => ((o[n] || {})[r] || 0) > 0 && CG_OKRAR(s, id, n, r)).map(r => [r, o[n][r]]); if (rar.length) out.push({ n, spare: sp, kind: CG_KIND(id, n), rar }); }
  return out.sort((a, b) => a.n.localeCompare(b.n));
}
const CG_PREV = (s, id, n) => ((s.vars || {})["cgn_" + id + "_" + CG_SLUG(n)] || 0);
const CG_AFF = (s, id, n, r) => Math.max(1, Math.min(15, Math.round((CG_BASE[r] || 1) * CG_MULT[CG_KIND(id, n)] * CG_REPEAT[Math.min(2, CG_PREV(s, id, n))])));
// AUFWERTUNG IM DECK DER FIGUR (Wunsch des Autors: „Wenn man einem NPC eine seltene Version einer seiner Karten gibt, sollte diese,
// falls applicable, eine Kopie mit niedrigerer Rarity in seinem Deck ersetzen (lowest rarity first)“):
//   s.npcDeckUp[id] = { "Kartenname": [Seltenheit, …] } — jede an die Figur geschenkte Kopie (ab Uncommon) einer Karte ihres
//   Duelldecks, absteigend sortiert, höchstens 8 je Karte (die höchsten bleiben). game-bridge.js schickt die Liste der Figur bei
//   jedem Duell gegen sie mit (Nachricht "duel", Feld opponentUp → start_campaign_duel); der Server (server.js,
//   academyOpponentRarities) ersetzt damit im Gegnerdeck academy_<id>.txt je Geschenk die niedrigste vorhandene Kopie dieser
//   Karte, nur wenn das Geschenk höher ist (bei Gleichstand zuerst Held bzw. Start-Fähigkeiten, dann Main Deck, dann Potions);
//   mehr Geschenke als Kopien: die höchsten zählen. Ändert sich das Deck der Figur, gelten die Einträge für die Karten, die noch drin sind.
const CG_UP_MAX = 8;
function CG_UP_ADD(s, id, n, r) {
  if (!s || !CG_BASE[r] || CG_NAMES_DECK(id).indexOf(n) < 0) return;
  const all = (s.npcDeckUp = s.npcDeckUp || {}), mine = (all[id] = all[id] || {}), a = (mine[n] = mine[n] || []);
  a.push(r); a.sort((x, y) => CG_ORDER.indexOf(y) - CG_ORDER.indexOf(x)); if (a.length > CG_UP_MAX) a.length = CG_UP_MAX;
}
const CG_DAYOK = (s) => s.day > 1 || (s.day === 1 && (s.vars || {}).pl_phase === "done" && s.minutes >= 1080);
const CG_CAN = (s, id) => !!s && !CG_NO.has(id) && !!CG_DECKS[id] && CG_DAYOK(s) && !!(s.flags || {})["met_" + id] && !(s.flags || {})["follow_" + id]
  && !!(s.flags || {})["deck_known_" + id]   // erst wenn Rowan das Deck der Figur kennt (Wunsch des Autors: Er muss wissen, dass die Karte sie interessiert)
  && (s.vars || {})["cardgift_day_" + id] !== s.day && CG_CANDS(s, id).length > 0;
// Allgemeine Zeilen (Figuren ohne eigenen Eintrag; ohne Stimme)
const CG_GEN = {
  tiers: { low: ["\"For me? Thank you. It's going straight in the deck box.\"", "\"Oh, I run this one. That's kind of you.\""],
    mid: ["\"That's a lovely copy. You're sure? Then thank you. Really.\""],
    high: ["\"You can't just give people cards like this.\" A pause. \"Apparently you can. Thank you.\""],
    top: ["\"I don't know what to say. Nobody gives a copy like this away.\""] },
  key: "\"That's the card the whole deck turns on. You noticed that?\"",
  hero: "\"One of my Heroes. You've been paying attention.\"",
};
const CG_HAND = {
  low: (n, r) => "You take a spare " + n + " out of your deck box, " + (/^[AEIOU]/.test(CG_LABEL[r]) ? "an " : "a ") + CG_LABEL[r].toLowerCase() + " copy, and hold it out.",
  mid: (n, r) => "You slide the " + CG_LABEL[r].toLowerCase() + " " + n + " out of its sleeve. The foil catches the light as you hand it over.",
  high: (n, r) => "You hand over the " + CG_LABEL[r] + " " + n + ". Even in its sleeve it throws color across both your hands.",
  top: (n, r) => "You hand over the " + CG_LABEL[r] + " " + n + ", and for a second it is the brightest thing in sight.",
};
const CG_DATA = (id) => (STORY.cardGift.lines || {})[id] || null;
const CG_PICK = (a, k) => (Array.isArray(a) ? (a.length ? a[k % a.length] : null) : a) || null;
function CG_TIERLINE(id, tier, k) {
  const L = CG_DATA(id), t = L && L.tiers ? L.tiers : {}, alt = { low: ["low", "mid"], mid: ["mid", "low", "high"], high: ["high", "top", "mid"], top: ["top", "high"] }[tier];
  for (const x of alt) if (t[x] && t[x].length) return CG_PICK(t[x], k);
  return CG_PICK(CG_GEN.tiers[tier], k);
}
// Reaktion: [Hauptzeile, Zusatzzeile oder null]
function CG_LINES(s, id) {
  const v = s.vars || {}, n = v.cg_card, r = v.cg_rar, kind = v.cg_kind, tier = CG_TIER[r] || "low", k = (s.day || 0) + (v.cg_prev || 0), L = CG_DATA(id) || {};
  const exact = L.rarity && L.rarity[r + "|" + n]; if (exact) return [exact, null];
  const isHero = CG_DECKS[id].h.some(i => CG_N[i] === n);
  if ((v.cg_prev || 0) > 0) return [CG_TIERLINE(id, tier, k), null];   // zweites Exemplar derselben Karte: nicht noch einmal die Kartenzeile
  const own = (L.key || {})[n] || (L.hero || {})[n] || null;
  const special = own || (kind === "key" ? (isHero ? CG_GEN.hero : CG_GEN.key) : kind === "hero" ? CG_GEN.hero : null);
  if (special) return [special, (tier === "high" || tier === "top") ? CG_TIERLINE(id, tier, k) : null];
  return [CG_TIERLINE(id, tier, k), null];
}
const CG_SAYS = (t) => typeof t === "string" && t.charAt(0) === "\"";
function cgiftScene(id) {
  if (!CG_DECKS[id] || CG_NO.has(id) || !(STORY.world.cast || {})[id]) return null;
  const name = "cgift_" + id; if (STORY.scenes[name]) return name;
  const UI = () => typeof window !== "undefined" && !!window.PPCardGift;
  const picked = (s) => !!(s.vars.cg_card && s.vars.cg_rar);
  const line = (i) => (s) => { const t = CG_LINES(s, id)[i]; return (typeof t === "function" ? t(s) : t) || ""; };   // Zeile darf (s) => Text sein (Jessicas Anrede)
  const dyn = (f, extra) => [Object.assign({ when: (s) => picked(s) && !!f(s) && CG_SAYS(f(s)), say: id, text: f }, extra || {}),
    Object.assign({ when: (s) => picked(s) && !!f(s) && !CG_SAYS(f(s)), text: f }, extra || {})];
  const after = (s) => { const L = CG_DATA(id); return (s.vars.cg_first === 1 && L && L.after) || ""; };   // nur beim ersten Geschenk
  const L0 = CG_DATA(id) || {};
  scene(name, { steps: [
    { run: (s) => { delete s.vars.cg_card; delete s.vars.cg_rar; } },
    { when: UI, fx: "cardgift:" + id },
    { when: (s) => !UI(s), prompt: "Which card do you give?", choice: CG_NAMES(id).map(n => ({ text: n + ".", when: (s) => CG_SPARE(s, n) > 0 && CG_CANDS(s, id).some(c => c.n === n),
        steps: [{ run: (s) => { s.vars.cg_card = n; const o = (CG_OWNED(s)[n] || {}), rs = CG_ORDER.filter(r => (o[r] || 0) > 0 && CG_OKRAR(s, id, n, r)); if (rs.length === 1) s.vars.cg_rar = rs[0]; } }] }))
      .concat([{ text: "Never mind.", steps: [] }]) },
    { when: (s) => !UI(s) && !!s.vars.cg_card && !s.vars.cg_rar, prompt: "Which copy?", choice: CG_ORDER.map(r => ({ text: "The " + CG_LABEL[r] + " copy.",
        when: (s) => ((CG_OWNED(s)[s.vars.cg_card] || {})[r] || 0) > 0 && CG_OKRAR(s, id, s.vars.cg_card, r), steps: [{ run: (s) => { s.vars.cg_rar = r; } }] }))
      .concat([{ text: "Never mind.", steps: [{ run: (s) => { delete s.vars.cg_card; } }] }]) },
    { run: (s) => { if (picked(s) && !CG_OKRAR(s, id, s.vars.cg_card, s.vars.cg_rar)) { delete s.vars.cg_card; delete s.vars.cg_rar; } } },
    { when: (s) => !picked(s), text: "You put the deck box away again." },
    { when: (s) => !picked(s), end: true },
    // Übergabe: Zuneigung berechnen (vor dem Zählen), Kopie aus der Sammlung nehmen, festhalten
    { run: (s) => {
      const n = s.vars.cg_card, r = s.vars.cg_rar, slug = CG_SLUG(n), k = "cgn_" + id + "_" + slug;
      s.vars.cg_kind = CG_KIND(id, n); s.vars.cg_prev = s.vars[k] || 0; s.vars.cg_aff = CG_AFF(s, id, n, r);
      s.vars.cg_first = (s.vars["cardgifts_" + id] || 0) === 0 ? 1 : 0;
      s.vars.cg_firstkey = (s.vars.cg_kind !== "card" && !s.flags["cardgift_" + id + "_key"]) ? 1 : 0;
      if (!s.owned || !s.deck) { const b = CG_BUILD(s); if (!s.owned) s.owned = b.owned; if (!s.deck) s.deck = b.deck; }
      const o = s.owned[n] = s.owned[n] || {}; o[r] = Math.max(0, (o[r] || 0) - 1); if (!o[r]) delete o[r];
      if (s.collection && s.collection[n]) { s.collection[n] = Math.max(0, s.collection[n] - 1); if (!s.collection[n]) delete s.collection[n]; }
      s.vars[k] = (s.vars[k] || 0) + 1; s.vars["cardgift_day_" + id] = s.day; s.vars["cardgifts_" + id] = (s.vars["cardgifts_" + id] || 0) + 1;
      s.vars.cardgifts_given = (s.vars.cardgifts_given || 0) + 1; s.flags["cardgift_" + id + "_" + slug] = true;
      if (s.vars.cg_kind !== "card") s.flags["cardgift_" + id + "_key"] = true;
      (s.cardGiftLog = s.cardGiftLog || []).push([n, r, id, s.day, s.vars.cg_aff]); if (s.cardGiftLog.length > 60) s.cardGiftLog.shift();
      if (STORY.ladder) STORY.ladder.grow(s, id, "gift");
      CG_UP_ADD(s, id, n, r);   // die Figur spielt die Kopie ab jetzt (AUFWERTUNG IM DECK DER FIGUR)
    } },
    { text: (s) => CG_HAND[CG_TIER[s.vars.cg_rar] || "low"](s.vars.cg_card, s.vars.cg_rar) },
    ...dyn(line(0)), ...dyn(line(1)), ...dyn(after),
    { run: (s, io) => { const n = s.vars.cg_aff || 1, kind = s.vars.cg_kind, why = (kind === "key" ? "A key card for the deck" : kind === "hero" ? "A Hero for the deck" : kind === "fav" ? "A favorite card" : "A card for the deck") + " (" + CG_LABEL[s.vars.cg_rar] + ")";
      s.vars["aff_" + id] = (s.vars["aff_" + id] || 0) + n; if (io && io.popup) io.popup({ type: "aff", id, n, why });
      if (s.vars.cg_prev === 0) { s.notes = s.notes || {}; const a = (s.notes[id] = s.notes[id] || []), L = CG_LABEL[s.vars.cg_rar], t = "You gave " + (/^[AEIOU]/.test(L) ? "an " : "a ") + L + " " + s.vars.cg_card + (kind === "key" ? " (a key card of the deck)." : kind === "hero" ? " (one of the Heroes)." : kind === "fav" ? " (a favorite)." : "."); if (a.indexOf(t) < 0) a.push(t); } } },
    ...(L0.learnAny ? [Object.assign({}, L0.learnAny, { when: (s) => s.vars.cg_first === 1 })] : []),
    ...(L0.learn && L0.learn.run ? [Object.assign({}, L0.learn, { when: (s) => s.vars.cg_firstkey === 1 })] : []),
    ...(L0.learn && !L0.learn.run ? Object.entries(L0.learn).map(([n, st]) => Object.assign({}, st, { when: (s) => s.vars.cg_card === n && s.vars.cg_prev === 0 })) : []),
    { run: (s) => { for (const k of ["cg_card", "cg_rar", "cg_kind", "cg_prev", "cg_aff", "cg_first", "cg_firstkey"]) delete s.vars[k]; } },
    { time: 3 }
  ] });
  return name;
}

// ── Herausfordern ──
const DW_DATA = (id) => (STORY.duelTalk.lines || {})[id] || {};
const DW_STAFF = (id) => { const c = (STORY.world.cast || {})[id]; return !!(c && /^(Captain|Prof\.|Professor|Dr\.|Ms\.|Mr\.|Mrs\.|Miss|Nurse|Coach|Chancellor|Mama|Madame)\s/.test(c.name || "")) || id === "chuck"; };
const DW_CAN = (s, id) => !!s && (!!CG_DECKS[id] || !!DW_DATA(id).never) && !CG_NO.has(id) && id !== "rowan" && (s.day > 1 || (s.vars || {}).pl_phase === "done")
  && !!(s.flags || {})["met_" + id] && !(s.flags || {})["follow_" + id] && (s.vars || {})["duelw_day_" + id] !== s.day && (s.vars || {})["duelw_no_" + id] !== s.day;
const DW_AFF = (s, id) => (s.vars || {})["aff_" + id] || 0;
const DW_WD = (s) => ((s.day - 1) % 7);   // 0 = Montag
const DW_HASH = (str) => { let h = 7; for (const c of str) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const DW_FOLLOW = (s, id) => Object.keys(s.flags || {}).filter(k => k.indexOf("follow_") === 0 && s.flags[k]).map(k => k.slice(7)).find(f => f !== id && OPINION(s, id, f) <= -2) || null;
// Absage „rank“ („Climb a little. Then ask.“): nur solange Rowan nicht höher steht als am Anfang (Startzeile; Magnus' Tausch an Tag 2 zählt
// als Aufstieg) und die Figur auf der Tafel über ihm steht
const DW_LOW = (s, id) => { const Lr = STORY.ladder; if (!Lr || !Lr.my || !Lr.rankOn) return true;
  const me = Lr.my(s), o = Lr.rank(s, id), sw = (s.vars || {}).or_swap, start = Array.isArray(sw) ? sw[1] : Lr.rankOn(s, "rowan", 1);
  return (!start || me >= start) && (!o || o < me); };
function DW_VERDICT(s, id) {
  const c = DW_DATA(id), m = s.minutes, v = s.vars || {}, f = s.flags || {}, d = s.duels || {};
  if (v["duelw_day_" + id] === s.day || (s.day === 1 && f["chal_" + id + "_done"])) return "again";
  if (s.day === 1 && ((id === "rana" && d.placement_rana) || v.placement_r2 === id || v.placement_r3 === id)) return "placed";
  if (c.never) return "never";
  if (c.dayOff && m >= c.dayOff[0] && m < c.dayOff[1]) return "day";
  if (!c.nightOwl && (m >= 1350 || m < 420)) return "night";
  // Werktage mit Tagesablauf (46c-weekday.js: ab 08:30 bis zum Absetzen nach der letzten Stunde); übrige Werktage wie bisher 09:00–12:30
  if (!c.town && ((STORY.weekday && STORY.weekday.plan(s)) ? STORY.weekday.noDuel(s) : (s.day >= 3 && DW_WD(s) < 5 && s.day !== 19 && m >= 540 && m < 750))) return "class";
  if (s.day === 1 && m >= 1080 && !f.supper_done) return "supper";
  if ((s.day === 19 || s.day === 20) && m >= 510 && m < 1050) return "cup";
  if (id === "chuck" && (s.day < 15 || !((DW_WD(s) === 0 && m >= 900 && m < 1005) || DW_AFF(s, id) >= 6))) return "chuck";
  if ((c.staff === true || c.town || DW_STAFF(id)) && DW_AFF(s, id) < (typeof c.need === "number" ? c.need : 3)) return "staff";
  if (DW_AFF(s, id) < (typeof c.cold === "number" ? c.cold : -4)) return "cold";
  if (DW_FOLLOW(s, id)) return "rel";
  if (c.rank && f.placement_done && PLACEMENT(s).wins <= 1 && DW_LOW(s, id) && DW_AFF(s, id) < 4) return "rank";
  if (v["duelw_asked_" + id] && DW_HASH(id + "|" + s.day) % 100 < (typeof c.busy === "number" ? c.busy : 15)) return "busy";
  return "yes";
}
const DW_GEN = {
  again: "\"We've played today. Ask me tomorrow.\"",
  day: "\"Not now. Later, perhaps.\"",
  placed: "\"We already played today, in the domes. Once is plenty. Tomorrow.\"",
  night: "\"At this hour? Ask me in daylight.\"",
  class: "\"Class first. Ask me when the bell's gone.\"",
  supper: "\"After supper, maybe. Not now. Everybody's going in.\"",
  cup: "\"Not during the Cup. Ask me when it's over.\"",
  chuck: "\"Not yet, not yet. Settle in first. Come and find me on a Monday afternoon some time, and bring a biscuit.\"",
  staff: "\"Not between duties, I'm afraid. Another time.\"",
  cold: "\"Not today.\"",
  rank: "\"Come back when you've climbed a little.\"",
  busy: "\"Not right now. Another day.\"",
  yes: "\"Go on, then. Deal.\"",
  win: "\"Good game. You earned that.\"",
  lose: "\"Good game. Better luck next time.\"",
};
const DW_NO_TODAY = { staff: 1, cold: 1, rel: 1, rank: 1, busy: 1, never: 1, chuck: 1 };   // feste Absagen: Option für heute weg
// Zusage: yesUp (Rowan steht auf der Tafel über der Figur; die Tafel hängt ab Tag 2), yesNight (ab 21:00), sonst yes (Varianten je Tag)
const DW_UP = (id) => (s) => { const Lr = STORY.ladder; if (s.day < 2 || !s.flags.placement_done || !Lr || !Lr.my) return false; const o = Lr.rank(s, id); return !!o && Lr.my(s) < o; };
const DW_LATE = (s) => s.minutes >= 1260 || s.minutes < 420;
function DW_YES(c, id, one, get, lines) {
  const alts = []; if (c.yesUp) alts.push([DW_UP(id), c.yesUp]); if (c.yesNight) alts.push([DW_LATE, c.yesNight]);
  const out = alts.map(([cond, t], i) => Object.assign(lines(t)[0], { when: (s) => cond(s) && !alts.slice(0, i).some(a => a[0](s)) }));
  const none = (s) => !alts.some(a => a[0](s));
  return out.concat(one("yes", get("yes")).map(st => Object.assign(st, { when: WAGER_AND(st.when, none) })));
}
function duelScene(id) {
  if ((!CG_DECKS[id] && !DW_DATA(id).never) || CG_NO.has(id) || !(STORY.world.cast || {})[id]) return null;
  const name = "duelw_" + id; if (STORY.scenes[name]) return name;
  const c = DW_DATA(id), K = "dw_" + id, V = "wager_" + K, staff = c.staff === true || DW_STAFF(id);
  const lines = (a) => [].concat(a == null ? [] : a).map(x => typeof x === "string" ? (CG_SAYS(x) ? { say: id, text: x } : { text: x }) : x);
  const one = (key, a) => { const arr = [].concat(a); return arr.map((x, i) => Object.assign(lines(x)[0], arr.length > 1 ? { when: (s) => ((s.day + DW_HASH(id)) % arr.length) === i } : {})); };
  const txt = (x) => typeof x === "string" || Array.isArray(x);   // Zahlen/true in busy, cold, rank … sind Steuerwerte, keine Zeilen
  const get = (k) => txt(c[k]) ? c[k] : (k === "busy" || k === "cold" || k === "staff" || k === "rank" || k === "never") && txt(c.no) ? c.no
    : (k === "class" && staff) ? "\"I have a class to teach. Ask me after the bell.\"" : DW_GEN[k];
  const W = c.bet && id !== "georgie" && id !== "branden" ? WAGER(id, K, { bet: c.bet }) : null;
  const codes = ["again", "placed", "never", "day", "night", "class", "supper", "cup", "chuck", "staff", "cold", "rel", "rank", "busy"];
  const fullName = ((STORY.world.cast || {})[id] || {}).name || id;
  const book = (won) => ({ run: (s, io) => { s.vars["duelw_day_" + id] = s.day; s.vars["duelw_n_" + id] = (s.vars["duelw_n_" + id] || 0) + 1; if (won) s.vars["duelw_w_" + id] = (s.vars["duelw_w_" + id] || 0) + 1;
    const n = (!s.flags["duelw_" + id + "_played"] || c.affEach) ? 1 : 0; s.flags["duelw_" + id + "_played"] = true;
    if (n) { s.vars["aff_" + id] = (s.vars["aff_" + id] || 0) + n; if (io && io.popup) io.popup({ type: "aff", id, n, why: "Took you up on a game" }); } } });
  const steps = [
    { say: "rowan", text: c.ask || (staff ? "\"Would you play a game with me, if you have the time?\"" : "\"Have you got time for a game?\"") },
    { run: (s) => { s.vars.dw_v = DW_VERDICT(s, id); s.vars["duelw_asked_" + id] = (s.vars["duelw_asked_" + id] || 0) + 1; } },
    ...codes.map(k => ({ when: (s) => s.vars.dw_v === k, jump: k })),
    { label: "yes" }, { run: (s) => { delete s.vars.dw_v; } },
    ...DW_YES(c, id, one, get, lines),
    { run: (s) => { delete s.vars[V]; } },
    ...(W ? [{ run: (s) => { for (const x of ["", "_won", "_lost", "_done"]) delete s.flags[V + x]; } }, ...W.ask, { when: (s) => s.vars[V] === -1, jump: "walk" }] : []),
    ...DP_ASK(id, K, W ? W.L : [], c.stakes || {}),
    { when: (s) => s.vars.dp_back === 1, jump: "back" },
    ...lines(c.table || null),
    { duel: K, opponent: id, opponentName: fullName, mustWin: false,
      onWin: [...one("win", get("win")), ...(W ? W.win : []), ...DP_PAY(id, true), book(true), NOTE(id, "Lost a game to you after the placements.")],
      onLose: [...one("lose", get("lose")), ...(W ? W.lose : []), ...DP_PAY(id, false), book(false), NOTE(id, "Beat you in a game after the placements.")] },
    { time: 30 },
    { end: true },
    { label: "walk" }, { run: (s) => { delete s.vars[V]; s.vars["duelw_no_" + id] = s.day; } }, { talk: true, time: 2 }, { end: true },
    // Zurückgezogen nach der Ansage (dprize_<id>, DP_BACKOUT): kein Duell, eine vereinbarte Wette entfällt
    { label: "back" }, { run: (s) => { delete s.vars.dp_back; delete s.vars[V]; delete s.flags[V]; s.vars["duelw_no_" + id] = s.day; } }, { talk: true, time: 2 }, { end: true },
  ];
  for (const k of codes) {
    steps.push({ label: k }, { run: (s) => { delete s.vars.dw_v; if (DW_NO_TODAY[k]) s.vars["duelw_no_" + id] = s.day; } });
    if (k === "rel") steps.push({ say: id, text: (s) => { const f = DW_FOLLOW(s, id); return c.rel ? c.rel : "\"Not with [[" + f + "|your friend there]] hanging about. Another time.\""; } });
    else steps.push(...one(k, get(k)));
    steps.push({ talk: true, time: 2 }, { end: true });
  }
  // Duell-Id je Tag ("dw_<id>_<Tag>"): der Getter liest den aktuellen Spielstand S (im Prüflauf ohne S: "dw_<id>_0")
  const dstep = steps.find(x => x && x.duel);
  Object.defineProperty(dstep, "duel", { configurable: true, enumerable: true, get() { const st = (typeof S !== "undefined" && S) || null; return K + "_" + ((st && st.day) || 0); } });
  scene(name, { steps });
  return name;
}
// ── TISCHPREIS (Regel und Formel: 05-helpers.js, TISCHPREIS; Wunsch des Autors: „Gewertete Duelle sollten außerdem immer um einen
//    Preis, SC, Karten, Packs... gespielt werden, damit sie sich für den Spieler auch lohnen!“) ──
// Szene dprize_<id> (eingeschoben von DP_ASK/DP_PAY aus CHAL und duelScene): dp_mode "ask" = Bedingungen nennen, "win" = Preis
// an Rowan (card-Schritt mit from: id), "lose" = Rowan zahlt seinen Einsatz (nie unter 0). Ohne Tischpreis (dp_on 0) still.
// Spielstärke aus der Bibel (cast.CAST.<id>.duel.skill, 1–10; ohne Eintrag 4). Nach Bibeländerungen neu übertragen.
const DP_SKILL = { abel:1,anni:3,ashdown:3,ashton:4,baraka:6,baylee:2,bex:4,blum:6,branden:5,brant:4,camille:2,cas:3,cati:4,chuck:6,dex:6,dmitri:4,
  dom:7,eberhart:5,ed:3,eloise:2,felix:3,fiona:6,freya:4,gani:4,georgie:8,gideon:5,hana:9,hedda:3,helical:3,imara:5,inya:5,isolde:9,jessica:3,
  josie:6,junho:4,kenji:7,keoni:4,leona:3,lilia:10,livvie:4,lucas:5,magnus:6,maisie:3,marit:3,marrow:4,mika:6,mikoto:4,nathan:3,noor:4,octavia:6,
  odalys:3,vicar:5,ophelia:6,oru:7,pilar:4,pippa:3,priya:6,rafa:3,rana:5,rex:8,rox:6,sammy:4,santangel:9,saoirse:8,sebastian:6,selene:3,
  shirin:5,silas:2,sunny:3,tariq:5,tavita:5,teobalt:4,thandi:5,tobias:4,tomi:4,trixie:3,victoria:1,viktor:3,vivienne:5,willas:4,wren:5,zeynep:6 };
const DP_KIDS = new Set(["georgie", "branden"]);                     // nie um Geld; Rowan setzt nichts
// Maßstab (Wunsch des Autors): Ein Booster kostet später 20 SC (rarities.js PACK_PRICE), Geld-Einsätze bei Duellen liegen um 10 SC.
const DP_COINS = (id) => Math.max(8, Math.min(25, Math.round((DP_SKILL[id] || 4) * 2.5)));
const DP_SMALL = (id) => Math.max(6, Math.round(DP_COINS(id) * 0.6));
const DP_STAKE = (id) => Math.max(8, Math.min(15, 6 + (DP_SKILL[id] || 4)));
const DP_MAT = (p) => !!(p && (p.coins || p.card || p.item || p.pack));
// Preiskarten: bis zu acht Karten aus Main Deck und Potion Deck, ohne Helden, Schlüssel- und Lieblingskarten (feste Auswahl je Figur)
const DP_POOLS = {};
function DP_POOL(id) {
  if (DP_POOLS[id]) return DP_POOLS[id]; const d = CG_DECKS[id]; if (!d) return (DP_POOLS[id] = []);
  const skip = new Set([].concat(d.h, d.k, d.f).map(i => CG_N[i])), all = [];
  for (const i of [].concat(d.m, d.p)) { const n = CG_N[i]; if (!skip.has(n) && all.indexOf(n) < 0) all.push(n); }
  const out = []; if (all.length <= 8) out.push(...all); else for (let j = 0; j < 8; j++) out.push(all[Math.floor(j * all.length / 8)]);
  return (DP_POOLS[id] = out);
}
const DP_VARS = ["dp_mode", "dp_id", "dp_on", "dp_top", "dp_kind", "dp_n", "dp_card", "dp_rar", "dp_stake", "dp_small", "dp_rk", "dp_up", "dp_noup"];
function DP_PREP(s, id, key, L, o) {
  const v = s.vars; for (const k of DP_VARS) delete v[k];
  const i = v["wager_" + key], w = (typeof i === "number" && i >= 0) ? L[i] : null;
  v.dp_mode = "ask"; v.dp_id = id; v.dp_rk = o.ranked ? 1 : 0;
  if (w && DP_MAT(w.prize)) { v.dp_on = 0; return; }   // die Wette verspricht schon Greifbares
  v.dp_on = 1; v.dp_top = w ? 1 : 0;
  const kid = DP_KIDS.has(id), pays = !kid && o.stake !== false && !(w && w.stake), st = DP_STAKE(id);
  v.dp_stake = (pays && (s.coins || 0) >= st) ? st : 0;
  const small = pays && !v.dp_stake, pool = DP_POOL(id); v.dp_small = small ? 1 : 0;
  const h = DW_HASH(id + "|" + s.day + "|" + key + "|" + ((v["dpw_" + id] || 0) + (v["duelw_n_" + id] || 0)));
  let kind = o.kind || (kid ? "card" : (h % 10 === 0 ? "pack" : h % 10 <= 3 ? "card" : "coins"));
  if (kind === "card" && !pool.length) kind = "coins";
  if (kind === "pack" && small) kind = "coins";
  v.dp_kind = kind;
  if (kind === "coins") v.dp_n = small ? DP_SMALL(id) : DP_COINS(id);
  if (kind === "card") { v.dp_card = pool[Math.floor(h / 10) % pool.length]; v.dp_rar = small ? "common" : "uncommon"; }
}
const DP_W = (n) => WORDS(n) + " Smug Coin" + (n === 1 ? "" : "s");
const DP_WHAT = (v) => v.dp_kind === "coins" ? DP_W(v.dp_n) : v.dp_kind === "pack" ? "a sealed Booster Pack"
  : "a spare " + (v.dp_rar === "uncommon" ? "uncommon " : "") + v.dp_card;
function DP_ANNOUNCE(s) {
  const v = s.vars, id = v.dp_id, nm = "[[" + id + "|Your opponent]]", what = DP_WHAT(v);
  // Georgie (Spielgestalter 9.12.2026): darf um Preise spielen, aber mit ausdrücklicher Begründung — die Satzung verbietet ihr Einsätze
  // (georgie_x_no_stakes: unter sechzehn kein Pfand), keinen Preis, den sie selbst vorher festlegt und den ihr niemand nehmen kann.
  // Vollfassung nur vor dem ersten Spiel, danach kurz.
  if (id === "georgie" && v.duelw_n_georgie > 0) return nm + " puts the prize out beside the board before the first card: " + what + ", yours if you win. \"Still not a stake,\" she tells the board. You put up nothing.";
  if (id === "georgie") return nm + " puts the prize out beside the board before the first card: " + what + ", yours if you win. \"It isn't a stake,\" she says, very exactly, before you can ask. \"Under sixteen I'm not allowed to bet. A prize is different. I choose it first, and nobody can win anything off me. I looked it up.\" You put up nothing.";
  // Branden (Spielgestalter 22.12.2026): spielt um Preise, obwohl er es offiziell nicht darf; er pfeift auf die Regel. Rowan setzt auch hier nichts.
  if (id === "branden" && v.duelw_n_branden > 0) return nm + " slaps the prize down beside the board before the first card: " + what + ", yours if you win. \"You didn't see this,\" he says, much too loudly. You put up nothing.";
  if (id === "branden") return nm + " slaps the prize down beside the board before the first card: " + what + ", yours if you win. \"Technically this isn't allowed,\" he says, before you can ask. \"Under sixteen you're not meant to play for anything. I've read the rule. It's a rule for people who LOSE.\" He checks over his shoulder for a grown-up all the same. You put up nothing.";
  if (DP_KIDS.has(id)) return nm + " puts the prize out beside the board before the first card: " + what + ", yours if you win. Nobody plays a kid for money, so you put up nothing.";
  const lead = v.dp_top ? "On top of that, " + nm + " puts up table stakes: " : nm + " names the stakes: ";
  if (v.dp_stake) return lead + what + " to you if you win, " + DP_W(v.dp_stake) + " from you if you lose.";
  if (v.dp_small) return (v.dp_top ? "On top of that, there is a small prize. " : "") + "Your pockets are close to empty, so you put up nothing, and " + nm + " plays you anyway, for a smaller prize: " + what + " if you win.";
  return lead + what + " to you if you win, and nothing from you if you lose.";
}
const DP_ON = (mode) => (s) => s.vars.dp_mode === mode && s.vars.dp_on === 1 && !!s.vars.dp_id;
// ── ZURÜCKZIEHEN NACH DER ANSAGE (Wunsch des Autors: „Fordert man jemanden heraus, sollte man nach dem Nennen der Stakes noch eine
//    Chance haben, abzulehnen, ggf. mit Meinungsmalus. Generell habe ich das Gefühl, dass es noch viel zu wenig Interaktionen/Choices
//    gibt, bei denen ein Malus überhaupt möglich ist.“) ──
// Nach DP_ANNOUNCE (nur mit Tischpreis, dp_on 1; eine ausdrücklich vereinbarte Wette um Greifbares hat Rowan schon angenommen)
// wählt Rowan DP_PLAY („spielen“) oder DP_QUIT („zurückziehen“). Zurückziehen: Zeile der Figur (DP_BACK_LINE[id], sonst
// DWL[id].back, sonst DP_BACK_GEN nach Typ), Zuneigung −n, NOTE beim ersten Mal; das Duell gilt für heute als abgesagt
// (vars.duelw_no_<id> = Tag, Flag chal_<id>_no: die Herausforderungs-Option verschwindet für heute), alle dp_*-Werte werden gelöscht
// und vars.dp_back = 1 gesetzt; CHAL (05-helpers.js) und duelScene springen dann ohne Duell ans Ende (Label "back", 2 Minuten).
// Malus nach Typ (DP_BACK_TYPE; ohne Eintrag: Staff und Stadt "staff", sonst "friendly"):
//   proud 3 (Stolze/Elitäre: es ist eine Kränkung) · keen 2 (Kompetitive: sie wollten das Spiel) · friendly 1 · staff 1 ·
//   kid: Georgie 0, Branden 1 (Kinder kaum) · relieved 0 (wem jeder Einsatz zuwider ist: Chuck, Prof. Ashdown, Silas, Lucas;
//   sie sind eher erleichtert).
//   Wiederholung: jedes weitere Zurückziehen bei derselben Figur +1 (höchstens +2), nicht bei Malus 0. vars.dpb_n_<id> zählt mit.
const DP_PLAY = "\"You're on.\"", DP_QUIT = "\"Actually... I'll sit this one out.\"";
const DP_BACK_BASE = { proud: 3, keen: 2, friendly: 1, staff: 1, kid: 0, relieved: 0 };
const DP_BACK_TYPE = { gideon: "proud", ashton: "proud", magnus: "proud", jessica: "proud", eberhart: "proud", santangel: "proud", isolde: "proud",
  octavia: "proud", brant: "proud", rex: "proud", sebastian: "proud",
  inya: "keen", rana: "keen", freya: "keen", fiona: "keen", sunny: "keen", tobias: "keen", hedda: "keen", marit: "keen", willas: "keen", priya: "keen",
  kenji: "keen", dom: "keen", tariq: "keen", cati: "keen", imara: "keen", ophelia: "keen", saoirse: "keen", rox: "keen",
  georgie: "kid", branden: "friendly",
  chuck: "relieved", ashdown: "relieved", silas: "relieved", lucas: "relieved" };
const DP_BACK_KIND = (id) => DP_BACK_TYPE[id] || (DW_STAFF(id) || (DWL[id] || {}).town || (DWL[id] || {}).staff === true ? "staff" : "friendly");
const DP_BACK_N = (s, id) => { const b = DP_BACK_BASE[DP_BACK_KIND(id)] || 0; return b ? Math.min(b + 2, b + ((s.vars || {})["dpb_n_" + id] || 0)) : 0; };
// Zeilen der Figur (Stimme aus der Bibel; Erstsemester einzeln, die übrigen nach Typ). Text der Figur inkl. Anführungszeichen.
const DP_BACK_LINE = {
  nathan: "\"Wait, what? You ASKED me!\" He throws both hands up. \"Fine. FINE. I'm telling everyone you chickened out. Nicely, though.\"",
  baylee: "\"Oh.\" A long pause. He puts the deck back in its box, slowly. \"All right. Another day.\"",
  ed: "\"Aw, man! I was all warmed up!\" He bounces on his heels anyway. \"Next time, no take-backs.\"",
  inya: "\"You're backing out.\" Flat. \"After the stakes. Wow.\" Four seconds of sulk, and this time no laugh at the end of it. \"Don't ask me again today.\"",
  rana: "\"Seriously?\" She sweeps her cards together. \"You asked. I said yes. Don't waste my time like that.\"",
  freya: "\"Mm.\" She picks the book back up. \"Asking for a game and then losing your nerve over the stakes. Not your best look.\"",
  fiona: "\"You flinched at the stakes.\" Each word set down like a candle. \"The wheel remembers who flinches.\"",
  tobias: "\"Right.\" Level, and colder for it. \"You asked, I said yes, you walked. Ain't forgetting that.\"",
  livvie: "\"Oh. That's all right.\" Flat. \"I'll just put the hour I set aside back where I found it.\"",
  hedda: "\"You're WITHDRAWING? After the terms were on the table?\" Fierce. \"That's noted. That is officially noted.\"",
  trixie: "\"Oh! Okay!\" A flicker of disappointment, then something very small lands on her sleeve. \"That's fine. More time for the beetle.\"",
  leona: "\"All right.\" Mild. She agrees with it. \"You didn't want to risk it. That's sensible, I suppose.\"",
  dmitri: "\"Pity.\" Very dry. \"I had woken up for it.\"",
  maisie: "\"Oh, you're having me on.\" She shoves her cards back in the tin. \"Right. Fair enough. Your loss, love.\"",
  viktor: "He looks at you for a long moment, then past you, at the way you came. \"Rough ground ahead, so you turned back. People do.\"",
  sammy: "\"Oh.\" Normal speed, normal voice, a little hurt. \"That's... fine. I had an entrance planned. It'll keep.\"",
  eberhart: "\"You withdraw.\" A short silence. \"Then the challenge was not serious. I will remember this.\"",
  mikoto: "\"Oh! No, that's, that's fine, really, I wasn't...\" A bright, helpless giggle. \"Sorry. I'd shuffled already. It's fine!\"",
  teobalt: "\"Withdrawn after the terms were stated.\" He makes a small note. \"Procedurally irregular. I will overlook it. Once.\"",
  junho: "\"I see.\" He considers it. \"A proposed adjustment: raise your concerns before the stakes are named, not after.\"",
  cas: "\"And the challenger folds before the opening hand!\" Then, in his own voice: \"Ouch, Rowan. Another time.\"",
  rafa: "\"No worries.\" Easy. \"The pot can wait. It usually tastes better for it.\"",
  marit: "\"And the challenger LEAVES the stage, ladies and gentlemen!\" Then, quietly, ordinary: \"That was a bit cold of you, you know.\"",
  eloise: "\"Oh.\" She is already looking at the light behind your shoulder. \"That's all right. The cards weren't in a hurry.\"",
  noor: "\"Withdrawing after the terms is permitted.\" Deadpan. \"Not admired. Permitted.\"",
  sunny: "\"Oh, come ON! You can't call the game and then sit on the bench!\" She shakes her head, half laughing. \"Weak, Rowan. Weak.\"",
  pippa: "\"Oh! Okay.\" She lowers the camera she had half raised. \"I had a good angle, too. Another time.\"",
  victoria: "\"You have changed your mind.\" She states it plainly. \"Then the cards were shuffled for nothing.\"",
  georgie: "\"Oh.\" Very quietly. \"That's okay.\" She tucks Ember back under her arm. \"Maybe tomorrow?\"",
  jessica: "\"Oh dear.\" Warm, beautifully finished, and with no warmth in it at all. \"One doesn't ask a lady to the table and then leave her sitting at it.\"",
  anni: "\"You issued a challenge and withdrew it after the terms.\" Crisp. \"That is against no rule. It is poor form.\"",
  ashton: "\"Cold feet, old thing?\" The drawl is lazy; the look isn't. \"How very disappointing. I'd told people.\"",
  gideon: "\"Of course.\" Very softly. \"You counted the cost and found it too high. I should have expected that.\"",
  magnus: "\"You're withdrawing. Noted.\" He taps the tablet. \"In my numbers that's a forfeit, Vance. One-nil.\"",
  freddie: "\"Aw! Okay!\" She wrings out her hair. \"More lengths for me, then. Ask me again tomorrow!\"",
  branden: "\"You're SCARED.\" Delighted, then offended. \"Technically that's a forfeit. I'm counting it. I'm counting it as a WIN.\"",
  odalys: "\"Ay, so much fuss for nothing!\" She flaps the dish towel at you. \"Go on, shoo. The pot needs me more than you do.\"",
  chuck: "\"Ha! Just as well, just as well.\" He looks honestly relieved. \"I never liked a game that was for something. Come by and play me for a biscuit.\"",
  merrick: "\"Backing out! At MY stall! Terrible for business!\" He is already waving the next customer in. \"Next time, my friend!\"",
  wilf: "\"Right you are, young'un.\" He squares the deck. \"Parsnip won't go through a gate she doesn't fancy, neither.\"",
  edda: "\"So.\" She closes the deck, without hurry. \"A bee that turns round at the door had a reason. Come when you have none.\"",
  odhran: "\"Not biting today?\" His eyes crinkle, and he reaches for the thermos. \"You're in good company. Tea?\"",
};
const DP_BACK_GEN = {
  proud: "\"I see.\" A pause just long enough to be noticed. \"Do let me know when you've found your nerve.\"",
  keen: "\"Seriously? You asked me.\" A short, unimpressed look. \"Fine. Don't ask again today.\"",
  friendly: "\"Oh. Okay.\" A shrug that doesn't quite land. \"Another time, then.\"",
  staff: "\"As you like.\" A small nod, a little cooler than before. \"Another day, perhaps.\"",
  kid: "\"Oh.\" A small pause. \"That's okay. Maybe tomorrow?\"",
  relieved: "\"Just as well.\" It sounds honestly relieved. \"I never much liked playing for anything.\"",
};
const DP_BACK_SAY = (id) => DP_BACK_LINE[id] || (DWL[id] || {}).back || DP_BACK_GEN[DP_BACK_KIND(id)] || DP_BACK_GEN.friendly;
function DP_BACKOUT(s, io, id) {
  const v = s.vars, n = DP_BACK_N(s, id);
  for (const k of DP_VARS) delete v[k];
  v.dp_back = 1; v["dpb_n_" + id] = (v["dpb_n_" + id] || 0) + 1; v["duelw_no_" + id] = s.day; s.flags["chal_" + id + "_no"] = true;
  if (n) { v["aff_" + id] = (v["aff_" + id] || 0) - n; if (io && io.popup) io.popup({ type: "aff", id, n: -n, why: "You backed out once the stakes were named" }); }
}
// ── EINSATZ ERHÖHEN (Spielgestalter 14.12.2026: „Wenn ein Gegner die Stakes nennt, soll man neben Annehmen und Ablehnen auch ‚Raise
//    the Stakes‘ wählen können. Der Gegner nimmt je nach Persönlichkeit an oder lehnt ab; lehnt er ab, geht es zurück zu
//    Annehmen/Ablehnen.“) ──
// Angeboten nur, wenn Rowan schon etwas setzt (dp_stake > 0, also nie bei Kindern oder leeren Taschen) und den doppelten Einsatz
// bezahlen kann. Angenommen (dp_up 1): der Gegner legt DP_COINS(id) Münzen zum Preis, Rowans Einsatz verdoppelt sich. Abgelehnt
// (dp_noup 1): Zeile der Figur, zurück zur Wahl ohne Erhöhen. Wer annimmt, entscheidet die Art (DP_BACK_KIND) samt Ausnahmen
// (DP_UP_WHO): stolz und kompetitiv ja, Staff und wem Einsätze zuwider sind nein, die Freundlichen je nach Tag (fester Würfel).
// ── RANKED (dp_rk 1, DP_ASK aus 50l-ladder.js mit { ranked: true }): Ablehnen heißt nur, den Nebeneinsatz abzulehnen; gespielt wird um
//    die Zeile, ohne Preis und ohne Zuneigungsverlust (dp_on 0).
const DP_UP_WHO = { baylee: false, leona: false, mikoto: false, eloise: false, trixie: false, georgie: false, branden: false, victoria: false,
  nathan: true, maisie: true, cas: true, marit: true, rafa: true, sammy: true, ed: true, dex: true, rox: true };
const DP_UP_OK = (s, id) => { if (id in DP_UP_WHO) return DP_UP_WHO[id];
  const k = DP_BACK_KIND(id); if (k === "proud" || k === "keen") return true; if (k !== "friendly") return false;
  return DW_HASH(id + "|up|" + s.day) % 2 === 0; };
const DP_UP_CAN = (s) => { const v = s.vars; return v.dp_stake > 0 && !v.dp_noup && !v.dp_up && !DP_KIDS.has(v.dp_id) && (s.coins || 0) >= 2 * v.dp_stake; };
const DP_UP = "\"Raise it. Double, both sides.\"";
const DP_UP_YES_LINE = {
  nathan: "\"DOUBLE?\" His whole face lights up. \"Oh, you're on. You are so on. I'm telling everyone about this one, win or lose.\"",
  inya: "\"Double.\" A slow grin. \"Now it's a game.\"",
  rana: "\"Good. I was going to suggest it.\" She squares the deck with one sharp tap. \"Double.\"",
  freya: "\"Mm. Double.\" She doesn't even look up from shuffling. \"I was hoping you'd say that.\"",
  tobias: "\"Double? You was always going to say that.\" He rolls his shoulders. \"Go on, then. I ain't scared of it.\"",
  maisie: "\"Ooh, double! Go on, then, love.\" She rattles her tin. \"I were going to win anyway.\"",
  hedda: "\"DOUBLE. Accepted. Witnessed.\" She points at you. \"You heard it. Everyone heard it.\"",
  sunny: "\"YES. Double!\" She slaps the table. \"Now we're actually playing.\"",
  ashton: "\"Double? How marvelously reckless of you, old thing.\" A lazy smile. \"Done.\"",
  magnus: "\"Double. Your expected loss just doubled too.\" He taps the tablet. \"Accepted.\"",
  jessica: (s) => "\"Double.\" A gracious inclination of the head. \"How generous of you, " + JV(s) + ".\"",
  gideon: "\"Double, then.\" Very softly. \"Do try to make it worth it.\"",
  eberhart: "\"Double.\" He inclines his head, once. \"Accepted.\"",
  cas: "\"And the challenger RAISES, folks!\" He grins. \"Double it is.\"",
};
const DP_UP_NO_LINE = {
  baylee: "\"Um. No. I'd rather not.\" He looks at his cards, not at you. \"The first one's fine.\"",
  leona: "\"No, thank you.\" Mild, decided. \"The stakes we named are perfectly sensible.\"",
  mikoto: "\"Oh, no, no, I couldn't, really!\" A bright, nervous giggle. \"The first one's plenty!\"",
  chuck: "\"Double? Good heavens, no.\" He shakes his head. \"I'm not even sure about the first lot.\"",
  trixie: "\"Hmm, no.\" She's already looking at the grass again. \"That's too many coins. Coins are heavy.\"",
  viktor: "He looks at the coins, then at you. \"No. What we said is enough.\"",
  merrick: "\"DOUBLE? With MY overheads? No! No, no, no!\" A finger goes up. \"But ask me again! I love being asked!\"",
  wilf: "\"Double? Nay, young'un. What we said'll do. I've a pony to feed.\"",
  edda: "\"No.\" She does not look up from the cards. \"One jar is one jar.\"",
  odhran: "\"Ah, no. Raise the stakes and folk start playing to win.\" He looks sorry for them. \"What we said is grand.\"",
  eloise: "\"Oh, no.\" She drifts a little further from the table. \"That's too much for one game.\"",
};
const DP_UP_YES_GEN = {
  proud: "\"Double?\" A small, pleased smile. \"I'd hoped you had it in you. Done.\"",
  keen: "\"Double. Good.\" A quick, hungry grin. \"Deal.\"",
  friendly: "\"Double? Oh, go on, then.\" A laugh. \"Why not.\"",
};
const DP_UP_NO_GEN = {
  friendly: "\"Double? No, I'd rather not.\" An apologetic shrug. \"What we said is fine.\"",
  staff: "\"No. The stakes as named, or none.\" Polite, final.",
  relieved: "\"Goodness, no.\" Honestly alarmed. \"The first lot was already more than I like.\"",
  proud: "\"No.\" Flat. \"You'll play for what I named.\"",
  keen: "\"No. What I named.\" A short look. \"Take it or don't.\"",
  kid: "\"No, that's too much.\"",
};
const DP_UP_YES_SAY = (id) => DP_UP_YES_LINE[id] || DP_UP_YES_GEN[DP_BACK_KIND(id)] || DP_UP_YES_GEN.friendly;
const DP_UP_NO_SAY = (id) => DP_UP_NO_LINE[id] || DP_UP_NO_GEN[DP_BACK_KIND(id)] || DP_UP_NO_GEN.friendly;
const DP_UP_NOW = (s) => { const v = s.vars, nm = "[[" + v.dp_id + "|Your opponent]]";
  const win = v.dp_kind === "coins" ? DP_W(v.dp_n + DP_COINS(v.dp_id)) : DP_WHAT(v) + " and " + DP_W(DP_COINS(v.dp_id));
  return "Doubled, then: " + win + " to you if you win, " + DP_W(2 * v.dp_stake) + " from you if you lose. " + nm + " pushes the extra coins to the side of the board."; };
// Ranked: Ablehnen = nur ohne Nebeneinsatz
const DP_RK_NO = "\"Just the line. No side stakes.\"";
const DP_RK_NO_LINE = {
  tobias: "\"Just the line? Suit yourself.\" He shrugs. \"Line's what I come for. Ain't never been about the coin.\"",
  maisie: "\"Just the line, then, love. Fair enough.\"",
};
const DP_RK_NO_GEN = {
  proud: "\"Just the line, then.\" A thin smile. \"It's the only part that matters anyway.\"",
  keen: "\"No side bet? Fine. The line's enough.\"",
  friendly: "\"Sure. Just the line.\" Easy enough.",
  staff: "\"Quite right. The line is stake enough.\"",
  kid: "\"Okay! Just the line.\"",
  relieved: "\"Oh, good. Just the line.\" Honestly relieved.",
};
const DP_RK_NO_SAY = (id) => DP_RK_NO_LINE[id] || DP_RK_NO_GEN[DP_BACK_KIND(id)] || DP_RK_NO_GEN.friendly;
function dprizeScene(id) {
  const name = "dprize_" + id; if (STORY.scenes[name]) return name;
  const mine = (mode) => (s) => DP_ON(mode)(s) && s.vars.dp_id === id;
  const win = (k, extra) => (s) => mine("win")(s) && s.vars.dp_kind === k && (!extra || extra(s));
  const nm = "[[" + id + "|Your opponent]]";
  const c = (DWL[id] || {}).stakes || {}, say = [].concat(c.say || []).map(x => typeof x === "string" ? (CG_SAYS(x) ? { say: id, text: x } : { text: x }) : x);
  const steps = [
    ...say.map(st => Object.assign({}, st, { when: mine("ask") })),
    { when: mine("ask"), text: DP_ANNOUNCE },
    // Spielen, erhöhen oder zurückziehen (siehe ZURÜCKZIEHEN und EINSATZ ERHÖHEN oben)
    { label: "dp_choose" },
    { when: mine("ask"), choice: [
      { text: DP_PLAY, steps: [{ say: "rowan", text: DP_PLAY }] },
      { text: DP_UP, when: (s) => DP_UP_CAN(s) && DP_UP_OK(s, id), steps: [{ say: "rowan", text: DP_UP }, { say: id, text: DP_UP_YES_SAY(id) },
        { run: (s) => { s.vars.dp_up = 1; } }, { text: DP_UP_NOW }] },
      { text: DP_UP, when: (s) => DP_UP_CAN(s) && !DP_UP_OK(s, id), goto: "dp_choose", steps: [{ say: "rowan", text: DP_UP }, { say: id, text: DP_UP_NO_SAY(id) },
        { run: (s) => { s.vars.dp_noup = 1; } }] },
      { text: DP_RK_NO, when: (s) => s.vars.dp_rk === 1, steps: [{ say: "rowan", text: DP_RK_NO }, { say: id, text: DP_RK_NO_SAY(id) },
        { run: (s) => { s.vars.dp_on = 0; } }] },
      { text: DP_QUIT, when: (s) => s.vars.dp_rk !== 1, steps: [{ say: "rowan", text: DP_QUIT }, { say: id, text: DP_BACK_SAY(id) }, { run: (s, io) => DP_BACKOUT(s, io, id) },
        Object.assign({}, NOTE(id, "Watched you back out of a game once the stakes were named."), { when: (s) => s.vars["dpb_n_" + id] === 1 })] } ] },
    // Sieg: Münzen (voll oder klein), Karte (Uncommon oder Common, aus dem Deck der Figur), Pack
    ...[...new Set([DP_COINS(id), DP_SMALL(id)])].map(n => ({ when: win("coins", (s) => s.vars.dp_n === n), coins: n, text: nm + " counts " + DP_W(n) + " into your hand." })),
    ...DP_POOL(id).flatMap(n => ["uncommon", "common"].map(r => ({ when: win("card", (s) => s.vars.dp_card === n && s.vars.dp_rar === r), card: n, rarity: r, from: id,
      text: nm + " slides the spare " + n + " across to you." }))),
    { when: win("pack"), item: "Booster Pack", text: nm + " hands over the Booster Pack, still sealed." },
    { when: (s) => mine("win")(s) && s.vars.dp_up === 1, coins: DP_COINS(id), text: "And the raise on top: " + DP_W(DP_COINS(id)) + "." },
    { when: mine("win"), run: (s) => { s.vars["dpw_" + id] = (s.vars["dpw_" + id] || 0) + 1; } },
    // Niederlage: Rowans Einsatz (nur wenn vereinbart; Münzen fallen nie unter 0)
    { when: (s) => mine("lose")(s) && s.vars.dp_stake === DP_STAKE(id), coins: -DP_STAKE(id), text: "You pay " + nm + " " + DP_W(DP_STAKE(id)) + "." },
    { when: (s) => mine("lose")(s) && s.vars.dp_stake === DP_STAKE(id) && s.vars.dp_up === 1, coins: -DP_STAKE(id), text: "And the raise: another " + DP_W(DP_STAKE(id)) + "." },
    // Snacks und Eis (96-food.js, STORY.food.duel): Bacon Roll/Chocolate beim Sieg, Currant Bun bei der Niederlage
    { when: (s) => (mine("win")(s) || mine("lose")(s)) && !!(STORY.food && STORY.food.duel), run: (s) => STORY.food.duel(s, id, s.vars.dp_mode) },
    { when: (s) => !!s.vars._sn_msg, text: (s) => s.vars._sn_msg },
    { run: (s) => { delete s.vars._sn_msg; } },
    { when: (s) => s.vars.dp_mode === "win" || s.vars.dp_mode === "lose", run: (s) => { for (const k of DP_VARS) delete s.vars[k]; } },
  ];
  scene(name, { steps });
  return name;
}

STORY.cardGift.candidates = CG_CANDS; STORY.cardGift.canGive = CG_CAN; STORY.cardGift.build = CG_BUILD; STORY.cardGift.giveScene = cgiftScene; STORY.cardGift.aff = CG_AFF;
STORY.cardGift.kind = CG_KIND; STORY.cardGift.LABEL = CG_LABEL; STORY.cardGift.ORDER = CG_ORDER; STORY.cardGift.decks = CG_DECKS; STORY.cardGift.names = CG_NAMES;
STORY.duelTalk.canDuel = DW_CAN; STORY.duelTalk.hasDeck = (id) => !!CG_DECKS[id] && !CG_NO.has(id); STORY.duelTalk.duelScene = duelScene; STORY.duelTalk.verdict = DW_VERDICT;
STORY.duelPrize = { prep: DP_PREP, pool: DP_POOL, coins: DP_COINS, small: DP_SMALL, stake: DP_STAKE, skill: DP_SKILL, kids: DP_KIDS, scene: dprizeScene };
STORY.cardGift.okRarity = CG_OKRAR; STORY.cardGift.from = CG_FROM; STORY.cardGift.upgrade = CG_UP_ADD;
STORY.cardGift.cardName = (i) => CG_N[i];   // Kartenname zu einer Stelle in CG_DECKS (test/academy-decks.test.js)
// Nachträgliche Duelldecks (94-town-0.js: Stadtfiguren): Kartennamen statt Stellen in CG_N; neue Namen werden angehängt
STORY.cardGift.addDeck = (id, o) => { const ix = (n) => { let i = CG_N.indexOf(n); if (i < 0) { CG_N.push(n); i = CG_N.length - 1; } return i; };
  CG_DECKS[id] = { h: o.h.map(ix), a: (o.a || []).map(ix), m: o.m.map(ix), p: (o.p || []).map(ix), k: (o.k || []).map(ix), f: (o.f || []).map(ix) }; delete DP_POOLS[id]; };
STORY.duelPrize.backType = DP_BACK_TYPE;
// Auswahlfenster (src/cardgift-ui.js): solange _tail.html es nicht einbindet, nach dem Aufbau der Seite nachladen (wie 48-finds.js)
if (typeof document !== "undefined" && typeof window !== "undefined" && document.addEventListener) {
  const boot = () => { if (window.PPCardGift || document.querySelector("script[data-pp-cardgift]")) return; const sc = document.createElement("script"); sc.src = "cardgift-ui.js"; sc.setAttribute("data-pp-cardgift", "1"); document.body.appendChild(sc); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else setTimeout(boot, 0);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// REAKTIONEN DER ERSTSEMESTER (Format oben). Nur Karten, die in ihrem Duelldeck stehen (CG_DECKS); Tomi spielt nicht und hat keine.
// Georgie (14) und Branden (10): rein freundschaftlich.
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const CGL = STORY.cardGift.lines;
CGL["nathan"] = {
  tiers: { low: ["\"A card! For me! Rowan, you absolute — yes. It's going in tonight. Everything goes in tonight.\"", "\"Oh, I play this! I play everything, but I play THIS. Thanks, pal.\""],
    mid: ["\"That's shiny. That's a shiny one. Are you sure? You're sure. I'm not giving it back, I'm just checking you're sure.\""],
    high: ["\"Rowan. ROWAN. People are going to ask where I got this, and I'm going to tell every single one of them.\""],
    top: ["\"I can't take this.\" He is already holding it against his chest. \"I've taken it. Sorry. I'm never letting go of it, ever, and if anybody asks, it's not for sale.\""] },
  key: { "Censpartan War Counselor": "\"The Censpartan! He keeps the other counselors safe. Nobody touches my counselors while he's out. Nobody! Thanks, Rowan.\"",
    "Cykyran War Counselor": "\"Cykyran! Three different counselors out and everything hits twice as hard. I've done it once. ONCE. Now I can do it twice.\"",
    "Gorinthian War Counselor": "\"The Gorinthian! Two counselors out and it stuns something for two whole turns. People hate it. I love it. Thank you!\"",
    "Harpthenean War Counselor": "\"Harpthenean! Gold or a shot, every turn, your pick. I always pick the shot. Don't tell me that's wrong. I know it's wrong.\"",
    "War Chest": "\"War Chest! I've wanted another one since forever. You don't know what this means. Actually, you do. That's why you brought it.\"" },
  hero: { "Tharx, the Never-Losing General": "\"Tharx! The Never-Losing General! He loses all the time with me. That's on me, not him. Thanks, Rowan, seriously.\"",
    "Layn, Defender of Deri": "\"Layn! She holds the line while the counselors turn up. Somebody has to. Thank you!\"",
    "Silent Water Mizune": "\"Mizune! Everybody runs him. I run him louder.\"" },
};
CGL["baylee"] = {
  tiers: { low: ["\"Thanks.\" He looks at it for a long while, then buttons it into his shirt pocket. \"That's a good one.\""],
    mid: ["\"That's...\" Several seconds. \"That's a nice copy. You didn't have to.\" He holds it by the edges, like something that might bruise."],
    high: ["\"I can't pay you back for this.\" He thinks about it. \"I'll find a way. Might take a while.\""],
    top: ["\"Nobody ever gave me anything like that.\" It takes him a long time to get the words out. \"Thank you, Rowan.\""] },
  key: { "Gigantisaur Chimera": "\"The Chimera.\" A slow nod. \"Three different ones out of my hand and she comes. Ends my turn. Worth it.\"",
    "Gigantisaur King Trex": "\"King Trex.\" He almost smiles. \"Biggest one there was. While he's up, the rest come cheap.\"",
    "Gigantisaur Stomp": "\"Stomp.\" He taps the card twice. \"Big thing next to a Hero, the Hero hits again. Simple. I like simple.\"",
    "Gigantisaur Brachion": "\"Brachion.\" He holds it up to the light. \"Longest neck there was. Ate from the tops of trees. Nobody bothered her.\"" },
  hero: { "Güldefaber, the King of Dwarfs": "\"Güldefaber.\" Slowly. \"King of the dwarfs. He's short. He doesn't mind. Thanks.\"",
    "Kit, the Shark Researcher": "\"Kit knows about sharks.\" A pause. \"I know about the big ones on land. We get along.\"",
    "Alex, Trainer of Heroes": "\"Alex trains the others. Somebody's got to. Thanks, Rowan.\"" },
  learn: LEARN("baylee_like_5"),
};
CGL["ed"] = {
  tiers: { low: ["\"Hey, thanks! Is it a good one? Doesn't matter. It's a gift. Gifts are always good ones.\""],
    mid: ["\"Whoa, look at it shine! I'm putting it up front. No, on top. No — I'll figure it out on the way.\""],
    high: ["\"Rowan, this is the nicest thing anybody's handed me since my first deck. Thank you!\""],
    top: ["\"Holy — is this real? Like, real real?\" He holds it at arm's length, then very close. \"I'm gonna be so careful with it. Careful for the first time in my life.\""] },
  key: { "Logan, the Investment Monkee": "\"Logan! The Investment Monkee! He's the bank. Every coin goes on him, and at the end of the turn, boom, payday. Thank you!\"",
    "Cheeky Monkee": "\"Cheeky Monkee! Gold comes in, Cheeky spends it on a big hit. No saving. I respect that in a monkey.\"",
    "Nimble Monkee": "\"Nimble Monkee! He just jumps out of my hand when I get gold. Doesn't even ask. My kind of guy.\"" },
  hero: { "Güldefaber, the King of Dwarfs": "\"The dwarf king! He's got gold for days. Thanks, Rowan!\"",
    "Rool, the Troll Guard": "\"Rool! Big troll, stands in the way. Somebody's got to while I go running in.\"" },
};
// Ihr eigener Hero (Bibel: inya_8; Herkunft erst beim Nachnamen-Reveal): nur ein stiller Hinweis, für jede Seltenheit gleich
const CG_INYA_CARD = "She looks at this card a beat longer than she looks at cards. Her thumb finds the end of one mint tail and stays there. Then, very fast: \"Yeah, yeah, I know. I don't play it.\" The card goes into the very back of her deck box, face down, behind the spare sleeves, and the lid shuts on it. \"...Thanks. Next time bring a bunny.\"";
CGL["inya"] = {
  tiers: { low: ["\"Hm.\" She checks the corners. \"Good condition. Fine. Thanks. I'm not going easy on you for it.\""],
    mid: ["\"What's this for?\" Suspicious, then not. \"...It's a really nice copy. Thanks. Still beating you.\""],
    high: ["\"You're bribing me.\" She is already sleeving it. \"It won't work. Thank you. It won't work.\""],
    top: ["\"Vance.\" For once she has nothing quick to say. \"Nobody gives that away. I'll — thank you. Rematch whenever you want. Forever.\""] },
  key: { "Bubbles, the Bouncy Bunny": "\"Bubbles!\" Flat, factual: \"Best Hero ever printed. She takes the hits meant for the little ones and bounces back. Fight me about it.\"",
    "Alice, the Puppeteer Girl": "\"Alice. She hits harder for every bunny that's stayed alive since my last turn. So nobody touches the bunnies. Thanks.\"",
    "Bunny Bombs": "\"Bunny Bombs! It ticks every turn, yours and mine, and when it goes it takes the board with it. Race me now. I dare you.\"",
    "Haressassin": "\"Haressassin. Bunny with swords. It strikes the turn after it shows up, every turn. Rabbits are terrifying if you look properly.\"",
    "Cheering Rabbit": "\"Cheering Rabbit!\" She almost smiles. \"It just cheers. That's its whole job. I love it a normal amount.\"",
    "Cute Bunny": "\"Cute Bunny.\" She stares at you, daring you. \"Go on. Call it cute. I dare you.\" She keeps the card, though." },
  hero: { "Maya, the Nature Fairy": "\"Maya. Every Creature I place makes something tougher. Bunnies are small. They need it.\"",
    "Card Game Player Inya": CG_INYA_CARD },
  extra: ["Card Game Player Inya"],
  rarity: Object.fromEntries(["super", "storm", "spectral", "stained", "umbra"].map(r => [r + "|Card Game Player Inya", CG_INYA_CARD])),
  learn: { "Bubbles, the Bouncy Bunny": LEARN("inya_x_bubbles_best"), "Cute Bunny": LEARN("inya_x_rabbit_things"), "Card Game Player Inya": LEARN("inya_x_hero_card") },
};
CGL["rana"] = {
  tiers: { low: ["\"Why?\" She takes it anyway. \"...Fine. It's playable. Thanks.\""],
    mid: ["\"What do you want for it?\" A pause. \"Nothing. Huh.\" She turns it over and checks the corners. \"Okay. Thanks.\""],
    high: ["\"You know what this is worth, right?\" She looks at you as if you've made a rules error. \"Whatever. I'm keeping it. Thanks.\""],
    top: ["\"Is this a joke?\" It isn't. She holds it very carefully and for a second looks about twelve. \"...Thank you. I mean it. Don't make it weird.\""] },
  key: { "Cybug LOCUST": "\"A LOCUST.\" Fast, exact, almost happy: \"Face-down. You attach anything to a Hero, it lands on mine instead. My deck's built round one. Mine's scuffed white at the corner. Now there's a clean one.\"",
    "Cybug LADYBUG": "\"LADYBUG. You activate an Ability, it's canceled, and something else gets knocked off the board. Nobody sees it coming. That's the point.\"",
    "Cybug ANTS": "\"ANTS. You hit my Hero without killing it, you take the same back. Teaches manners.\"",
    "Cybug RHINOCEROS": "\"A RHINOCEROS? You put anything in an Area, it's gone. Do you know how many decks that just kills?\" She catches herself. \"Thanks.\"",
    "Troop Annihilation": "\"Troop Annihilation.\" Something like a smile. \"Clears the table. I like a clean table.\"" },
  hero: { "Bakhm, the Desert Digger": "\"Bakhm hides the bugs in the support zones. Nobody looks there.\" A beat. \"Thanks.\"",
    "Alleria, the Queen of Spiders": "\"Alleria. Queen of spiders. Bugs adjacent. Don't start.\"",
    "Silent Water Mizune": "\"Mizune. Everybody runs him. I run him better.\"" },
  learn: { "Cybug LOCUST": LEARN("rana_x_locust") },
};
CGL["freya"] = {
  tiers: { low: ["\"Mm. A present.\" She tucks it into her book as a bookmark. \"Thank you, Rowan. I will use it on you.\""],
    mid: ["\"That is a pretty thing.\" She tilts it to the light, unhurried. \"You know how to make a woman feel looked after. Thank you.\""],
    high: ["\"Now you are showing off.\" A slow smile. \"It works. I will drink to you tonight, and you can decide whether to be there.\""],
    top: ["\"Rowan.\" For once she sits up, and the book slides off. \"This is too much, and I am keeping it. I will think of a way to thank you that is also too much.\""] },
  key: { "Iceage": "\"Iceage.\" She smiles. \"Your whole side, frozen for a turn. Two, if I have been good. I am rarely good.\"",
    "Snowstorm Mischief": "\"Snowstorm Mischief. Everything frozen for two turns, mine and yours. Very fair. Very cold. My favorite.\"",
    "Instant Cryo Stasis": "\"Cryo Stasis. One Creature, frozen for the rest of the game. Pick the one you love most. I always do.\"",
    "Mischief Militia - Bear Rider": "\"The Bear Rider!\" Real delight, which is rare in her. \"A grown woman on a bear, throwing snow. That is the whole deck, really.\"" },
  hero: { "Fiedel, the Mercenary Mage": "\"Fiedel. A mercenary. He does what he is paid for and nothing more. I like that in a man, at a card table.\"",
    "Klaus, the Cult Leader": "\"Klaus. A cult leader.\" A shrug. \"Everybody needs a hobby.\"",
    "Saya, the Plant Princess": "\"Saya. The plant princess. She keeps the others warm while the snow does its work.\"" },
};
CGL["fiona"] = {
  tiers: { low: ["\"A gift.\" She inclines her head, as if receiving a condolence. \"How thoughtful. It will die beautifully, I promise.\""],
    mid: ["\"It shines.\" A long pause. \"I do not usually care for things that shine. I shall make an exception. Thank you.\""],
    high: ["\"You realize what this is.\" Very low. \"People have been buried with less.\" The corner of her mouth goes. \"Thank you, Rowan Vance.\""],
    top: ["\"Oh—\" Her voice jumps an octave before she can stop it. She clears her throat and finds the low one again. \"That was nothing. Thank you. This is... exquisite.\""] },
  key: { "Serpentous Demon": "\"The Serpentous.\" Each word placed like a candle. \"When it dies, a Hydrogen takes its place. Nothing on the wheel stays dead. That is rather the point.\"",
    "Hydrogen Demon": "\"Hydrogen. It dies, a Herbithorn comes. It arrives, one of your Heroes freezes.\" A slow nod. \"The wheel turns.\"",
    "Herbithorn Demon": "\"Herbithorn. It takes a card from any discard pile on its way in. Even yours. Especially yours.\"" },
  hero: { "Elana, the Rocky Rebel": "\"Elana. She keeps the hand moving while the demons go round.\"",
    "Calamitusk, the Chaorc War Chief": "\"Calamitusk. A war chief who eats his own soldiers.\" Deadpan. \"Every family has one.\"",
    "Asriel, the Sapling Sacrificer": "\"Asriel. He sacrifices things the turn they arrive. I find that efficient.\"" },
  learn: { "Serpentous Demon": LEARN("fiona_x_wheel_dead") },
};
CGL["tobias"] = {
  tiers: { low: ["\"Cheers.\" He looks it over the way he looks at everything. \"Two coins, on a good day. Dead cheap. Worth more given than sold.\""],
    mid: ["\"That's a fair copy.\" He doesn't put it away at once. \"Twelve, maybe fifteen in town. You know that. Never stopped you giving it.\""],
    high: ["\"You don't hand this to a bloke like me.\" Level. \"Somebody'll say I took it.\" A beat. \"Let them. Cheers, Vance.\""],
    top: ["\"I won't sell it.\" He holds it the way you hold something you are not sure you're allowed to. \"Ever. That's a promise, and I ain't made many.\""] },
  key: { "Andras, the Human Weapon": "\"Andras.\" Something like approval. \"Hits whatever's in front of him till it stops moving. No speeches. Cheers.\"",
    "Sid, the King of Thieves": "\"Sid.\" The corner of his mouth moves. \"King of Thieves. Looks through your deck before the game and takes the best of it. Fitting, yeah?\"",
    "Alex, Trainer of Heroes": "\"Alex. Trains the others up. Every crew needs somebody who teaches. Cheers.\"" },
};
CGL["livvie"] = {
  tiers: { low: ["\"Yes. Thank you.\" No hesitation at all; it is in her deck box before you have let go of the idea. \"Worth about two. I had a gap exactly that size.\""],
    mid: ["\"That's a twelve-coin copy, Rowan.\" Flat, eyes down, and already sleeving it. \"Thank you. I'm not saying the number to be rude. I just like knowing it.\""],
    high: ["\"Thank you.\" At once. Then she looks at it a while longer than she means to. \"I know what that sells for. So do you.\" The pencil comes out. \"It goes down as kind.\""],
    top: ["\"Thank you.\" Very quiet, and for once there is no sum after it. She turns to the back of the clipboard, to a short column, and writes one line at the top. \"I won't need to look that one up.\""] },
  key: { "Crystal Well": "\"Crystal Well.\" Almost a smile. \"Cooldin puts it down on turn one. Then I hand you presents. You'll hate every one.\"",
    "Mary Crestmas": "\"Mary. She draws a card for every present I give away. Best economy on the island.\"",
    "Arthor, the King of Blackport": "\"Arthor. Every Spell he casts, you lose a card. Cheap and rude. My favorite combination.\"" },
  hero: { "Cooldin, King of Coolness": "\"Cooldin. He plays the Well from the deck before you've sat down. Thanks. Really.\"" },
};
CGL["hedda"] = {
  tiers: { low: ["\"For the forest? Accepted. Gratefully. Officially.\" She makes a note on her clipboard. \"Donors get thanked on the banner.\""],
    mid: ["\"That's a good copy. Do you know how many people walk past an Elven deck and don't even stop?\" A short, fierce nod. \"Thank you.\""],
    high: ["\"This is the most generous thing anybody's done for the forest all year, and I've been counting.\" Then, quieter: \"Thank you. Really.\""],
    top: ["\"I—\" For once the volume goes completely. \"That's beautiful. That's... I'm going to be very careful with it.\" Quietly. \"Thank you, Rowan.\""] },
  key: { "Elven Leader": "\"The Leader! One ping for herself and one more for every other Creature I've got. A forest is stronger together. That's not a slogan. It's arithmetic.\"",
    "Elven Druid": "\"The Druid! An Elf straight from the deck, every turn. The forest grows itself if you let it.\"",
    "Elven Forager": "\"Forager! Every Elf a level cheaper. Feed the forest and the forest feeds you.\"" },
  hero: { "Barker, the Monster Tamer": "\"Barker. He keeps a Creature out from the start. Somebody has to look after the animals.\"",
    "Maya, the Nature Fairy": "\"Maya. Every Creature makes something sturdier. That's how a wood works.\"",
    "Tharx, the Never-Losing General": "\"Tharx. Never loses.\" A beat. \"With me he does. We're working on it.\"" },
};
CGL["trixie"] = {
  tiers: { low: ["\"For me? Oh, thank you! It's going in the hive tonight. The deck hive. Not the real one, they'd eat it.\""],
    mid: ["\"Ooh, it's shiny! Shiny ones go off brighter, I'm almost sure of it. Thank you, Rowan!\""],
    high: ["\"Oh, Rowan, it's beautiful!\" She holds it up as if it might fly off. \"I'm going to show everyone. Not touch. Just show.\""],
    top: ["\"Oh.\" She goes very quiet, the way people do near a hive. \"That's the loveliest thing anybody's ever... thank you. I'll keep it safe. Safer than safe.\""] },
  key: { "Bomblebee": "\"A Bomblebee! When one of mine goes down, she buzzes off and hits something else really hard. They look after each other. That's what bees do!\"",
    "Carpet Bomblebee": "\"Carpet Bomblebee! It goes bzzz all across your Heroes, every one of them. It's not mean, it's just thorough.\"",
    "Dive Bomblebee": "\"Dive Bomblebee! It tucks one of your cards under your deck. Like a bee putting something away for later.\"" },
  hero: { "Kohta, the Silent Observer": "\"Kohta just watches. Like me with a beetle. He sees everything first.\"",
    "Alice, the Puppeteer Girl": "\"Alice! She hits harder the longer my little ones stay out. So I keep them out!\"",
    "Kit, the Shark Researcher": "\"Kit! She knows about sharks. I know about bees. We'd get on.\"" },
};
CGL["leona"] = {
  tiers: { low: ["\"Thank you.\" She puts it away at once. \"I'll remember who it came from. I remember those things.\""],
    mid: ["\"That's kind.\" A pause. \"Most people want something when they give a card. I'll find out what later.\""],
    high: ["\"That's a valuable copy.\" Even, mild. \"I'll put it somewhere nobody would think to look. Thank you.\""],
    top: ["\"Oh.\" The mildness goes flat and exact. \"I know exactly what this is. I'll keep it exactly as it is. Thank you, Rowan.\""] },
  key: { "Enigma, the Seller of Secrets": "\"Enigma.\" She nods once. \"Five cards off the top of your deck each turn; I take one and you sort the rest. Nothing of mine is worth stealing. That's on purpose.\"",
    "Lilly, the Charming Infiltrator": "\"Lilly draws a card every time I take one of yours. It's only fair. You'd do the same.\"",
    "Infiltration": "\"Infiltration. The Ability that does the taking.\" A small, plain smile. \"You've given me a way to take more from you. That's generous.\"" },
  hero: { "Gabby, the Boarding Broad": "\"Gabby. She boards things. Ships, mostly. Thank you.\"" },
};
CGL["dmitri"] = {
  tiers: { low: ["\"Thank you.\" Each word paid for. \"I will play it tonight. By day I would only waste it.\""],
    mid: ["\"It is a good copy.\" He holds it up as if checking it against a light that isn't there yet. \"Better under the moon. Most things are.\""],
    high: ["\"This is too generous.\" Quiet, careful. \"In my language there is a word for a gift that is too generous. I will not tell you it. It is rude.\""],
    top: ["\"I have nothing to say that is big enough.\" He means it. \"I will think of something at three in the morning. That is when I think. Thank you, Rowan.\""] },
  key: { "Lunatic Cycle - New Moon": "\"New Moon.\" Something wakes in his voice. \"The first of the chain. It throws a card away each turn to find the next phase. Patience, then everything.\"",
    "Lunatic Cycle - Crescent Moon": "\"Crescent. It needs the New Moon out first. The moon does not skip.\"",
    "Lunatic Cycle - Half Moon": "\"Half Moon. Its Hero cannot lose more than half to one hit. Half is enough. Half is a whole night.\"",
    "Lunar Eclipse": "\"An eclipse.\" A slow, real smile. \"The best hour there is. Thank you.\"" },
  hero: { "Tsu'Ki, the Lunatic Princess": "\"Tsu'Ki.\" Almost tender. \"The Lunatic Princess. She is the reason I play at night.\"",
    "Shu'Chaku, the Blood Moon Projection": "\"Shu'Chaku. The blood moon. He is not polite. Neither is the deck, by the end.\"",
    "Fern, the Ship Slave": "\"Fern. She works hardest and is thanked least. I thank her.\"" },
  learn: LEARN("dmitri_like_6"),
};
CGL["maisie"] = {
  tiers: { low: ["\"Oh, ta, love! Straight in the box. I'll have it running by tonight.\""],
    mid: ["\"Ooh, shiny. That's a proper copy, that is. You sure? Right, I'm not giving it back now, I've touched it.\""],
    high: ["\"Bloody hell, Rowan.\" She wipes her hands on her overalls before she'll take it. \"Hang on, let me get the grease off first. There. Ta.\""],
    top: ["\"I don't know what to say, and I always know what to say.\" She holds it very still, like a part that might go off. \"Thank you, love. Honestly.\""] },
  key: { "Kent, the Indebted Apprentice": "\"Kent! The apprentice. Spends money he hasn't got and sorts it out later. Me dad'd have him on the payroll in a minute.\"",
    "Debt-O-Tron Model Missing Parts": "\"Missing Parts! Only works when I'm in debt, and then it hits for ten times what I owe. Worst business model in the world. I love it.\"",
    "Debt-O-Tron Model Money Printer": "\"The Money Printer! Every time I overspend, it draws me cards. It's not how money works. It's how money should work.\"",
    "Debt-O-Tron Model Backup Duplicator": "\"The Backup Duplicator!\" She actually hugs the card. \"Everything wants a spare. Ta, Rowan!\"" },
  hero: { "Vena, the Bounty Huntress": "\"Vena! Five gold a shot, every turn. I've never had five gold in me life, love, but Kent says that's a detail.\"",
    "Kazena, the Storming Rebel": "\"Kazena! Draws me back up to seven, every turn. Me machines eat cards like a skip eats bin bags, love. She keeps the lights on.\"" },
};
CGL["viktor"] = {
  tiers: { low: ["\"Mm. Thanks.\""],
    mid: ["\"That's a good one.\" He looks at it the way he would look at a map. \"Somebody'll want to know where I got it. I'll say the north road.\""],
    high: ["\"You shouldn't carry this around.\" Flat. \"The Hollin Reach case, eleven years back: a man killed for a deck box with less in it. Nobody ever found the box.\" A pause. \"Thanks.\""],
    top: ["\"Mm.\" A long pause, longer than usual. \"Thank you.\" From him, that is a speech."] },
  key: { "Bakhm, the Desert Digger": "\"Bakhm.\" He nods slowly. \"Digs traps into the support zones. You walk over the ground and it goes off. Good ground.\"",
    "Nomu, Wanderer of Worlds": "\"Nomu. Wanders. Draws more than he should and keeps all of it. No hand limit.\" A pause. \"I'd like that.\"",
    "Silent Water Mizune": "\"Mizune. Throws a trap away for cards when the ground's wrong. You need somebody who knows when to leave.\"" },
  after: "He puts it away at the bottom of his bag, under the coiled rope, where his deck lives. \"The rope gets used more.\"",
  learnAny: LEARN("viktor_x_deck_under_rope"),
};
CGL["sammy"] = {
  tiers: { low: ["\"For me?\" Normal speed, sweet flat vowels; then he winces and tries again, lower. \"I mean: the darkness accepts your offering. ...Thank you, Rowan.\""],
    mid: ["\"This is...\" He had a sentence ready and loses it. \"This is really nice. Sorry. I had something better prepared.\""],
    high: ["\"You have given me a weapon.\" Low, slow, almost ominous. Then, normally: \"Seriously, though, this is amazing. Thank you.\""],
    top: ["\"I...\" He forgets the voice entirely. \"I had a line for this. Number nineteen. It's about a grave.\" He looks at the card, and at you. \"Can I just say thank you?\""] },
  key: { "Natas, the Master of Hell": "\"Natas.\" He tries for ominous and nearly gets there. \"The Master of Hell. He gives up his draw for a fresh Master's Plan every turn. Nothing you play will ever... sorry. That was a lot.\"",
    "The Master's Plan": "\"The Master's Plan. Once a turn, I cancel one card you play.\" Very softly: \"Which one, Rowan? Which one?\" He winces. \"Too much?\"",
    "Rusty Touch": "\"Rusty Touch. It cancels an Artifact, and you still pay for it.\" Apologetic. \"It's mean. It's really good.\"" },
  hero: { "Fiedel, the Mercenary Mage": "\"Fiedel. A mercenary mage. He just does the job. I admire that.\"",
    "Sabrina, the Psychic Witch": "\"Sabrina. Psychic witch. She looks right through you.\" He tries the look. \"Like that.\"" },
};
CGL["eberhart"] = {
  tiers: { low: ["\"Thank you.\" A short nod. \"It will be used. Not kept for looking.\""],
    mid: ["\"This is a good copy.\" He considers it. \"I accept. I will repay it. In training, if you wish.\""],
    high: ["\"Too much, this is.\" The word order slips; he corrects it. \"This is too much. I accept it anyway. Thank you.\""],
    top: ["\"I have no words in English good enough.\" He bows, properly, from the waist. \"In mine also not. Thank you.\""] },
  key: { "Toras, Master of all Weapons": "\"Toras.\" Something close to warmth. \"His Attack rises for every different weapon he wears. One target. Exact.\"",
    "Alex, Trainer of Heroes": "\"Alex. He gives Fighting to the others. A teacher. Without him, nothing.\"",
    "Boris, the Guardian of Blackport": "\"Boris. The second fighter. Sturdy. Necessary.\"",
    "Critical Strike": "\"Critical Strike. Twice the Attack, on the correct beat. Not earlier. Not later.\"" },
};
CGL["mikoto"] = {
  tiers: { low: ["\"For me? Oh! Oh, thank you, that's—\" A bright, helpless giggle. \"Sorry! Sorry. Thank you. I'll check it twice and put it in.\""],
    mid: ["\"It's so shiny!\" He giggles, then looks worried. \"Are you sure? You can say if you're not sure. I won't be upset. I'll be a little upset.\""],
    high: ["\"Oh no, it's too nice, I'll bend it.\" He holds it flat on both palms. \"I won't bend it. Thank you. Thank you so much.\""],
    top: [(s) => "\"I can't — this is—\" The giggle comes and tips over into something wobblier. \"Sorry. I'm fine. I'm really happy. Thank you, " + (s.flags.mikoto_rowrow ? "Row-Row" : "Rowan") + ".\""] },
  key: { "The Bonegrinder": "\"The Bonegrinder! When my skeletons die it deletes them for a card each. Which sounds sad. It isn't! They want to help.\"",
    "Raise the Minions!": "\"Raise the Minions! Three skeletons back from the discard pile at once! They always come back. I check every one, out loud.\"",
    "Skeleton Priest": "\"Skeleton Priest! He casts a little Destruction Spell out of the discard pile every turn. He's very devout. For a skeleton.\"",
    "Loyal Bone Dog": "\"A Bone Dog!\" Pure delight. \"He's a good boy. He's all bones and he's a good boy.\"" },
  hero: { "Rha'Bi, the Living Skeleton": "\"Rha'Bi! The living skeleton. He's alive. Mostly.\" A giggle. \"Sorry.\"",
    "Vacarn, the Dark Goblin Necromancer": "\"Vacarn. A goblin necromancer. He looks scary. He's a softie, I've decided.\"",
    "Styx, the Gate to the Spirit World": "\"Styx! The gate to the spirit world. Everybody goes through and comes back. That's the whole deck.\"" },
};
CGL["teobalt"] = {
  tiers: { low: ["\"Thank you. Noted, filed, and sleeved by this evening.\" He writes something in his notebook. \"Donor: Vance.\""],
    mid: ["\"Two things.\" He holds up two fingers. \"One: this is very kind. Two: I shall have to update the list. Thank you.\""],
    high: ["\"Three things. One: this is far too generous. Two: I accept. Three: I shall find out what one gives in return, and do it.\""],
    top: ["\"I...\" He has no list for this. \"I am rarely without a reply. Thank you, Rowan. I shall look after it properly.\""] },
  key: { "Hatusbal, the Leader of Tusca": "\"Hatusbal! While he is active you cannot shuffle cards back into your deck at all. Order, Rowan. Every card where it belongs.\"",
    "Natas, the Master of Hell": "\"Natas. He skips his draw for a fresh Master's Plan. Every threat answered. Turn fifteen, everything accounted for.\"",
    "Klaus, the Cult Leader": "\"Klaus. When he casts a Decay Spell, a smaller Creature comes down for free. An efficient man. I approve.\"",
    "Tuscan Artist": "\"A Tuscan Artist!\" Genuine delight. \"The only Tuscan in the deck with any imagination. Thank you.\"" },
};
CGL["junho"] = {
  tiers: { low: ["\"Thank you. Observation: it fits the curve. Proposed adjustment: none.\" He seems pleased by that."],
    mid: ["\"This is a very good copy.\" He checks the centering. \"Slightly high. That is not a criticism. It is very good.\""],
    high: ["\"I want to say this correctly.\" He thinks. \"Thank you. That is the whole sentence. No changes needed.\""],
    top: ["\"This is...\" Shorter, stiffer. \"Thank you. I will not put it in a test deck. It is finished.\""] },
  key: { "Garius, the Great Reformer": "\"Garius. He trades a Creature that has been out a turn for a different one. Iteration, Rowan. The whole deck is iteration.\"",
    "Inconspicuous Lawn Gnome": "\"The Gnome! The placeholder. It sets its own level, so Garius can trade it for whatever I need. Every system needs a good placeholder.\"",
    "Kit, the Shark Researcher": "\"Kit. An Ability goes on her, she finds a Creature. Clean.\"",
    "Maya, the Nature Fairy": "\"Maya. Each Creature I place makes a target sturdier. A small, correct effect.\"" },
};
CGL["cas"] = {
  tiers: { low: ["\"And Abernathy receives the card! A clean handoff, folks, a lovely bit of sportsmanship.\" Then, ordinary: \"Thank you, Rowan. I m-mean it.\""],
    mid: ["\"Oh, the crowd likes that! A shiny one, right down the middle!\" Off-mic: \"Really. Thank you.\""],
    high: ["\"Abernathy is speechless, ladies and gentlemen, and that does not happen.\" Quietly, catching on a consonant: \"You're b-being too kind.\""],
    top: ["\"I don't—\" No microphone voice at all. \"I don't have a call for this. Thank you. Really. I'll keep it on my desk.\""] },
  key: { "Whale Race Boat": "\"The Whale Race Boat! When its Hero acts, everybody else on the board takes a splash, more for every passenger. Big wake on that one!\"",
    "Frog Race Boat": "\"The Frog Race Boat! First hit each turn gets stronger for everyone else aboard. Hop, hop, and over the line!\"",
    "Snake Race Boat": "\"The Snake Race Boat! It fetches a Creature for every one aboard. A self-crewing vessel, folks!\"",
    "Crocodile Race Boat": "\"The Crocodile! Four kills in a turn and its Hero goes again. Rarely seen, much feared, and now in Abernathy's hands!\"",
    "Race Boat Captain": "\"The Captain! Every regatta needs a captain, and this one's the best in the harbor.\"",
    "Declare the Winner": "\"Declare the Winner!\" A broad grin. \"My favorite words in the language. Thank you.\"" },
  hero: { "Madaga, the Forsaken Seafarer": "\"Madaga! The forsaken seafarer. Nobody gets forsaken on my boats.\"",
    "Codumbus, the Clueless Voyager": "\"Codumbus! Hasn't the faintest idea where he's going, and gets there first anyway.\"",
    "Champion, the Stormbringer": "\"Champion, the Stormbringer! Bad weather for everybody else.\"" },
  learn: LEARN("cas_like_3"),
};
CGL["rafa"] = {
  tiers: { low: ["\"Well, look at that. Thank you, friend. It'll season nicely.\""],
    mid: ["\"Now that's a pretty one. You eaten yet today? You give me this, the least I can do is feed you.\""],
    high: ["\"Rowan, that's too much.\" He shakes his head slowly. \"Come by tonight. There'll be a plate with your name on it, and I mean that literally.\""],
    top: ["\"Oh, friend.\" He sets down whatever he was holding. \"My grandmother used to say you thank a gift like this with a feast. So that's what you're getting.\""] },
  key: { "Zamorin, the Spice Rajah": "\"Zamorin! Every Secret Spice in the deck counts double for him. A man who appreciates seasoning.\"",
    "Secret Red Spice": "\"Secret Red! It's a blank card, you know that? Does nothing at all, except let the Acid Vials and Healing Potions in. Like salt. Nobody notices it till it's missing.\"",
    "Secret Blue Spice": "\"Secret Blue. Lets the Quickness and the Poison in. You want a little of both in any good sauce.\"",
    "Secret Golden Spice": "\"Secret Golden. That's the good stuff: Immortality and the Magnetic Potion. Saffron, basically.\"" },
  hero: { "Nicolas, the Hidden Alchemist": "\"Nicolas. The alchemist. He'd have been a cook, if anybody had let him.\"",
    "Kerthwack, the Reality Breaker": "\"Kerthwack breaks reality. I just break eggs. Thank you, friend.\"" },
};
CGL["marit"] = {
  tiers: { low: ["\"A gift! Presented before witnesses!\" She bows to an imaginary back row. Then, quietly: \"Thanks, Rowan. Really.\""],
    mid: ["\"It sparkles! Ladies and gentlemen, it SPARKLES!\" Aside, ordinary: \"That's a good copy. You didn't have to.\""],
    high: ["\"I shall treasure it until the end of my days, or the end of the run, whichever comes first!\" Quietly: \"No, really. Thank you.\""],
    top: ["\"Oh—\" No projection at all, for once. She turns her back on the audience, whoever it is today, and looks at the card for a good ten seconds. \"I'm not reacting,\" she says, quite quietly. \"This is just my face.\""] },
  key: { "Cute Phoenix": "\"The Phoenix!\" She throws both arms up. \"It rises from everything that ever died! And I am ALWAYS one turn away from it!\"",
    "Cute Bird": "\"The Bird! When it dies I can call the Phoenix straight into its place. A tragic death, followed by a triumphant return. Every night!\"",
    "Cute Cat": "\"The Cat! It walks into the discard pile the moment it arrives and takes three more cards with it. A cameo, but what a cameo!\"" },
  hero: { "Visionary Genius Heinz": "\"Heinz, the visionary genius! Every company needs one, and he never learns his lines.\"",
    "Cute Annoyance Mini": "\"Mini! Cute Annoyance Mini! Typecast, but brilliant.\"",
    "Cool Rescuer Monia": "\"Monia, the rescuer! She arrives in the third act and saves everyone.\"" },
};
CGL["eloise"] = {
  tiers: { low: ["\"Oh, look at the color in the corner.\" She has forgotten you for a moment. \"Thank you. It's a sort of tired yellow. I like it.\""],
    mid: ["\"The foil goes violet where the light hits it, and then gray, and then...\" She trails off. \"Thank you, Rowan. Really.\""],
    high: ["\"It moves.\" She tilts it slowly, watching. \"Like water under a bridge at about four o'clock. Thank you. I'm going to paint this.\""],
    top: ["\"Oh.\" Very quiet. \"Whoever printed this knew exactly what they were doing. That's rare.\" She holds it at arm's length, then close. \"Thank you.\""] },
  hero: { "Cute Nerd Magenta": "\"Magenta. She's named after a color. I always thought that was very brave of her.\"",
    "Thep, the Court Scribe": "\"Thep, the court scribe. He writes everything down so I don't have to.\"",
    "Alice, the Puppeteer Girl": "\"Alice. Her strings are the prettiest line on the card.\"" },
  learnAny: LEARN("eloise_like_3"),
};
CGL["noor"] = {
  tiers: { low: ["\"Thank you. Received in good order.\" A small, exact nod. \"I shall note the date.\""],
    mid: ["\"That is a generous copy.\" She considers. \"I accept it as a gift, with no obligation on either side. I want that clear. Thank you.\""],
    high: ["\"To be precise, this is more than a gift between classmates usually is.\" A pause. \"I am keeping it anyway. Thank you, Rowan.\""],
    top: ["\"I have no ruling for this.\" She means it as a joke, and it nearly is one. \"Thank you. I shall look after it as if it were evidence.\""] },
  key: { "Doom Clock": "\"The Clock.\" Something like warmth. \"A counter every turn, and more whenever targets fall. I shall tell you the turn you lose on. I am rarely wrong.\"",
    "Doom Prophecy": "\"Doom Prophecy. It fetches the Clock with three counters already on it, and ends my turn. A fair price for certainty.\"",
    "Basketskull": "\"Basketskull. It takes counters off the Clock and hits a target for each one. Time, spent precisely.\"" },
  hero: { "Sabrina, the Psychic Witch": "\"Sabrina. She reads the hand. I only read the rules.\"",
    "Silent Water Mizune": "\"Mizune. Reliable. I value reliable.\"",
    "Baaliel, the Demon General": "\"Baaliel, the demon general.\" Dry. \"He keeps excellent time.\"" },
};
CGL["sunny"] = {
  tiers: { low: ["\"Ha! For me? Legend. That's going straight in.\""],
    mid: ["\"Oh, that's a beauty! Look at it slide around in the light. Cheers, Rowan!\""],
    high: ["\"No way!\" She laughs. \"Okay, way. Thank you! Next swim's on me. Not that swims cost anything. You know what I mean.\""],
    top: ["\"Rowan.\" The laugh stops. \"That's huge. Thank you. Seriously.\" Then it comes back. \"You're getting a hug, no dramas, brace yourself.\""] },
  key: { "Slippery Spikeblock": "\"The Spikeblock! One health, slides around, and every time it moves it whacks your Hero in the same spot. Chaos! I love it!\"",
    "Slippery Snowman": "\"Snowman! It slides and freezes whatever of yours is in that lane. Cold and rude. Perfect.\"",
    "Slippery Whoolmoth": "\"The Whoolmoth! Huge, and free once all my Heroes have a buddy. Every slide hits you. Big fluffy wrecking ball!\"",
    "Slippery Pengu": "\"A Pengu!\" She bounces on her heels. \"Best little guy in the deck. Look at his feet!\"" },
  hero: { "Cooldin, King of Coolness": "\"Cooldin! King of Coolness. Obviously.\"",
    "Hel, the Bound Specter": "\"Hel. Spooky. Good at pushing things around.\"",
    "Ingo, Investor of Evil": "\"Ingo! Gold for every Creature that lands. Free money!\"" },
};
CGL["pippa"] = {
  tiers: { low: ["\"Oh, for me? Thank you! You've got such a good giving face, did you know? Very honest light.\""],
    mid: ["\"Look at the foil! It goes all blue at the edge.\" She holds it up to the light. \"Thank you, Rowan. I love it.\""],
    high: ["\"Rowan! That's far too nice!\" She clutches it, then laughs. \"I'm keeping it. Obviously. I'm not mad.\""],
    top: ["\"Oh.\" She lifts the camera, looks at you through it, and lowers it again without taking the picture. \"I'll remember that one myself,\" she says. \"I hardly ever do that.\""] },
  key: { "Alice, the Puppeteer Girl": "\"Alice! She hits harder for every slime that's been sitting around since last turn. So I just let them sit. Lazy and deadly, like me.\"",
    "Stellan, the Calm Cat": "\"Stellan! When you hit him, little slimes jump out of my hand. He's so calm about it. Look at his face!\"",
    "Barker, the Monster Tamer": "\"Barker! He starts the game with a Creature already out. A head start. Very polite.\"",
    "Cute Camera": "\"A Cute Camera!\" Real delight. \"That was the first card I ever pulled. Ever! The whole deck grew out of it.\"" },
  learn: { "Cute Camera": LEARN("pippa_x_cute_camera") },
};
CGL["victoria"] = {
  tiers: { low: ["\"Thank you.\" She studies the picture first, at length. \"It has a pleasing composition. I shall play it early.\""],
    mid: ["\"How kind.\" She tilts it, watching the foil. \"The light becomes it. I shall put it near the front of my deck, where the lovely ones go.\""],
    high: ["\"This is a very beautiful thing to give someone.\" She says it simply, as a fact. \"I am grateful. I shall tell my sister you were generous.\""],
    top: ["\"Oh.\" A long silence, which is only her thinking. \"I have never held anything lovelier. I shall look at it for some days first. Then I shall play it. Thank you.\""] },
  key: { "Moonlight Butterfly": "\"The Moonlight Butterfly.\" She holds it a little away from the lamp, so the silver can come up. \"I have several. I had not seen this one. The left wing is a shade cooler.\"",
    "Golden Apple": "\"The Golden Apple. It is a very good gold.\" A calm blink. \"It also borrows a Hero from the other person. I always give the Hero back.\"",
    "Magic Ruby": "\"A Ruby.\" She turns it until the red catches. \"It makes a Hero stop and stand still for a turn. I would stop too, if someone showed me that red.\"" },
  hero: { "Beato, the Butterfly Witch": "\"Beato. The butterflies have made a ring around her, and she stands quite still so as not to spoil it. I do the same with pigeons.\"",
    "Cute Princess Mary": "\"Princess Mary. The wings take up nearly the whole picture, and she has simply left them the room. I admire that.\"",
    "Thalia, the Fun Fairy": "\"Thalia. She has let off fireworks in a library. The books are quite unharmed. I check each time.\"" },
  learnAny: LEARN("victoria_like_3"),
};
CGL["georgie"] = {
  tiers: { low: ["\"For me? Oh. Thank you.\" She holds it in both hands. \"You didn't have to... I'll look after it.\""],
    mid: ["\"It's a really nice copy...\" She says it very quietly, like a secret. \"Thank you, Rowan. Ember says thank you too.\""],
    high: ["\"That's... that's a really good copy.\" She looks at you, then at the card, then at you. \"Are you sure? You can change your mind. I won't mind. ...Thank you.\""],
    top: ["\"Oh.\" Her eyes go very big. \"I've never... nobody ever...\" She doesn't finish. She just holds it against her jacket with both hands and nods, a lot."] },
  key: { "Rubin, the Dragoneer Champion": "\"Rubin.\" The hesitation goes; this is table language. \"Once a turn, when I summon by sacrifice, Rubin casts a Destruction Spell from hand for free. Out of turn. It closes the game.\" Then, quiet again: \"...Thank you.\"",
    "Icy Dragonegg": "\"An Icy egg.\" Clipped, exact. \"One health. If it breaks on my turn, it freezes any target for a turn.\" Then, softer: \"They're my favorite thing to hatch. Thank you.\"",
    "Flaming Dragonegg": "\"Flaming Dragonegg. If it breaks on my own turn, the target burns. For good.\" A tiny smile. \"Thank you, Rowan.\"",
    "White Dragoneer": "\"White Dragoneer. It takes the egg the turn it comes down, so the egg breaks on my turn straight away, and it brings me a different one.\" A pause. \"My dad says it's why my dragons come so early.\"",
    "Shimmering Dragonegg": "\"A Shimmering egg.\" She goes pink. \"They pay gold when they hatch. They're the prettiest ones. Thank you.\"" },
  hero: { "Maho, the Cute Magical Girl": "\"Maho. There's nobody else in the picture, and she waves anyway.\" Very quietly: \"I like her.\"",
    "Elana, the Rocky Rebel": "\"Elana. The whole hand goes back into the deck, and I draw it again, plus one.\" Then, softer: \"She's very loud in the picture. The card isn't.\"" },
  after: "She does not put it in with the others. She puts it in a second, smaller box, where a few cards already lie. \"Those are for when it matters,\" she tells Ember, not you.",
  learnAny: LEARN("georgie_8"),
  learn: { "White Dragoneer": LEARN("georgie_x_dad_says"), "Icy Dragonegg": LEARN("georgie_like_7") },
};
CGL["jessica"] = {
  tiers: { low: [(s) => "\"How lovely.\" It is impossible to tell which of its meanings she intends. Then she smiles, and it is the nice one. \"Thank you, " + JV(s) + ".\""],
    mid: ["\"That is a thoughtful choice.\" She considers the card, not its shine. \"You noticed what I play. People usually notice what I wear. Thank you.\""],
    high: ["\"Now that is a gesture.\" She lets the silence sit until it is warm. \"I shall have to think of something equally considered. Give me a week.\""],
    top: ["\"Oh, my.\" For once the finish slips, and she sounds her age. \"That is extraordinary. Thank you. I mean it in the plain way.\""] },
  key: { "Teocuilatl, the Embodiment of Gods": "\"Teocuilatl.\" She says it beautifully. \"She turns every sacrifice into gold, and once a game, one of my own Heroes. Elegant, and a little cruel. Thank you.\"",
    "Willy, the Valiant Leprechaun": "\"Willy! At the end of my first turn he takes five cards or a pile of gold. I always take the gold. One should.\"",
    "Boris, the Guardian of Blackport": "\"Boris carries my weapons, and nothing he holds can be taken. Everybody should have someone like that.\"",
    "Golden Apple": "\"A Golden Apple. I borrow one of your Heroes for a turn.\" A pleasant smile. \"Only borrow. I always give things back.\"",
    "Treasure Chest": "\"A Treasure Chest. How very fitting.\" She seems genuinely amused. \"Thank you.\"" },
};
CGL["anni"] = {
  tiers: { low: ["\"Thank you. That is correct of you.\" She hesitates. \"I mean: kind. It is kind. I will record it.\""],
    mid: ["\"This is a generous copy.\" Faster: \"Gifts between students are permitted under the house rules, I have checked, so I may accept it. Thank you.\""],
    high: ["\"That is too much. The rules do not say so, but it is.\" She holds it very straight. \"Thank you, Mr. Vance. Truly.\""],
    top: ["\"I...\" She becomes very precise, very fast. \"I accept, I am grateful, I shall keep it in its sleeve and its box and never play it in a damp room. Thank you.\""] },
  key: { "Orthos, the Loyal Guard Dog": "\"Orthos.\" The formality slips a little. \"When he summons a Loyal Creature, a second one comes from hand for free. They never go anywhere alone. Good dog.\"",
    "Ingo, Investor of Evil": "\"Ingo. Gold for every Creature that lands. It is an orderly kind of income.\"",
    "Alice, the Puppeteer Girl": "\"Alice. She hits for every dog that has held its place since my last turn. Holding formation is rewarded. As it should be.\"",
    "Loyal Labradoodle": "\"The Labradoodle. All damage to my Creatures is reduced, more for every Loyal on the board. They protect one another. Correctly.\"",
    "Loyal Shepherd": "\"A Loyal Shepherd.\" For a moment she is simply pleased. \"They are the best of all dogs. That is not an opinion.\"",
    "Loyal Terrier": "\"A Loyal Terrier. Small, stubborn, never lets go.\" A pause. \"I am told I am like that. I take it as a compliment.\"" },
  learn: LEARN("anni_like_5"),
};
CGL["ashton"] = {
  tiers: { low: ["\"For me? How frightfully decent, old thing. It'll sit in the deck and look important.\""],
    mid: ["\"A shiny one. You do know how to flatter a fellow.\" Then, plainly: \"Thanks. That's actually rather good.\""],
    high: ["\"Good lord.\" The drawl wobbles. \"That's a serious card to hand a man in public. I'll have to be nice to you now. Ghastly.\""],
    top: ["\"I...\" For half a second he has no line at all, which is when he is most likeable. \"Thank you. Genuinely. Don't tell anyone I said genuinely.\""] },
  key: { "Pyroblast": "\"Pyroblast.\" Plainly, forgetting to perform: \"Hit as many targets as I like and drop one Pollution on my own side for each. Everyone suffers. I just suffer on schedule.\"",
    "Pollution Spewer": "\"The Spewer. Every time a Pollution Token leaves my side, it shoots something. Disgusting. Marvelous.\"",
    "Pollution Piranha": "\"A Piranha. Free if I remove a token, and it nips a target each turn. Small, vicious, and well dressed.\"",
    "Golden Wings": "\"Golden Wings!\" A real grin. \"Now that's a card with tailoring. Thank you, old thing.\"" },
  hero: { "Cooldin, King of Coolness": "\"Cooldin. King of Coolness. One does try to live up to him.\"",
    "Victorica, the Eternal Empress": "\"Victorica takes the oldest Pollution off every turn. Somebody has to tidy up after me.\"",
    "Ingo, Investor of Evil": "\"Ingo. Gold for every Creature. Never trust a man who makes money that easily. I trust him completely.\"" },
};
CGL["gideon"] = {
  tiers: { low: ["\"How kind.\" He files the card and, you suspect, the moment. \"I'll remember it.\""],
    mid: ["\"A gift.\" Softly. \"People usually want something when they do this. I'll wait to find out what.\" A pause. \"Thank you.\""],
    high: ["\"Few people give me anything,\" he says, very quietly. \"Fewer give me something good. Thank you.\""],
    top: ["\"I don't know what to do with this,\" he says, very low, and seems to mean the gesture rather than the card. \"Thank you, Mr. Vance.\""] },
  key: { "Guardian Beast Ma": "\"Guardian Beast Ma. It sends the top cards of both decks to the discard piles each turn. Fuel, for the others. Thank you.\"",
    "Guardian Beast Hou": "\"Hou deletes cards from either discard pile to hit that many targets.\" A thin smile. \"You'll have noticed I never attack first.\"",
    "Guardian Beast Hu": "\"Hu. Five cards deleted, one extra action. Patient things are rewarded, eventually.\"",
    "Mao, the Vengeful Guardian": "\"Mao.\" He holds the card a moment longer than necessary. \"The Vengeful Guardian. You chose well. That isn't a compliment I give often.\"" },
  hero: { "Cooldin, King of Coolness": "\"Cooldin. Everyone plays him. I simply play him correctly.\"",
    "Alice, the Puppeteer Girl": "\"Alice. She punishes impatience. Like me.\"" },
};
CGL["magnus"] = {
  tiers: { low: ["\"Noted.\" He checks the tablet. \"It's in this week's list. You've moved my curve by point two. Thanks.\""],
    mid: ["\"This copy's worth about forty percent over list.\" He doesn't look up. \"Why are you giving it to me?\" A pause. \"...Fine. Thank you.\""],
    high: ["\"You know I'll use this against you.\" Clipped. \"Next ranked game. On the record.\" A tight pause. \"Thank you.\""],
    top: ["\"I don't keep cards for love. Love has a terrible win rate.\" He holds it anyway, carefully. \"I'll make an exception. Don't tell anyone.\""] },
  key: { "Ghuanjun, the Undead Martial Artist": "\"Ghuanjun. Three different Attacks a turn if nobody else acts, and his targets can't drop below one. Fifty-nine point four percent across the ladders. Thank you.\"",
    "Bill, the Angry Auctioneer": "\"Bill. Starts the game with two equipment cards already fetched. Pure tempo. You've done your homework.\"",
    "Elana, the Rocky Rebel": "\"Elana. One more card a turn. The numbers like her. I like the numbers.\"" },
};
CGL["freddie"] = {
  tiers: { low: ["\"For ME? Thank you! I'm putting it in right now. Well, tonight. I'm wet.\""],
    mid: ["\"Look, it's SHINY! Like a fish! Some fish are shiny so the others can't tell which one to eat. True fact.\""],
    high: ["\"Rowan! That's the nicest thing! That's nicer than when my brothers let me have the top bunk, and they only did that once!\""],
    top: ["\"I'm going to cry, and nobody will know, because I'm going straight in the sea.\" She holds it up high, out of splash range. \"THANK you!\""] },
  key: { "Silent Water Mizune": "\"Mizune! He does everything. I just hold the cards and he wins. Honestly, he should be enrolled, not me.\"",
    "Water Golem": "\"A Water Golem! It's a big angry puddle. I love big angry puddles.\"",
    "Aquatic Arrows": "\"Aquatic Arrows! Mizune can cast them, but then they're *gone*. So mostly I hold them. They look so gorgeous in my hand!\"" },
  hero: { "Kit, the Shark Researcher": "\"Kit! She researches SHARKS. That's a job! I'm going to have that job.\"",
    "Madaga, the Forsaken Seafarer": "\"Madaga! He sailed off and never came back. Brave or lost. Probably both.\"" },
  learn: { "Silent Water Mizune": LEARN("freddie_x_mizune"), "Aquatic Arrows": LEARN("freddie_x_aquatics_for_looks") },
};
CGL["branden"] = {
  tiers: { low: ["\"A card! For *me*? Technically that's a tribute. Champions get tributes. Thank you!\""],
    mid: ["\"It's SHINY! Shiny burns hotter. That's a rule. I just made it up, but it's still a rule.\""],
    high: ["\"WHOA. Rowan. That's a *serious* card. I'm going to be *unstoppable*. More unstoppable. Thank you!\""],
    top: ["\"No *way*.\" For about a second he forgets to be loud. Then: \"THANK you! I'm keeping it in a special sleeve. A champion sleeve.\""] },
  key: { "Luna Pele, the Flame Dancer": "\"Luna Pele! Every time I burn something, I draw a card. So I burn *everything*.\"",
    "Heat Wave": "\"HEAT WAVE! Hits everything! Every single thing! It's the best card ever made, technically.\"",
    "Heart of the Mountain": "\"HEART OF THE MOUNTAIN! Four things burning, four cards! It's a volcano that gives you *presents*.\"",
    "Luna Kiai": "\"Luna Kiai! She's on the front of the BOX! She sets my own Heroes on fire and they just get *bigger*. My mom says that's not how fire works. It is in *my* deck.\"" },
  hero: { "Alex, Trainer of Heroes": "\"Alex! You give him one thing and he gives everybody else another one. That's sharing. I'm *very* good at sharing. Technically.\"",
    "Barker, the Monster Tamer": "\"Barker! He gets a monster out before anybody's even ready. That's my favorite thing to do *as well*.\"" },
  learn: LEARN("branden_like_1"),
};

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// HERAUSFORDERN: Zeilen je Figur (STORY.duelTalk.lines[id]); Strings = Zeilen der Figur (beginnt der Text nicht mit einem
// Anführungszeichen: Erzähltext). Felder (alle optional außer yes/no/win/lose; Arrays = Varianten, eine je Tag):
//   ask (Rowans Frage) · yes · yesUp (Rowan steht auf der Tafel über ihr) · yesNight (ab 21:00) · no (Absage; gilt auch für
//   busy/cold/staff/rank/never, wenn diese fehlen) · win (Rowan gewinnt) · lose (Rowan verliert) · again · night · class ·
//   supper · cup · day (cfg.dayOff) · rank · rel · chuck · table (Erzählzeile vor dem Duell)
//   Steuerung: busy (Prozent, Standard 15) · cold (Zuneigung, unter der sie ablehnt; Standard −4) · need (Staff/Stadt: nötige
//   Zuneigung, Standard 3) · staff/town (true) · rank (true: Elitäre) · nightOwl · dayOff [von, bis] · affEach (jede Partie +1) ·
//   never (spielt nie) · bet (Wette, Format wie WAGER/CHAL bet in 05-helpers.js; nur kleine Münzeinsätze; plain = Tischpreis) ·
//   stakes (Tischpreis: { kind, stake: false, say }, 05-helpers.js TISCHPREIS). Jede Partie geht um etwas: keine Zeile darf
//   „nur um die Ehre“, „no stakes“ o. Ä. versprechen.
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const DWL = STORY.duelTalk.lines;
const DW_INYA_HERO = (s) => (CG_DECK(s).heroes || []).indexOf("Card Game Player Inya") >= 0;
const DW_BET = (n, o) => Object.assign({ prize: { coins: n }, stake: { coins: n } }, o);
Object.assign(DWL, {
  nathan: { yes: ["\"A GAME! Yes! Ten on it? I'm betting on myself. I always bet on myself.\"", "\"YES! Ten coins! I've got ten coins! I've got *exactly* ten coins!\"",
      "\"Finally, somebody asks ME! Ten on it, or I'm telling everyone you were scared.\""],
    bet: DW_BET(10, { take: "\"Ten on it.\"", plain: "\"Just the table stakes.\"", leave: "\"Actually, maybe later.\"",
      yes: ["\"YES. Easiest money I'll never see.\""], plainYes: ["\"Fine! Small stakes! Mostly glory!\""], no: ["\"Later! Hold me to it!\""] }),
    no: "\"Can't, can't, I've got a thing, and the thing is watching me. Tomorrow! Tomorrow I'm all yours.\"",
    win: ["\"They didn't line up! They NEVER line up!\" He flings himself back in the chair. \"Rematch. Not now. Soon. Rematch.\"",
      "\"Who taught you that? Was it Baylee? BAYLEE, did you teach him that?\" Baylee, if he can hear it, doesn't answer. \"It was Baylee.\"",
      "\"Okay. Okay. Okay.\" He breathes out. \"That was so good. I'm furious. That was SO good.\""],
    lose: ["\"THEY LINED UP! Did you see that? Did everyone see that? Rowan, tell people. Tell everyone.\"",
      "\"All those counselors! One plan!\" He stands on the chair to say it. \"They've never agreed on ANYTHING before!\"",
      "\"I won? I won. I WON.\" He looks round for somebody to tell, and there's only you. \"You'll do. I WON.\""] },
  baylee: { yes: ["\"...Sure.\" He is already shuffling. \"Slow, though. I play slow.\"", "\"Yup.\" He clears a space with one forearm. \"Take your time. I will.\"",
      "\"All right.\" A long pause. \"Early turns are yours. The big ones like to sleep in.\""], no: "\"Not today.\" A long pause. \"Sorry. Tired.\"",
    win: ["\"Good game.\" He means it. \"You were quick. Before the big one came.\"", "\"Huh.\" He looks at his side of the board, where it's gone quiet. \"Fair. Meteor got here early.\"",
      "\"That was fast.\" He isn't put out. \"Fast's good. I'm not built for it.\""],
    lose: ["\"King Trex.\" He nods at the board. \"Takes a while. Gets there.\"", "\"They got up.\" He sounds pleased for them. \"Good game. You want some water?\"", "\"Takes them a while.\" A slow smile. \"Then it doesn't.\""] },
  ed: { yes: "\"Heck yes! Let's go! What're we playing for? Doesn't matter. Let's go!\"", busy: 10,
    no: "\"Aw, can't, I'm halfway to something. Tell you what: tomorrow, first thing. Unless I'm stuck up a cliff.\"",
    win: "\"Ha! Never saw it coming. Never do! That's half the fun.\"", lose: "\"Payday! Logan, you beautiful bank. Good game, Rowan!\"" },
  inya: { yes: ["\"Finally.\" She is already cutting. \"Loser buys the cinnamon rolls. Ten coins. Or are you scared?\"",
      "\"I changed two cards last night and I need a victim.\" She sits. \"Ten coins. Loser buys the rolls.\"", "\"The deck's been shuffled since breakfast. I was starting to feel stupid.\" She holds up all ten fingers. \"Coins. For the rolls.\""],
    yesUp: "\"You're above me on the board.\" Flat. \"Not for long. Loser buys the rolls. Ten coins. Sit.\"", busy: 5, affEach: true,
    bet: DW_BET(10, { take: "\"Ten. You're buying.\"", plain: "\"Just the table stakes.\"", leave: "\"Another time.\"", yes: ["\"Ha. Shuffle.\""], plainYes: ["\"Coward. Fine. Shuffle.\""], no: ["\"Hm. Your loss.\""],
      prize: { coins: 10, text: "Inya counts ten Smug Coins into your hand, scowling. \"The big rolls. Not the small ones.\"" } }),
    no: "\"Not now. I'm tuning. Tonight on the steps, maybe. Or tomorrow.\"",
    win: ["\"Ugh.\" Four seconds of sulk; she laughs before it's finished. \"Rematch. Tomorrow. Don't you dare say no.\"",
      "\"No. No, no, no.\" She goes through her hand again, as if a rabbit might have come back. \"...Fine. That was good. I hate that it was good.\"",
      "\"One turn. ONE turn, and I had you.\" She shows you the card. She did. \"Remember that I showed you that.\""],
    lose: ["\"Ha!\" One word: \"Rabbits.\"", "\"And hop.\" She squares the deck with both thumbs. \"Don't sulk. I sulk. We can't both do it.\"",
      "\"You watched the big bunny. Everybody watches the big bunny.\" She grins. \"It's always the small ones.\""],
    // Rowan bringt ihren eigenen Hero mit (Bibel inya_8): stiller Hinweis vor dem Reveal, nie ein Wort über Ähnlichkeit oder Herkunft
    table: [
      { when: (s) => DW_INYA_HERO(s) && !s.flags.inya_saw_her_card, text: "You set out your three Heroes. Inya's eyes stop on one of them, Card Game Player Inya, and stay there a beat longer than a glance. Her thumb finds the end of one mint tail." },
      { when: (s) => DW_INYA_HERO(s) && !s.flags.inya_saw_her_card, say: "inya", text: "\"Yeah, yeah, I know.\" Very fast. \"She goes down first. Nothing personal.\"" },
      { when: (s) => DW_INYA_HERO(s) && !s.flags.inya_saw_her_card, run: (s) => { s.flags.inya_saw_her_card = true; s.vars.inya_saw_card_day = s.day; } },
      { when: (s) => DW_INYA_HERO(s) && !!s.flags.inya_saw_her_card && s.vars.inya_saw_card_day !== s.day, say: "inya", text: "\"Her again.\" She doesn't look at that end of the table. \"Still going down first.\"" },
      { when: (s) => DW_INYA_HERO(s), ...LEARN("inya_x_hero_first") },
    ] },
  rana: { yes: "\"Why?\" A beat. \"...Fine. Sit. Don't take forever.\"", no: "\"Busy. I'm building. Ask me later.\"",
    win: "\"You got lucky on the—\" She stops and checks the board. \"No. That was right. Annoyingly right.\"",
    lose: "\"Called it early.\" Almost happy. \"Again sometime. You're worth testing against.\"" },
  freya: { yes: "\"Mm. A game.\" She sets the book on her chest. \"Loser buys the next round. Ten coins. Or the usual table stakes, which are cheaper.\"",
    bet: DW_BET(10, { take: "\"Ten. I'm buying either way.\"", plain: "\"The usual table stakes.\"", leave: "\"Another time.\"", yes: ["\"Good man.\""], plainYes: ["\"How wholesome. Deal them.\""], no: ["\"Pity. Ask again when you're thirsty.\""] }),
    no: "\"Not now. I am doing nothing, and I am very busy at it.\"",
    win: "\"Well played.\" A slow smile. \"I will drink to it later. You can be there or not.\"", lose: "\"Mm. Frozen solid. You will thaw by supper.\"" },
  fiona: { yes: "\"A game.\" She lets the word sit. \"Very well. Sit down, and do not hold back. I will know.\"", no: "\"Not today. The wheel is resting.\"",
    win: "\"You beat the wheel.\" A long pause. \"It will turn again. It always does.\"", lose: "\"Nothing on my side stays dead.\" Deadpan. \"I did mention.\"" },
  tobias: { yes: "\"Go on, then.\" He squares the deck in one quick movement. \"No money off you. Ain't playing friends for money. A spare card off me, though, so it's worth your while.\"", stakes: { kind: "card", stake: false }, no: "\"Not today. Got graft on.\" Level. \"A real one. Moving boxes.\"",
    win: "\"Fair.\" He nods. \"You saw Sid coming. Ain't many do.\"", lose: "\"Sid had your best card before turn one. You never saw.\" Almost apologetic. \"It's what he does.\"" },
  livvie: { yes: "\"Ten a side? I'm not rich, but I'm good.\"",
    bet: DW_BET(10, { take: "\"Ten a side.\"", plain: "\"Just the table stakes.\"", leave: "\"Not today.\"", yes: ["\"Good. Sit.\""], plainYes: ["\"Fine. Cheap lesson.\""], no: ["\"That's all right. Sensible, even.\""] }),
    no: "\"Can't. Shift in an hour.\" Flat. Then, already half turned away: \"Unless you've got work. Then I can do both.\"",
    win: "\"Hm.\" She writes it down. \"That's one to you. I'll want it back.\"", lose: "\"Presents.\" A small sideways look. \"Nobody ever wants them, and they always take them.\"" },
  hedda: { yes: "\"A game? Yes! Sit. The forest's ready. The forest is always ready.\"", no: "\"Not now, I've got banners drying and a meeting in ten minutes. Tomorrow! Write it down!\"",
    win: "\"Fine. FINE. A forest can lose a fight and still be a forest.\" Fierce. \"Rematch soon.\"", lose: "\"Held! The forest held! Did you see it hold?\"" },
  trixie: { yes: "\"A game! Yes! Ooh, quick, before I see a moth!\"", busy: 10, no: "\"Ooh, not now, I'm watching a beetle and he's nearly at the top. Tomorrow!\"",
    win: "\"You got me! Good one! It all went boom in the wrong order. Mostly my fault.\"", lose: "\"Bzzz — BOOM! Did you hear it go? Sorry! Not sorry. A bit sorry.\"" },
  leona: { yes: "\"All right.\" Mild. \"I'll borrow something of yours, if you don't mind. You won't get the choice.\"", no: "\"Not today, I think.\" She agrees with herself. \"No. Not today.\"",
    win: "\"You had nothing worth taking that I could use.\" A pause. \"That was clever of you.\"", lose: "\"Your card did that.\" A small, plain smile. \"I only borrowed it.\"" },
  dmitri: { nightOwl: true, dayOff: [420, 1200], busy: 10,
    day: "\"By day? No.\" Each word paid for. \"I am only worth beating after dark. Come back when the moon is up.\"",
    yes: "\"Now you're talking.\" Something wakes in his voice. \"Sit. This is the hour I'm worth beating.\"",
    no: "\"Not tonight. I have something to finish, and it will take until three.\"",
    win: "\"Well played.\" Dry, warm. \"You may tell people. They will not believe you.\"", lose: "\"Full moon.\" Very quietly pleased. \"It comes round eventually.\"" },
  maisie: { yes: "\"Go on, then! Let's see if the machine runs.\" She clears a spot on the bench with her elbow.", no: "\"Can't, love, I've got a motor in bits and it's sulking. Tomorrow?\"",
    win: "\"Ha! Damage fees got me. They always do. Brilliant, though, weren't it?\"", lose: "\"It RAN! Did you see it run? Ta for the game, love.\"" },
  viktor: { yes: "\"Mm.\" He takes his deck from the bottom of his bag. \"Sure.\"", no: "\"Not today.\" He looks past you. \"Weather's turning.\"",
    win: "\"Mm. You read the ground.\"", lose: "\"Trap was under the sand.\" A shrug. \"Usually is.\"" },
  sammy: { yes: "\"You dare challenge—\" He hears himself and drops it. \"Sorry. Yes. I'd love to. Sit down.\"", busy: 5,
    no: "\"I can't, I'm so sorry. I've promised somebody something. Another day? Please ask another day.\"",
    win: "\"You let nothing through.\" He blinks. \"No, wait, that's my line. Good game, Rowan.\"", lose: "\"Nothing resolved.\" Very softly, very pleased. Then, normally: \"Sorry. That's just how it goes.\"" },
  eberhart: { yes: ["\"Yes.\" He sets the deck square. \"Properly, please. No clowning.\"", "\"I was going to ask you.\" He draws the second chair out for you by its back. \"Sit straight. One plays better.\"",
      "\"One moment.\" Ten riffles, one cut, ten riffles. \"Now.\""], no: "\"Not today. I train at this hour.\"", affEach: true,
    win: ["\"Good.\" A short nod. \"Your timing was correct. I will study it. A rematch, when you allow.\"", "\"I held one card too long.\" He shows it to you. \"You knew that I would. Good.\"",
      "\"That was honest work.\" He is already laying the last turn out again, with your cards. \"Show me. From here.\""],
    lose: ["\"You attacked a beat early.\" Exact, not unkind. \"Twice. Otherwise well played.\"", "\"You were watching my hand. One watches the board.\" A pause. \"The hand is only my problem.\"",
      "\"You did not give up when it was already lost. That is the part one cannot teach.\""] },
  mikoto: { yes: "\"Oh! A game! Yes, okay, but I check everything out loud, is that all right? It's all right? Okay!\"", no: "\"Ah — not right now, sorry, sorry! I promised to help someone. Tomorrow? Tomorrow!\"",
    win: "\"You got me! I checked everything and you still got me.\" A giggle. \"That's fair! That's so fair.\"", lose: "\"They came back! They always come back.\" He beams. \"Sorry. Good game!\"" },
  teobalt: { yes: "\"Certainly. Three things: we keep time, we call our triggers, and the loser tidies. Agreed?\"", no: "\"Regrettably not. I have a meeting, then a second meeting about the first.\"",
    // schlechter Verlierer (Bibel teobalt_9–11): vor Freddies Rennen (tf_race) die volle Ausrede, danach „well swum“ zuerst
    win: [{ say: "teobalt", text: (s) => s.flags.tf_race_done
      ? "\"Well swum.\" He says it first, through his teeth, and then you can watch him do the arithmetic. \"The light was — no. After breakfast.\" He breathes out. \"Well played, Rowan.\""
      : "\"That one doesn't count. You had the light, the clock ran slow, and the order of play —\" He hears himself and stops. \"I shall apologize for this in about an hour. Not yet.\"" }],
    lose: "\"Final turn.\" He checks his watch. \"Everything accounted for.\"" },
  junho: { yes: "\"Yes. I'll note any misplays as a courtesy.\" A pause. \"That isn't a threat. It's feedback.\"", no: "\"Not now. I'm revising a card. It's nearly finished. It is never finished.\"",
    win: "\"Good game. Observation: your sequencing in the middle of the game was correct. I had not considered it.\"", lose: "\"Good game. Proposed adjustment: hold your removal one turn longer.\" Earnest. \"Only a suggestion.\"" },
  cas: { yes: "\"And the challenge is accepted! The boats are in the water, ladies and gentlemen!\"", no: "\"Abernathy regrets.\" Ordinary voice, catching on a consonant: \"I'm m-meant to be somewhere. Another day?\"",
    win: "\"And Vance takes it on the line! A fine race, folks, a fine race.\"", lose: "\"Abernathy crosses first! The crowd goes — well, the crowd is you. Thanks, Rowan.\"" },
  rafa: { yes: "\"Sure thing, friend. Pull up a chair. Just keep an eye on the time for me; I've got something resting.\"", no: "\"Not right now. Got something on the stove, and it won't stir itself. Come by later.\"",
    win: "\"Ha! Too much salt, on my part. Good game.\"", lose: "\"There it is. A pinch at a time and then, boom, too hot to handle.\"" },
  marit: { yes: "\"A duel! Before witnesses! I accept, with all my heart and most of my deck!\"", no: "\"Alas, I'm wanted elsewhere! Rehearsal!\" Quietly: \"Sorry. Another day, really.\"",
    win: "\"She falls! The Phoenix one turn away, as ever!\" A bow. \"Bravo, Rowan.\"", lose: "\"And from the ashes!\" Arms up. \"Encore! Encore!\"" },
  eloise: { yes: "\"Oh, a game.\" She looks at the light. \"Yes. The table will look lovely in a minute.\"", no: "\"Not now, I think. I'm in the middle of looking at something.\"",
    win: "\"Did I lose? Oh. I wasn't looking at that part. It was a beautiful game, though.\"", lose: "\"Did I win?\" Mild surprise. \"How did I do that? I'll have to look again.\"" },
  noor: { yes: "\"Yes. At some point I shall tell you the turn you lose on. Do not take it personally.\"", no: "\"Not today. I have rulings to write up.\"",
    win: "\"Well played.\" Precise. \"I counted wrong by one. I shall find out why.\"", lose: "\"On the turn I named.\" A small nod. \"Good game.\"" },
  sunny: { yes: "\"Ha! Yes! Let's go, no warm-up!\"", no: "\"Can't, I'm off for a swim. Come with! No? Tomorrow, then!\"", busy: 10,
    win: "\"Ha! Good one! I slid right off the edge!\"", lose: "\"Whoosh! Everything everywhere! Good game, legend.\"" },
  pippa: { yes: "\"Ooh, yes! Just don't watch me while I play, I go to pieces.\"", no: "\"I can't, I'm chasing the light. Tomorrow? Pinky promise.\"",
    win: "\"Ha! Your face when it doubled, though. Worth it.\"", lose: "\"They split! They always split! You had such a good surprised face.\"" },
  victoria: { yes: "\"I should be delighted.\" She arranges her cards in some order of her own. \"I warn you, I play the pretty ones first.\"", no: "\"Not today, thank you. I had not planned for it.\"",
    win: "\"You won.\" She seems unbothered. \"It was very nicely done. The pictures were lovely.\"", lose: "\"I believe I have won.\" Mild surprise. \"How unexpected. Thank you.\"" },
  georgie: { yes: "\"A game?\" Quietly. \"...Yes, please.\" She sits down, and the hesitation goes out of her like a light switched off.", busy: 10,
    no: "\"Not today, I'm... sorry. I've got homework.\"", night: "\"It's dark... I should go back. Sorry. Tomorrow?\"",
    win: "\"Oh.\" She looks at the board for a long time. \"That was a really good game. Thank you.\"", lose: "\"In response, I hatch.\" Clipped. Then, very small: \"...Sorry.\"" },
  jessica: { yes: "\"How lovely.\" She means the nice one. \"Do sit. I play slowly; I hope you don't mind.\"", no: "\"Another day, perhaps. One likes a little notice.\"", rank: true,
    win: "\"Well played.\" Gracious, and a degree cooler. \"I ran out of patience before you ran out of answers. That's rare.\"",
    lose: "\"Teocuilatl.\" A pleasant smile. \"You had nothing left. People rarely do, by then.\"" },
  anni: { yes: "\"Yes. Correctly, please: we announce every step.\"", no: "\"Not now. I am on my way somewhere, and I said I would be on time.\"",
    win: "\"Well played. I missed one of my own triggers. I will note which.\"", lose: "\"Formation held.\" A small, satisfied nod. \"Thank you for the game.\"" },
  ashton: { yes: "\"A duel, old thing? How bracing. Sit down. I'll try to make it look effortless.\"", no: "\"Not today, I'm afraid. I'm terribly busy being seen elsewhere.\"", rank: true,
    win: "\"Well. That was a clever line.\" Plainly, forgetting the drawl: \"Really clever. Again sometime.\"", lose: "\"Pollution, old thing. Everybody suffers. I just planned for it.\"" },
  gideon: { yes: "\"Of course.\" Soft. \"Shall we make it interesting? Twenty coins. Or the usual table stakes, if you would rather keep it small.\"", rank: true,
    bet: DW_BET(20, { take: "\"Twenty.\"", plain: "\"The table stakes.\"", leave: "\"Another time.\"", yes: ["\"Good.\""], plainYes: ["\"As you like.\""], no: ["\"As you like.\""] }),
    no: "\"Not today. I have a prior engagement.\" He does not say with whom.",
    win: "\"Better play.\" He says it as if it costs him. \"I'll remember it.\"", lose: "\"You attacked first.\" Softly. \"People always do.\"" },
  magnus: { yes: ["\"Yes. Now. Sit.\" He is already logging it on the tablet.", "\"Good. I've kept the next half hour free, in case.\" He doesn't say in case of what. \"Sit, Vance.\"",
      "\"Do you want data, or do you want a game?\" He's shuffling already. \"It's the same thing. Sit.\""], yesUp: { say: "magnus", text: (s) => s.day <= 2 ? "\"You're ahead of me on the board. Point-something of a placement.\" Clipped. \"Sit. Let's fix that.\"" : "\"You're ahead of me on the board. I've looked at it from several angles.\" Clipped. \"Sit. Let's fix that.\"" },
    busy: 5, affEach: true, no: "\"Not now. I'm mid-analysis. Tomorrow. I'll hold you to it.\"",
    // Wochendeck (09-magnus-decks.js): ein Sieg Rowans wirft das Deck ab dem nächsten Morgen aus der Rotation
    win: [{ say: "magnus", text: (s) => "\"Noted.\" A tight, careful politeness. \"Good game, Vance. That was " + MG_DECK(s).name + "'s last game. It goes back in the box tonight.\"" },
      { say: "magnus", text: (s) => "\"I see.\" He reads the board again from your side of the table. \"That's " + MG_DECK(s).name + " finished, then. I'll have something better by morning. Good game, Vance.\"" },
      { say: "magnus", text: (s) => "\"One result isn't a trend.\" He deletes something all the same. \"" + MG_DECK(s).name + " is out. I don't keep a deck that's lost to you. Good game.\"" }],
    lose: [{ say: "magnus", text: (s) => "\"Logged.\" He doesn't look up, but he is smiling at the tablet. \"" + MG_DECK(s).name + " holds at " + MG_DECK(s).wr + ". Good game, Vance.\"" },
      { say: "magnus", text: (s) => "\"As projected.\" He turns the tablet around so that you can read the column. \"" + MG_DECK(s).name + ", " + MG_DECK(s).wr + ". Keep the number, if it helps.\"" },
      { say: "magnus", text: (s) => "\"Your middle turns are better. I've noted it.\" It sounds like a warning. \"" + MG_DECK(s).name + " is better still. " + MG_DECK(s).wr + ". Good game.\"" }] },
  freddie: { yes: "\"A GAME! Yes! Hang on, I'm dripping. Okay, I'm still dripping. Let's go!\"", no: "\"Can't! I'm doing my lengths! Twenty more! Then maybe!\"",
    win: "\"FACT: I LOST! That was BRILLIANT!\" She means every word. \"Well swum, Rowan. Mizune was having a day. Even Mizune has days.\"", lose: "\"Mizune did it! I just held the cards!\"" },
  branden: { yes: "\"A *challenge*? From you? Accepted! Technically I accepted before you finished asking.\"", busy: 5, no: "\"Can't. I'm busy. Very busy. Champion stuff.\"",
    night: "\"I'm not allowed out this late. Technically I'm not out. I'm... going now.\"",
    win: "\"That was LUCK.\" A pause. \"Mostly luck. Rematch. Rematch right now — no, tomorrow. I need to think.\"",
    lose: "\"BURNED! Everything burned! How long did that take? Somebody time me!\"" },
  tomi: { never: true, no: "\"Me? I don't play, friend. I hold the book.\" He grins. \"Want odds on somebody else? Friend price.\"" },
  // ── übrige Studierende ──
  zeynep: { yes: "\"Yes. One game. I will explain the ruling afterwards, if you need one.\"", no: "\"Not today. I have the tables to set up for tomorrow.\"",
    win: "\"Well played. That was correct.\" A pause. \"So was mine, until the turn before last.\"", lose: "\"The lords held.\" Dry. \"They usually do.\"" },
  willas: { yes: "\"You? Ha! Go on, then. Don't cry when it's over by turn six.\"", no: "\"Not today, kid. Got my own mess to sort.\"",
    win: "\"Burned myself out.\" A grunt. Ninety seconds later: \"...That was good. Well played. Don't make a thing of it.\"", lose: "\"Over by the crisis phase. Told you.\"" },
  bex: { yes: "\"Breaking news: first-year challenges Calloway! Sit down, I'm commentating.\"", no: "\"Can't, I'm on air soon. Watch the show!\"",
    win: "\"Headline: Calloway falls! Should've read the conditions on that Nen contract. Sources say she's fine about it.\"", lose: "\"Calloway wins, and the crowd — that's you — goes wild! Looks like the Wildcard's blasting off again!\" A beat. \"Team Rocket? No? Good game anyway.\"" },
  ophelia: { yes: "\"Yes. One game. Don't talk during it.\"", no: "\"No. I'm busy.\"",
    win: "\"You won.\" Flat. \"I went a turn early. That was my mistake.\"", lose: "\"Armageddon.\" She stacks her cards. \"That's how it ends.\"" },
  cati: { yes: "\"A first-year with nerve! Sit, sit. I've got presents for you.\"", no: "\"Not now, sweetheart, I've got somewhere to be. Ask me tomorrow?\"",
    win: "\"You refused delivery! Rude.\" She laughs. \"Good game.\"", lose: "\"Paraseeds! Everybody takes the presents. Everybody.\"" },
  saoirse: { yes: "\"Ah, go on, so. One game. Wake me if it gets interesting.\"", no: "\"Not today. The tide's wrong.\"",
    win: "\"Well now.\" Lazily pleased. \"Something surfaced on your side for once.\"", lose: "\"There she comes, up from the deep.\" A yawn. \"Good game.\"" },
  priya: { yes: "\"Yes. One game, and play it properly.\"", no: "\"Not now. I'm training.\"",
    win: "\"Good. You took the right line.\" A breath. \"I'll find mine next time.\"", lose: "\"One shot a turn.\" Level. \"It adds up.\"" },
  wren: { yes: "\"Oh, yes, please. I want to see what your Creatures do to each other.\"", no: "\"Mm? Not now, I'm in the middle of an interaction. It's very strange.\"",
    win: "\"You won? Oh, good. Did you see what happened in the middle, though? Wasn't it odd?\"", lose: "\"They hit each other.\" Delighted. \"They always do, in the end.\"" },
  shirin: { yes: "\"A game? Yes! Sit. Is that your deck? It is. Show me nothing, I'll guess.\"", no: "\"Not now, I'm late, I'm always late. Tomorrow, yes?\"",
    win: "\"Ah! You chose right! Who taught you that? Nobody? Good.\"", lose: "\"Which one of the three, I asked, and you chose.\" She laughs. \"Everyone chooses.\"" },
  imara: { yes: "\"Yes. Give me a moment to count my hand.\" She counts it aloud.", no: "\"Not today. I have club money to count.\"",
    win: "\"I did not account for that card.\" She counts her hand again. \"Well played.\"", lose: "\"Two where one was offered.\" Dry. \"It adds up.\"" },
  thandi: { yes: "\"Yes. Back by when?\" She waits for a real answer before she deals.", no: "\"Not today. I'm on duty.\"",
    win: "\"Well played. You took my hand apart, and that's my whole plan gone.\"", lose: "\"The Final Trial.\" Deadpan. \"It simply wins.\"" },
  pilar: { yes: "\"A game? Wonderful! Let's make it an event. Well, a small one.\"", no: "\"Not now, I've a hundred things on the clipboard. Tomorrow? I'll pencil you in.\"",
    win: "\"An empty stage!\" She laughs, a little rattled. \"Good game.\"", lose: "\"And the troupe takes a bow!\" She claps once. \"Thank you!\"" },
  octavia: { yes: "\"I can spare twenty minutes. Sit.\"", no: "\"Not today. It has been decided that I am busy.\"", busy: 30,
    win: "\"A generous play. I didn't account for generosity.\" Faintly annoyed. \"Well done.\"", lose: "\"The last circle.\" She gathers her cards. \"You chose every step.\"" },
  dom: { yes: "\"Yes. One game. I'll keep score.\" He adjusts his glasses.", no: "\"Not today. My schedule does not allow it.\"",
    win: "\"Well played. An irrational sacrifice, and it worked.\" He adjusts his glasses. \"Annoying.\"", lose: "\"Every exchange slightly in my favor.\" Not unkindly. \"That is the whole method.\"" },
  kenji: { yes: "\"Sure. Quick one. I know this matchup, probably.\"", no: "\"Can't, I'm mid-queue. Another time.\"",
    win: "\"Off-book line.\" He actually looks up. \"Huh. Nice.\"", lose: "\"Optimal order. Sorry.\" He is already back on his phone." },
  baraka: { yes: "\"Sit, sit. Tell me what happened today while we play. Then tell me what really happened.\"", no: "\"Not today, little brother. Pool duty.\"",
    win: "\"You fed my sharks nothing.\" A deep laugh. \"Clever.\"", lose: "\"One bite.\" Unbothered. \"It always comes down to one bite.\"" },
  sebastian: { yes: "\"I'd be delighted. Shall we?\"", no: "\"I'd love to, truly. Perhaps another time would suit us both better.\"",
    win: "\"Beautifully done.\" Smooth as ever. \"I shall have to be more careful with you.\"", lose: "\"Your Creatures were very persuadable.\" A warm smile. \"Most are.\"" },
  felix: { yes: "\"Mm, yes. Let's see what kind of dream the table has today.\"", no: "\"Not now. I'm drawing something, and it's nearly there.\"",
    win: "\"You won? Lovely. I forgot I was trying.\"", lose: "\"The board went strange.\" A slow grin. \"I like it strange.\"" },
  gani: { yes: "\"Yeah, okay. Quick, though. I'm on call.\"", no: "\"Can't. I've got a cue in—\" He counts under his breath. \"Eleven minutes.\"",
    win: "\"Miscounted.\" A little yelp of a laugh. \"Good game.\"", lose: "\"The Strongman!\" He grins. \"The crowd loves him.\"" },
  lucas: { yes: "\"Of course. I'll explain any ruling you like, as we go.\"", no: "\"I'm sorry, not today. I'm judging later, and I should rest my head.\"",
    win: "\"Well played. You found the gap in the shields.\"", lose: "\"Bend, then spring back.\" Gently. \"That's all the deck does.\"" },
  tariq: { yes: "\"A game? Do you think you'll win? Interesting. Sit down.\"", no: "\"Not right now. Something's gone missing, and I'd like to know who has it.\"",
    win: "\"Out-teased.\" He laughs. \"I didn't know you had it in you.\"", lose: "\"They turned on you. Did you see it coming? You didn't. That's the fun.\"" },
  keoni: { yes: "\"Sure, sure. What've you got in that box? Show me while we play.\"", no: "\"Not right now. Something's broken in the bathhouse.\"",
    win: "\"Ha, you broke it all. Fair play.\"", lose: "\"Cool Repair, every time.\" A slow grin. \"Nothing stays broken.\"" },
  tavita: { yes: "\"Of course. A fair game, and I'll tell you if you make a mistake.\"", no: "\"Not now. I'm on rounds.\"",
    win: "\"Well played. Fair and clean.\"", lose: "\"Broghan comes late.\" Patiently. \"But he comes.\"" },
  brant: { yes: "\"Sure, first-year.\" He grins a beat early. \"Let's see what you've got worth taking.\"", no: "\"Nah. Not today. Bored of you already.\"", busy: 30,
    win: "\"Lucky.\" Sullen. \"Don't get used to it.\"", lose: "\"Ate your whole board.\" He laughs first, so others will. \"Good game, eh?\"" },
  // ── Staff und Stadt ──
  chuck: { need: 0, stakes: { stake: false }, yes: "\"A game! Now that's a fine idea. Sit, sit. No ante from you. I'll put something up myself, for the fun of the thing.\"",
    chuck: "\"Not yet, not yet. You've only just washed up. Come and find me on a Monday afternoon some time, when the half-door's open.\"",
    no: "\"Not today, friend. I'm in the middle of a story, and it's a long one.\"",
    win: "\"Ha! Beaten by a first-year. I'll tell that story wrong for years.\"", lose: "\"Cute little things, aren't they?\" A twinkle. \"Nobody believes it till it's too late.\"" },
  hana: { need: 2, yes: "\"One short game.\" She flexes her left hand. \"Short, Mr. Vance. I mean that.\"", no: "\"Not at present.\" Then, softer, not sure what to do with her hands: \"Another time, perhaps.\"",
    win: "\"Well played.\" She means it exactly. \"Don't let it go to your head. I was keeping it short.\"", lose: "\"Economy.\" A dry, self-mocking smile. \"It's all I have left. It's usually enough.\"" },
  rox: { need: 0, yes: "\"Ha! The rookie's got nerve. Sit down and show me what you've got.\"", no: "\"Not now, Vance. Got a session.\"",
    win: "\"Good hustle, rookie.\" Her laugh is a bark. \"You earned it.\"", lose: "\"Train first, hit later.\" A clap on your shoulder. \"Lesson's free.\"" },
  ashdown: { need: 2, yes: "\"A game? Very well. I'll try not to lecture.\" She fails within two turns.", no: "\"I'm afraid not. Marking.\"",
    win: "\"Well played. Quite a find, your last card.\"", lose: "\"A different relic each turn.\" Briskly. \"That's archaeology for you.\"" },
  santangel: { need: 6, yes: "\"Very well, Vance. One game. Try to surprise me.\"", no: "\"No.\" Then, because he is not cruel: \"Not today, Vance.\"",
    win: "\"You took the decisive line.\" A pause. \"So did I. Mine was wrong. Remember that one.\"", lose: "\"One action, then another, while you were still answering the first.\" Dry. \"That is tempo.\"" },
  blum: { need: 0, yes: "\"Oh, wonderful, a game! Remind me whose turn it is, would you? I forget.\"", no: "\"Ah, not now, I'm halfway through a thought, and it's a long one.\"",
    win: "\"Ha! You didn't understand the bet, and you won anyway. What an interesting place to arrive.\"", lose: "\"The top card.\" He taps it, delighted. \"I put it there earlier. Don't tell anyone.\"" },
  helical: { need: 1, yes: "\"Thank you for asking. I must warn you, I know what the cards do and very little about winning.\"", no: "\"I'm sorry, not today. The bench needs me.\"",
    win: "\"Well played. Thank you for the game.\" He apologizes to a turret.", lose: "\"Oh. I seem to have won.\" Genuinely surprised. \"Thank you.\"" },
  vivienne: { need: 0, yes: "\"A duel? Oh, I'd love to. Do find us an audience. I play so much better watched.\"", no: "\"Not now, sweetheart, I'm due in front of a camera.\"",
    win: "\"You beat me with nobody watching.\" A drier, tired smile. \"That's the only kind I lose.\"", lose: "\"And the crowd goes wild!\" She bows to nobody in particular. \"Thank you, Rowan.\"" },
  dex: { town: true, need: 2, busy: 30, yes: "\"Fine. One game. If the bell goes, I'm getting it.\"", no: "\"Can't. Shop's open.\"",
    win: "\"Hm. Good game, kid.\" Gruff, almost fatherly.", lose: "\"Discard, grow, discard, grow.\" He shrugs. \"Old deck. Still works.\"" },
  mika: { town: true, need: 0, yes: "\"Mm, sure, sweetheart. Wake me when it's my turn.\"", no: "\"Not now. I'm very busy being asleep.\"",
    win: "\"Huh.\" Suddenly sharp. \"You actually woke me up. Good game.\"", lose: "\"Dogs don't die.\" A slow, drowsy smile. \"Didn't anybody tell you?\"" },
  josie: { town: true, need: 3, yes: "\"Sure, kid. One game. Small stakes.\"", no: "\"Not now. Busy.\" She is suddenly very interested in a glass.",
    win: "\"Not bad, hill kid.\"", lose: "\"Old list. Muscle memory.\" A wry rasp. \"Never goes away.\"" },
});
// Eigene Fassungen der Absagen (sonst DW_GEN) für Figuren mit festen Stimmregeln: Mundart, keine Kurzformen, wortkarg
for (const [id, o] of Object.entries({
  tobias: { again: "\"We was at it once today already. Tomorrow, yeah?\"", placed: "\"You was across from me in the domes this morning. That's today done. Tomorrow.\"", night: "\"Ain't playing at this hour. Go to bed, Vance.\"", class: "\"Bell ain't gone yet. Find me after.\"", cup: "\"Not while the Cup's on. Them lot's watching every table. After.\"" },
  maisie: { again: "\"We've had our game today, love. Let the poor deck cool down. Tomorrow.\"", placed: "\"We've already had one in the domes, love. Tomorrow, eh? Give us time to find what broke.\"", night: "\"At this hour? I can hardly see me own hands, love. Daylight.\"", class: "\"Lessons first, love. I've been told. Twice.\"", cup: "\"Not while the Cup's on, love. After. I'll have it all oiled by then.\"" },
  noor: { again: "\"We have played today. I would like to think about it before we play again. Tomorrow.\"", placed: "\"We have met once today, in the domes, and it was recorded. Tomorrow I should be glad to.\"", night: "\"It is late, and I make worse rulings when I am tired. Ask me in daylight.\"", class: "\"There is a class. I intend to be on time for it, and so should you.\"", cup: "\"Not during the Cup. Ask me when it is over, and I shall say yes.\"" },
  victoria: { again: "\"We have played today.\" She looks quite content about it. \"I am still thinking about that one. Tomorrow I shall have finished.\"", placed: "\"We played this morning, in the dome. I remember the light. Once is enough for one day.\"", night: "\"I cannot see the colors properly at this hour. Please ask me in daylight.\"", class: "\"A class comes first. After that I do one other thing. It could be this.\"", cup: "\"Not during the Cup. There is already a great deal to look at.\"" },
  anni: { again: "\"We have already played today. I have the time written down. Tomorrow, gladly.\"", placed: "\"We have met in the domes today. One game is a record. Two would be a habit. Tomorrow.\"", night: "\"It is nearly lights-out, Mr. Vance. I would have to report both of us.\"", class: "\"There is a class. Ask me after the bell, and not in the corridor.\"", cup: "\"Not during the Cup. The tables are assigned. Ask me when it is over.\"" },
  eberhart: { again: "\"One game today. It was enough to think about. Tomorrow.\"", placed: "\"We have played today, in the domes. I am still correcting it. Tomorrow.\"", night: "\"No. At this hour one sleeps. A tired hand learns the wrong thing.\"", class: "\"After the lesson. One does not arrive late.\"", cup: "\"Not during the Cup. Afterward, yes.\"" },
  viktor: { again: "\"Once a day.\" A pause. \"Ground needs to settle.\"", placed: "\"Did that this morning. Domes.\" He looks at the door. \"Tomorrow.\"", night: "\"Too dark.\" He means the cards. Probably.", class: "\"There's a class.\" He sounds sorry about it. \"After.\"", cup: "\"Too many people.\" He looks at the stands. \"When it's over.\"" },
  santangel: { again: "\"We have played today, Vance. Once is a lesson. Twice is a habit.\"", cup: "\"During the Cup you play the Cup.\"", night: "\"At this hour I do not play. I sit and regret. Good night, Vance.\"" },
})) if (DWL[id]) Object.assign(DWL[id], o);
DWL.jessica.rank = "\"Perhaps once you've found your feet on the board. I do like a game to be a game.\"";
DWL.ashton.rank = "\"I'd love to, old thing, but people would talk. Climb a few rungs and ask me again.\"";
DWL.gideon.rank = "\"I don't play the bottom of the board for practice.\" Courteous to the point of insult. \"Climb a little. Then ask.\"";
// Tischpreis-Szenen für alle Figuren (CHAL in 46 und duelw_* verweisen darauf; Figuren ohne Deck spielen um Münzen oder Packs)
for (const id of Object.keys(STORY.world.cast || {})) if (!CG_NO.has(id)) dprizeScene(id);

})(defineWorld,defineScene);</script>
