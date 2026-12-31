const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// ═══════════════════════════════════════════
//  HOOK POINTS & SPEED LEVELS
//  Add new hooks freely — just fire them with
//  engine.runHooks('hookName', ctx) anywhere
//  in _engine.js or game logic.
// ═══════════════════════════════════════════

// Speed levels — determines what can chain onto what.
// A chain link's speed must be >= the link below it.
const SPEED = {
  NORMAL: 1,    // Regular plays, activated abilities. Can START a chain only.
  QUICK: 2,     // Quick effects, Surprise cards. Can chain onto Speed 1 or 2.
  COUNTER: 3,   // Counter effects. Can chain onto anything.
};

// Hook points (string-based — engine accepts ANY string, these are just for documentation).
const HOOKS = {
  // ── Game flow ──
  ON_BEFORE_HAND_DRAW: 'onBeforeHandDraw', // Fires before starting hands are drawn (Bill, etc.)
  ON_GAME_START:    'onGameStart',
  ON_TURN_START:    'onTurnStart',
  // Skill Test (2–8 Spieler): einmal vor dem allerersten Zug der ersten Round, vor dem Start-Gold-Tick. Für Karten, die zu
  // Spielbeginn einen Gegner wählen müssen (The Golden Abomination). Im Normalspiel wird er nie ausgelöst.
  ON_SKILLTEST_START: 'onSkillTestStart',
  // ★ GANZ AM ANFANG DES ZUGES (v867) — VOR Statusablauf und VOR
  // Burn/Poison. `ON_TURN_START` feuert erst NACH dem Statusschaden;
  // fuer Effekte, die zu Zugbeginn etwas ZURUECKBRINGEN, ist das zu
  // spaet (Teleportation Powder: das zurueckkehrende Ziel soll den
  // Statusschaden dieses Zuges noch abbekommen). Auch fuer
  // Stapel-Bewohner gedacht — eine geloeschte Karte kann so ihre
  // eigene Rueckkehr ausloesen.
  ON_TURN_START_EARLY: 'onTurnStartEarly',
  ON_TURN_END:      'onTurnEnd',
  ON_PHASE_START:   'onPhaseStart',
  ON_PHASE_END:     'onPhaseEnd',

  // ── Card movement ──
  BEFORE_DRAW:      'beforeDraw',
  ON_DRAW:          'onDraw',
  ON_CARD_ADDED_TO_HAND: 'onCardAddedToHand', // Fires when a card is added to a hand from the deck (tutor effects — Mass Multiplication, etc.). Complements ON_DRAW, which only fires for top-of-deck draws.
  ON_HAND_ZUGANG_PER_EFFEKT: 'onHandZugangPerEffekt', // { playerIdx, cardName }: ein Effekt legte eine Karte auf die Hand, ohne Zieh-/Such-Hook (Magic Lamp, gestohlene Handkarten …) — Analyzer/Gatherer. `ctx.effektNr`: derselbe Effekt = dieselbe Nummer.
  ON_HAND_GREW: 'onHandGrew', // Z4: die Hand von { playerIdx } ist durch einen Zugang OHNE Zieh-/Such-Hook gewachsen (Birthday Present, Rueckgaben ueber handZugang) — Zuhoerer: Handlimit-Waechter (Charm of Balance).
  ON_CARD_ADDED_FROM_DISCARD_TO_HAND: 'onCardAddedFromDiscardToHand', // Fires when a card is moved from a discard pile (either player's) into a hand. Distinct from ON_CARD_ADDED_TO_HAND so listeners (Bamboo Staff, Bamboo Shield reveal, …) can react specifically to "recovered from graveyard" without firing on deck-tutors.
  // Fires whenever a card is taken from the OPPONENT's deck or
  // hand and added to the taker's hand (Infiltration, Charme Lv2,
  // future steal effects). One emit PER CARD so listeners that
  // scale "per stolen card" (Lilly, the Charming Infiltrator) just
  // count their hook fires. Context: { takerPi, fromZone, cardName }
  // — fromZone is 'deck' | 'hand' so listeners can discriminate
  // (e.g. a future card that only triggers on hand-rips).
  ON_CARD_TAKEN_FROM_OPP: 'onCardTakenFromOpponent',
  // Fires when a card moves from one player's hand into the opposite
  // player's hand (Crystal Well's swap, Letter of Misinformations
  // landing on opp). One emit per card so multi-card transfers fire
  // the listener N times. Context: { fromPi, toPi, cardName,
  // originalOwner, fromHandIdx, toHandIdx }. Mary Crestmas reads it
  // for her draw trigger; Letter of Misinformations reads it for its
  // self-trigger when it's the card being transferred.
  ON_CARD_TRANSFERRED_TO_OPP_HAND: 'onCardTransferredToOppHand',
  ON_CARDS_TRANSFERRED_TO_OPP_HAND: 'onCardsTransferredToOppHand',   // EIN Verschenken (eine oder mehrere Karten, `engine.alsEineGabe`): { fromPi, toPi, cardNames, anzahl } — nach den Einzelhooks
  BEFORE_PLAY:      'beforePlay',
  ON_PLAY:          'onPlay',
  ON_DISCARD:       'onDiscard',
  // Feuert UNMITTELBAR BEVOR ein Effekt die Hand eines Spielers anfasst,
  // und ist ABBRECHBAR: eine Reaktion setzt `ctx.cancelled = true`, der
  // ausloesende Effekt ueberspringt daraufhin GENAU DIESEN Teileffekt und
  // laeuft sonst normal weiter (Als Ruling 4.8.: bei Strong Ox Headbutt
  // faellt der Schaden trotzdem, nur der Abwurf entfaellt).
  // Kontext: { targetPi, byPi, kind, count, sourceName, cancelled }
  // kind ist einer aus HAND_INTERACTION_KINDS (_hand-interaction-registry.js).
  // Feuert NUR, wenn ein FREMDER Effekt die Hand anfasst — eigene Kosten
  // (byPi === targetPi) oeffnen kein Fenster.
  ON_HAND_INTERACTION: 'onHandInteraction',
  // W72a: Feuert, NACHDEM ein Spieler per Effekt 1 oder mehr Karten aus SEINEM Deck oder SEINER Ablage auf die Hand genommen hat
  // (Magnetic Potion, Gate to the Armory, Cute Dog, Boomerang … — nicht: Ziehen, Brett → Hand, fremde Stapel, Potion Deck). Genau EIN Aufruf je
  // Effekt (nicht je Karte), am Ende der Wirkung (Nach-Ketten-Aktion) oder früher, wenn die Tutor-Karte `engine.meldeHandZugangAusStapel` selbst ruft.
  // Kontext: { playerIdx (der Hinzufuegende), cardNames[], piles[] ('deck'|'discard' je Karte), sourceName }. Reaktionsfenster (Control Monitors).
  ON_HAND_ADD_FROM_PILE: 'onHandAddFromPile',
  // 17.12.2026 (Vampire on Fire): VOR dem Hinzufügen — „would add 1 or more cards from anywhere to their hand". Feuert im Hand-Zugangs-Tor (`engine.handZugangErsatz`), bevor die Karte die Hand
  // erreicht; eine Reaktion setzt `ersetzt = true` (die Karte wird STATT dessen gelöscht). Ein Fenster je Wirkung (Quelle), nicht je Karte.
  // Kontext: { playerIdx (die Hand, die die Karte bekäme), cardName, cardNames[], art ('deck'|'discard'|'deleted'|'potionDeck'|'sideDeck'|'brett'|…), sourceName, ersetzt }.
  ON_HAND_ZUGANG_VORAB: 'onHandZugangVorab',
  // 17.12.2026 (Balloons: „…or yourself would be affected by an opponent's Surprise or Ability"): ein Effekt einer gegnerischen Surprise/Ability würde den SPIELER selbst treffen (Gold-Diebstahl, Hand-
  // Zugriff …). Feuert im Tor `engine.spielerBetroffenFenster(pi)`; eine Reaktion setzt `immun = true` (der Effekt prallt am Spieler ab). Kontext: { playerIdx, source: { name, owner, art }, immun }.
  ON_SPIELER_BETROFFEN_SA: 'onSpielerBetroffenSA',
  // Ein Spieler hat Karten aus Hand/Deck AUFGEDECKT (Suchergebnis, gezeigte Handkarte, oberste Deckkarte) — NICHT durch den Effekt einer Ability.
  // Gesammelt je Wirkung, EIN Aufruf am Ende der Wirkung (Nach-Ketten-Aktion). Kontext: { playerIdx, cardNames[], zone ('hand'|'deck'), sourceName }.
  // Zuhoerer: Atta, Speaker of Desires. Siehe `engine.meldeAufgedeckt`.
  ON_CARDS_REVEALED: 'onCardsRevealed',
  // Feuert, NACHDEM ein Doom Counter auf eine Doom Clock gelegt wurde.
  // Kontext: { clock, byPi, count, sourceName }. Zuhoerer sind Archer
  // of Teocuilatl (Schaden) und Swift Eagle Warrior (Karte ziehen).
  ON_DOOM_COUNTER_PLACED: 'onDoomCounterPlaced',
  ON_MILL:          'onMill',       // Fires when cards are milled from deck to discard (NOT onDiscard)
  ON_DELETE:        'onDelete',
  ON_CARD_ENTER_ZONE: 'onCardEnterZone',
  ON_CARD_LEAVE_ZONE: 'onCardLeaveZone',
  // W51a (Al, 22.10.2026): EIN Fenster „Equip/Attachment gained" — eine Nicht-Kreatur liegt NEU in einer Support Zone eines Helden, weil sie ausgeruestet,
  // angehaengt oder UMGEHAENGT wurde (Slippery Fridge, Inheritance Ceremony, Cybug LOCUST, Secret Spell Book …). Gefeuert von `engine.fireEquipGained`
  // (EINE Stelle; Verteiler in `runHooks` fuer Standard-Eintritte, `actionTransferAttachment`, `fuehreUmhaengenAus`), danach das Surprise-Fenster
  // `surpriseEquipTrigger` (Afflicted Pests, Cybug LOCUST). Kontext: { equipCard, equipName, equipOwner (Ausruestender), equipHeroIdx, hostSide,
  // heroController, kind: 'equip'|'attachment', isMove, fromOwner?, fromHeroIdx?, source? }. `cardName` im Kontext ist der LAUSCHER, nicht die Karte.
  // BEWUSST nicht in HOOK_DESCRIPTIONS: kein generisches Hand-Reaktionsfenster (Reaktionen auf der Hand lauschen wie Anti Magic Enchantment per `hooks.onEquipGained`, `activeIn: ['hand']`).
  ON_EQUIP_GAINED: 'onEquipGained',
  // W51b/W52a (Al, 22.10.2026): GEGENSTUECK zu `onEquipGained` — der Hook fuer JEDES Verlassen einer Ausruestung / eines Anhaengsels von ihrem Wirt: zerstoert, abgelegt,
  // geloescht, zurueck auf die Hand/ins Deck, Wirtsheld besiegt/entfernt, UMGEHAENGT (Slippery Fridge / Inheritance Ceremony / `actionTransferAttachment`). W51b baute ihn nur
  // fuers Umhaengen (dessen Leave per `_onlyCard` nur die bewegte Karte erreicht — Taio/Toras-Befund); W52a hat ihn verallgemeinert. Gefeuert von `engine.fireEquipLost` (eine
  // Methode): zentral vom Verteiler in `runHooks` nach jedem `onCardLeaveZone` mit `fromZone: 'support'` einer Nicht-Kreatur (nicht Token/Ability); die Umhaeng-Wege rufen sie direkt.
  // Das rohe `onCardLeaveZone` bleibt unveraendert (Zaehler/Aufraeum-Lauscher). Kontext wie ein echtes Leave-Ereignis (`leavingCard`, `fromZone: 'support'`, `fromOwner` = Brettseite
  // des alten Wirts, `fromHeroIdx`, `fromZoneSlot`, `toZone`) PLUS `lostCard`/`lostName`, `toOwner`/`toHeroIdx`/`toZoneSlot` (nur Umhaengen), `equipOwner` (Umhaengen: der Ausfuehrende;
  // sonst der Verursacher), `kind` ('equip'|'attachment'), `isMove` (true NUR beim Umhaengen), `reason` ('moved' | 'transferred' | 'destroyed' | 'discarded' | 'deleted' |
  // 'returnedToHand' | 'returnedToDeck' | 'hostDefeated' | 'hostRemoved' | 'other'; siehe `engine._equipLostGrund`), `source`.
  // Die Karte steht beim Ereignis noch am alten Platz (Leave-Semantik); beim Umhaengen stehen bereits gemeldete Mitbewegte schon 'unterwegs' (`zone` '_umhaengen').
  // Vertrag fuer Zustandslauscher: `equipZustandHooks` (unten) verdrahtet `onEquipLost` (= der Leave-Handler, OHNE rohes `onCardLeaveZone`) + `onEquipGained` (nur `isMove`).
  ON_EQUIP_LOST: 'onEquipLost',

  // ── Combat ──
  ON_ATTACK_DECLARE: 'onAttackDeclare',
  BEFORE_DAMAGE:     'beforeDamage',
  BEFORE_TRUE_DAMAGE: 'beforeTrueDamage',   // W73b: nur ERHÖHUNGEN (`modifyAmount(+n)`) vor True Damage (Cheering Rabbit) — Senkungen/Negation gibt es hier nicht
  AFTER_DAMAGE:      'afterDamage',
  ON_HERO_KO:        'onHeroKO',
  ON_HERO_REVIVE:    'onHeroRevive',
  BEFORE_HERO_REVIVE: 'beforeHeroRevive',   // v1288: unmittelbar vor jeder Wiederbelebung, Held noch tot
  ON_CREATURE_DEATH: 'onCreatureDeath',
  // Fires specifically when a Creature is SACRIFICED — i.e. removed
  // from the board as a deliberate cost (resolveSacrificeCost), not
  // killed by damage. Sacrifices ALSO fire ON_CREATURE_DEATH normally
  // (destroyCard → onCreatureDeath); this hook layers ON TOP for cards
  // that need to distinguish "you chose to lose this Creature" from
  // any other death.
  ON_CREATURE_SACRIFICED: 'onCreatureSacrificed',
  // v679b: Feuert im STERBEZWEIG, BEVOR der Kadaver auf einen Stapel
  // gelegt und der Flug dorthin gesendet wird — und bevor
  // ON_CREATURE_DEATH laeuft. Genau ein Zweck: Karten, die den
  // Kadaver fuer sich beanspruchen wollen („statt ihn abzulegen …"),
  // muessen VOR der Ablage fragen, sonst sieht der Spieler die Karte
  // erst zum Ablagestapel fliegen und wird danach gefragt (Als Befund
  // 31.8.). Wer hier beansprucht, stempelt `_deathClaim` auf die
  // sterbende Instanz; der Tod selbst laeuft danach voellig normal
  // weiter, inklusive aller on-death-Effekte.
  ON_CREATURE_DEATH_CLAIM: 'onCreatureDeathClaim',
  // v1301: EIN Aufruf je abgeschlossenem Vorgang (Schadens-Durchgang,
  // Zerstoerung) mit ALLEN Opfern — `ctx.defeated`. Fuer passive Effekte
  // auf „one or more … are defeated" (Junshi). Siehe `_liefereNiederlagen`.
  ON_CREATURES_DEFEATED: 'onCreaturesDefeated',
  // W16b (A01-pollution-06): wie `onCreaturesDefeated`, aber für „1 or more TARGETS are defeated" — Kreaturen UND Helden desselben
  // Vorgangs in `ctx.defeated` (Helden-Einträge tragen `hero: true`, `controller`). Doom Clock.
  ON_TARGETS_DEFEATED: 'onTargetsDefeated',

  // ── Resources ──
  ON_RESOURCE_GAIN:  'onResourceGain',
  // Resource Phase, nach den Hand-Reaktionen und VOR dem Standard-Zug:
  // ein Held darf das Ziehen ersetzen (Natas), indem er `gs._skipResourceDraw`
  // setzt. ctx: { playerIdx } (Zugspieler).
  ON_RESOURCE_DRAW_REPLACE: 'onResourceDrawReplace',
  // Ein Effekt hat Karten ins eigene Deck zurueckgemischt. `count` ist
  // die Zahl DIESES Effekts, nicht der Rundensumme (Hatusbal).
  ON_SHUFFLED_BACK_TO_DECK: 'onShuffledBackToDeck',
  ON_RESOURCE_SPEND: 'onResourceSpend',
  // NACH der Buchung: der Kontostand steht dann schon auf dem neuen
  // Wert und die Anzeige ist synchronisiert. Fuer Effekte, die das
  // gerade gewonnene bzw. gezahlte Gold sofort weiterverwenden
  // (Monkee-Archetyp: gain 4+ ... you may immediately pay that Gold).
  AFTER_RESOURCE_GAIN:  'afterResourceGain',
  AFTER_RESOURCE_SPEND: 'afterResourceSpend',
  // Feuert, NACHDEM das Gold eines Spielers auf einen festen Betrag
  // GESETZT wurde (`engine.actionSetGold`) — das ist WEDER ein Gewinn
  // NOCH eine Zahlung (Als Ruling 16.8. zu "Market Crash": ein Wipe ist
  // kein "spend", also feuert AFTER_RESOURCE_SPEND dabei ausdruecklich
  // NICHT und Golden Arrows Gold-Sperre blockt ihn nicht).
  // Genau deshalb braucht es diesen dritten Traeger: zustandsbasierte
  // Gold-Regeln vom Zuschnitt "if you ever have 0 Gold" (Logan, the
  // Investment Monkee) beschreiben einen DAUERZUSTAND und muessen auch
  // nach einem Wipe greifen. Kontext: { playerIdx, before, amount,
  // delta, sourceName }.
  // BEWUSST NICHT in HOOK_DESCRIPTIONS eingetragen: das ist eine
  // Zustandsmeldung, kein Aktivierungsereignis — es soll kein
  // Reaktionsfenster oeffnen.
  AFTER_GOLD_SET:       'afterGoldSet',

  // ── Level ──
  BEFORE_LEVEL_CHANGE: 'beforeLevelChange',
  AFTER_LEVEL_CHANGE:  'afterLevelChange',

  // ── Status ──
  ON_STATUS_APPLIED:  'onStatusApplied',
  ON_STATUS_REMOVED:  'onStatusRemoved',
  BEFORE_HERO_EFFECT: 'beforeHeroEffect',  // buff add/remove, heal — cancellable

  // ── Chain-specific ──
  ON_CHAIN_START:    'onChainStart',
  ON_CHAIN_RESOLVE:  'onChainResolve',
  ON_EFFECT_NEGATED: 'onEffectNegated',
  // Natas, the Master of Hell: "Whenever you negate an opponent's card or effect".
  // ctx: { negatorOwner, negatedOwner, negatedCardName, kind: 'chain' | 'surprise', negatedByCard (Name der negierenden Karte, nur Chain) }
  // (`cardName` waere der Name des LAUSCHERS — deshalb `negatedCardName`.)
  ON_NEGATION_DEALT: 'onNegationDealt',

  // ── Creature damage (batched) ──
  BEFORE_CREATURE_DAMAGE_BATCH: 'beforeCreatureDamageBatch',
  // Flächenschlag (mindestens zwei Ziele) mit Creatures darunter: feuert EINMAL nach der Animation und VOR dem ersten Treffer, auch vor den Heroes (Cool Rescuer Monia).
  // ctx: { entries } — Schatten-Einträge aller getroffenen Creatures in der Form von `beforeCreatureDamageBatch`; der echte Stapel folgt danach.
  BEFORE_AOE_CREATURE_DAMAGE: 'beforeAoeCreatureDamage',
  BEFORE_CREATURE_AFFECTED: 'beforeCreatureAffected',
  // Quellen-Immunitaet VOR der Pool-Umbuchung (Molinda: "Creatures take no damage from this Hero's Attacks and Spells").
  // ctx: { entry } — Kopie des Schadenseintrags (Quelle in Klon-Sicht); ein Zuhoerer, dessen Effekt der Kreatur diesen Schaden nimmt, setzt `entry._quelleNegiert = true`.
  BEFORE_POOLED_CREATURE_DAMAGE: 'beforePooledCreatureDamage',
  AFTER_CREATURE_DAMAGE_BATCH:  'afterCreatureDamageBatch',
  AFTER_ALL_STATUS_DAMAGE:      'afterAllStatusDamage',

  // ── Reaction chain ──
  ON_REACTION_ACTIVATED: 'onReactionActivated',  // Fires when a reaction card is added to the chain
  ON_CARD_ACTIVATION:    'onCardActivation',      // Fires before a card's effect resolves (for reaction window)
  ON_SURPRISE_RESOLVED:  'onSurpriseResolved',    // eine Surprise hat aufgelöst: ihr Hero hat die Attack/den Spell benutzt bzw. die Creature beschworen (Hat of Madness; keine Aktion)
  ON_REACTION_RESOLVED:  'onReactionResolved',    // v1157: ein Held hat eine Reaktion gewirkt (Reaktions-Haelfte von „performs an Action")
  AFTER_SPELL_RESOLVED:  'afterSpellResolved',    // Fires after a spell/attack's onPlay completes (for Bartas, etc.)
  AFTER_POTION_USED:     'afterPotionUsed',       // Fires after a potion resolves; hookCtx.placed can be set to prevent deletion

  // ── Surprise system ──
  ON_HERO_TARGETED:      'onHeroTargeted',        // Fires after a hero is confirmed as a target (surprise window)
  ON_SURPRISE_ACTIVATED: 'onSurpriseActivated',   // Fires when a surprise card is flipped face-up
  // ★★ v1349: „uses the active effect of a Hero or Ability" (Madame
  // Guillotine). EIN Aufruf je genutztem Aktiveffekt — mit oder ohne
  // Aktionskosten. Kontext: { kind: 'hero'|'ability', playerIdx, heroIdx,
  // cardName, isActionCost }. Kostet der Effekt eine Aktion, feuert
  // ZUSAETZLICH `onAnyActionResolved`; wer beides hoert, zaehlt den
  // Vorgang einmal (Als Ruling 24.9.: Adventurousness = EIN Ausloeser).
  ON_ACTIVE_EFFECT_USED: 'onActiveEffectUsed',

  // ── Actions ──
  ON_EFFECT_COUNTED_AS_ART:  'onEffectCountedAsArt',    // W34a: ein Effekt, der als Attack/Spell ZÄHLT, wurde gezählt ({ art, playerIdx, heroIdx, heroOwner, effectName }); `ohneLimit: true` = Clash-/Duel-Schlag: „performs an Attack“, aber kein Limit-Zähler (16.12.2026) — für Karten mit eigenem Attack-/Spell-Hook-Zähler (Mirjam). W35a: feuert auch für jede gespielte Attack-KARTE (`karte: true`, `effectName` = Kartenname; doPlaySpell, Sofort-Güsse, Love Shot, Nieht) — auch inhaerente/negierte; `onActionUsed` feuert dafuer nicht. W36a: ebenso für jede gespielte Spell-KARTE (`art: 'spell'`, `karte: true`; doPlaySpell, Sofort-Güsse, Love Shot, Archibald, Taio, Chaorc Friendly Fireballer)
  ON_ACTION_USED:            'onActionUsed',            // Fires when any action is consumed (spell, creature, ability activation, etc.)
  ON_ADDITIONAL_ACTION_USED: 'onAdditionalActionUsed',  // Fires when an additional action is consumed (Necromancy summon, Slime Rancher, etc.)

  // ── Status damage modification ──
  MODIFY_POISON_DAMAGE: 'modifyPoisonDamage',  // Fires before each poison tick; hookCtx.amount can be modified

  // ── Batch draw modification ──
  BEFORE_DRAW_BATCH: 'beforeDrawBatch',  // Fires once before a batch of draws; hookCtx.amount can be modified or hookCtx.cancelled set
  // NACH einem Ziehvorgang durch einen Effekt (Hauptdeck UND Potion Deck, nie das Rundeneinkommen). Kontext: { playerIdx, deckType: 'main'|'potion', amount (gezogen), drawn: [Kartennamen], source }.
  // Bonded Companions (Mellvy: Potion-Zug, Orphy: Hand zurückmischen); Ziehen innerhalb des Hooks löst ihn erneut aus — Aufrufer müssen sich selbst begrenzen.
  AFTER_DRAW_BATCH: 'afterDrawBatch',

  // ── Ascension ──
  ON_ASCENSION: 'onAscension',  // Fires when a Hero ascends into an Ascended Hero (reaction window)
  // W55a: JEDER Formwechsel (Aufstieg `performAscension`, Abstieg `performDescend`, auch Open-Invitation-/Throne-Robber-Wege und `notAnAscension`) — Zustandsmeldung, kein Reaktionsfenster.
  // Feuert NACH der Zustandsuebertragung (Name, HP, ATK-Neuaufbau `_atkNachFormwechsel`, Instanz umgehaengt, `onAscendSetup`), VOR Animation und Aufstiegsbonus.
  // Ctx: { kind: 'ascend'|'descend', hero, heroOwner (Brettseite), controllerIdx (Kontrolleur), playerIdx (wer den Wechsel ausfuehrt), heroIdx, oldHeroName, newHeroName,
  //        oldBaseAtk / newBaseAtk (GEDRUCKTER ATK der alten / neuen Form; ohne ATK-Angabe der neuen Form = unveraendert), baseAtkReset (true: die Engine hat `hero.baseAtk`/`hero.atk` auf den
  //        gedruckten Wert + fortbestehende Buchungen NEU aufgebaut — alles, was am alten Grundwert hing (Cykyran: Base-ATK x2), ist weg und muss neu gebucht werden) }
  ON_FORM_CHANGED: 'onFormChanged',

  // ── W73c: Zusatzname (Shroomasaur) ──
  ON_BOARD_CARD_TO_HAND: 'onBoardCardToHand',  // W74c (Wendy): a card moved from a player's SIDE OF THE BOARD (Support/Ability/Surprise Zone) into a hand — by actionMoveCard AND by the special bounce paths (`handZugangSync` with `von: 'brett'`/`vonInst`: Deepsea bounce/swap …). Not for deleted/discarded cards (Ankhota). State notification, no reaction window. Context: { bewegtName (card name), bewegteKarte (instance or null), vonZone, vonSeite (board side it left), handSeite (whose hand it entered), quelleSeite (player whose effect moved it, undefined = unknown) }
  ON_NAME_CHANGED: 'onNameChanged',  // Fires when a creature gains or loses an additional name (Shroomasaur; the engine drops it at the start of the next turn). Zustandsmeldung, kein Reaktionsfenster. Karten, die ihre Wirkung am Bestand einer Namensfamilie BUCHEN (Censpartan: Schirm, Cykyran: Base-ATK x2), buchen hier neu. Context: { inst, name (neuer Zusatzname oder null), oldName }

  // ── Control changes ──
  ON_CONTROL_RETURNED: 'onControlReturned',  // Ruling 1.12.2026: temporary control ended (`_temporaereKontrolleZurueck`: turn change, puzzle status phase) — heroes and stolen creatures are back with their owner. State notification for control-dependent stamps (The Sun Sword), no reaction window. Context: { helden: [{ hero, physOwner, heroIdx, vonKontrolleur }], kreaturen: [inst] }
  ON_TAKE_CONTROL: 'onTakeControl',  // Fires when a player gains control of an opponent's target (Hero or Creature). Covers permanent transfers (Dark Gear, Diplomacy), temporary creature steals (Aligning Goals, Treacherous Crystal, Deepsea Succubus), Charme Lv3 hero steals, and Controlled Attack's hero-control mark. Context: { controllerPi, originalOwnerPi, targetType: 'hero'|'creature', targetName, targetInst?, targetHero?, heroIdx, kind: 'steal'|'transfer'|'charm'|'controlled' }

  // ── Archetype-specific (fired from cards/effects/_*-shared.js modules) ──
  ON_POLLUTION_TOKEN_REMOVED: 'onPollutionTokenRemoved',  // Fired by _pollution-shared when a Pollution Token leaves the board (Pollution Spewer, etc.)
};

// ── Status damage base values ──
const POISON_BASE_DAMAGE = 30;
const BURN_BASE_DAMAGE = 60;

// Phases (indices match the frontend phase tracker)
const PHASES = {
  START:    0,
  RESOURCE: 1,
  MAIN1:    2,
  ACTION:   3,
  MAIN2:    4,
  END:      5,
};

const PHASE_NAMES = ['START', 'RESOURCE', 'MAIN1', 'ACTION', 'MAIN2', 'END'];

// Zones where cards can exist
const ZONES = {
  HAND:     'hand',
  DECK:     'deck',
  POTION:   'potion',
  ABILITY:  'ability',
  SUPPORT:  'support',
  SURPRISE: 'surprise',
  AREA:     'area',
  DISCARD:  'discard',
  DELETED:  'deleted',
  HERO:     'hero',
  // ★ Held als Kreatur (Hulijing): die auf einem Helden liegende Kreatur — eigene Zone, damit KEINE fremde Schleife über `cardInstances` (`zone === 'support'`) sie als Kreatur in einer
  // Support Zone sieht (Zielwahlen, Opfer, Rückgaben, Kontrollwechsel …). Eingebunden wird sie bewusst und ausdrücklich (`_hero-creature-shared.js`).
  HERO_OVERLAY: 'heroOverlay',
  PERMANENT:'permanent',
  // Coolness Stack — face-up player-owned pile created by Wowhalla.
  // Cards on the Stack can be searched, played from the top, or moved
  // back to hand by dedicated "Cool" effects.
  COOLNESS_STACK: 'coolnessStack',
  // ★ 28.8.: Crestinas Vorrat — offen liegende Karten NEBEN dem
  // Spieler ("True Fairy Crestina, the Primordial Goddess"). Sie
  // sind spielbar wie Handkarten, gelten aber ausdruecklich NICHT
  // als solche: kein Handlimit, kein Ziel fuer Abwurf- oder
  // Handzugriffs-Effekte (Als Rulings 28.8.). Deshalb eine eigene
  // Zone statt einer Erweiterung von `hand` — die rund 500 Stellen,
  // die `.hand` lesen, behalten so ihre Bedeutung.
  CREATION: 'creationZone',
  // ★ 5.9.: VERDECKTE Karte unter einer anderen („Monster Nest").
  // Als Ruling: eine Kreatur, auf die eine andere gelegt wurde, ist
  // KOMPLETT vom Brett verschwunden — nicht zielbar, zaehlt nicht als
  // kontrollierte Kreatur, taucht in keiner Zaehlung auf.
  //
  // Dieselbe Ueberlegung wie bei CREATION oben: die rund 270 Stellen in
  // Engine, Server und Kartenskripten, die `zone === 'support'` lesen,
  // behalten so ihre Bedeutung, statt jede einzeln einen
  // Verdeckt-Filter zu brauchen. Nachgemessen (5.9.): JEDE
  // Slot→Instanz-Suche im Projekt filtert vorher auf die Zone, es gibt
  // also keine Stelle, die eine verdeckte Instanz doch noch findet.
  //
  // Die INSTANZ bleibt dieselbe — HP, Counter, Status und Instanz-ID
  // ueberleben das Verdecken unveraendert; `heroIdx`/`zoneSlot` merken
  // sich den Platz, auf den sie zurueckkehrt. Ein Skript, das waehrend
  // des Verdecktseins weiterlaufen soll (Aufraeumen am Zugende), traegt
  // `activeIn: ['support', 'nested']`.
  NESTED: 'nested',
};

// ═══════════════════════════════════════════
//  STATUS EFFECT REGISTRY
//  Categorizes status effects for cards like Beer.
//  Add new statuses here to auto-integrate.
// ═══════════════════════════════════════════
// Per-status optional metadata used by hero passives that need to
// categorise statuses generically (Karian's split-immunity is the
// reference consumer):
//   • paralysisLike — silences the bearer's actions / abilities until
//     it expires (frozen, stunned). Cards that "act despite paralysis"
//     filter on this flag instead of name-checking each status.
//   • dealsTickDamage + damageSourceName — the status applies a
//     periodic damage tick whose engine `actionDealDamage` source is
//     `{ name: damageSourceName }`. Cards that intercept "damage from
//     a negative status" (Karian's heal redirect, future similar
//     mirrors) read the source-name set without hard-coding 'Burn' /
//     'Poison'.
const STATUS_EFFECTS = {
  frozen:  { negative: true, cleansable: true,  label: 'Frozen',  icon: '❄️', immuneKey: 'freeze_immune', paralysisLike: true },
  stunned: { negative: true, cleansable: true,  label: 'Stunned', icon: '💫', immuneKey: 'stun_immune', paralysisLike: true },
  // `negated` is applied by effects like Dark Gear / Diplomacy / Necromancy
  // that take control of or silence a creature. It's NOT cleanseable —
  // Juice / Beer / Cure etc. should not undo the opponent's negation.
  // ★★ v1168 (Al 17.9.: „Nulls Negiert-Effekt ist nicht cleansebar und
  // nicht per Tea uebertragbar"): `negated` ist jetzt ein Status wie jeder
  // andere — heilbar und uebertragbar. Wer haerter binden will, setzt
  // `unhealable: true` an der EINZELNEN Anwendung (der Riegel, den
  // `removeHeroStatus` und `cleanseHeroStatuses` ohnehin lesen).
  negated: { negative: true, cleansable: true, label: 'Negated', icon: '⚡', immuneKey: 'negate_immune' },
  burned:  { negative: true, cleansable: true,  label: 'Burned',  icon: '🔥', immuneKey: 'burn_immune', dealsTickDamage: true, damageSourceName: 'Burn' },
  poisoned:{ negative: true, cleansable: true,  label: 'Poisoned', icon: '☠️', immuneKey: 'poison_immune', dealsTickDamage: true, damageSourceName: 'Poison' },
  // `bleeding` (v712, Als Regel 3./4.9.): boolescher Status wie Burn, „for the
  // rest of the game". KEIN Tick — der Traeger nimmt 50 Schaden NACH jeder
  // eigenen Handlung: Action (Attack/Spell/Creature, Ability oder
  // Heldeneffekt mit Action-Kosten, auch Zusatzaktionen), aktiver
  // Heldeneffekt OHNE Action-Kosten, aktiver Creature-Effekt. NICHT bei
  // Equipment, `place`, Surprises, Potions, Ascension, passiven Triggern.
  // Engine: `_processBleedAfterAction` / `_processBleedAfterCreatureEffect`.
  bleeding:{ negative: true, cleansable: true,  label: 'Bleeding', icon: '🩸', immuneKey: 'bleed_immune', damageSourceName: 'Bleed' },
  // `nulled` = Null Zone („This counts as a negative status effect"): heilbar wie jeder andere (Spielgestalter 24.12.2026).
  nulled:  { negative: true, cleansable: true,  label: 'Nulled',  icon: '🔇', immuneKey: 'null_immune' },
  // `bound` (Forbidden Zone, future restraint cards) prevents the hero
  // from performing Actions but does NOT silence their hero / ability /
  // creature effects — passive auras, ability triggers, and reactions
  // all keep firing. Distinct from Stunned which silences everything.
  // Cleansable like Stunned.
  bound:   { negative: true, cleansable: true,  label: 'Bound',   icon: '⛓️', immuneKey: 'bound_immune' },
  // `blinded` (Smoke Vial, future Blinded sources): „Cannot choose a target the opponent controls with Attacks, Spells or effects." (Spielgestalter-Entscheidung 16.11.2026.)
  // Gilt fuer ALLE Effekte des Traegers (Attacks, Spells, Reaktionen, Surprises, Helden-, Ability-, Kreatur-, Ausruestungs-Effekte): Picker-Filter `engine.markiereBlindGesperrte`
  // (gegnerische Ziele ausgegraut), Spielbarkeit/Aktivierbarkeit `engine.blindedEffektGesperrt` (gesperrt nur, wenn der Effekt keinen legalen EIGENEN Kandidaten hat).
  // Effekte ohne Zielwahl und Platzierungen ignorieren Blinded. Cleansable like Stunned.
  blinded: { negative: true, cleansable: true,  label: 'Blinded', icon: '👁️', immuneKey: 'blind_immune', blocksTargeting: true },
  // ★ v1059 (Als Befund 14.9.): ZWEITE Blendungs-Art mit anderer
  // Endbedingung — „until the next time it takes damage" („Trunk Sand")
  // statt Smoke Vials Rundenende. Bewusst ein EIGENER Status und keine
  // Variante von `blinded`:
  //   • ein Statusobjekt kann nur EINE Endbedingung tragen, die zweite
  //     Anwendung haette die erste ueberschrieben;
  //   • und welche laenger haelt, ist nie vorher klar — Al ausdruecklich:
  //     „theoretisch koennen auch beide Blinds gleichzeitig anliegen".
  // Beide wirken identisch; wer „ist geblendet?" fragt, benutzt
  // `BLIND_STATUSES` bzw. `engine._isHeroBlinded` / `_isCreatureBlinded`.
  blinded_hit: { negative: true, cleansable: true, label: 'Blinded', icon: '👁️', immuneKey: 'blind_immune', blocksTargeting: true },
  // `webbed` — applied by Crimson Web. Silences the bearer exactly like
  // Stunned ("cannot act and its Abilities are negated"), but PERMANENT
  // by default (never auto-expires at turn end) and removed only by
  // cleansing or the attached card's own "discard 1 to untangle"
  // active. Engine gates that filter on `stunned` also honour
  // `webbed` as a parallel paralysis-like silence.
  webbed:  { negative: true, cleansable: true,  label: 'Webbed',  icon: '🕸️', immuneKey: 'web_immune', paralysisLike: true },
  // `magic_silenced` — applied by Anti Magic Zone, future Spell-suppression
  // effects. Asymmetric by target type:
  //   • Heroes: cannot cast Spells. Attacks, Abilities, Hero effects,
  //     activated artifacts/equipment all still work — only Spell plays
  //     are gated (in `validateActionPlay`'s Spell branch).
  //   • Creatures: full effect silence — engine's `runHooks` creature-
  //     status filter treats this exactly like `negated` / `nulled`, so
  //     every passive / triggered effect is suppressed.
  // Cleansable (Juice, Beer, Cure, etc.). Stunned-class silencer applied
  // PER TARGET — when applied by Anti Magic Zone, it lands on every
  // alive Hero + face-up Creature individually, so each can be cleansed
  // independently. New Creatures summoned during the AMZ window
  // auto-receive the status (handled engine-side in `actionPlaceCreature`).
  magic_silenced: { negative: true, cleansable: true, label: 'Magic Silenced', icon: '🔕', immuneKey: 'magic_silence_immune' },
  // `frightened` (v879, Howling in the Night): der HELD kann keine
  // Spells mehr einsetzen. Attacks, Creatures, Abilities, Heldeneffekte
  // und Artefakte bleiben frei — funktional dieselbe Schranke wie
  // `magic_silenced`, aber ein EIGENER Status: andere Quelle, andere
  // Dauer („bis zum Beginn deines naechsten Zuges"), eigenes Abzeichen,
  // und im Puzzle-Editor getrennt setzbar. Der Kartentext sagt
  // ausdruecklich „This counts as a negative status effect" — also
  // negativ und heilbar wie Stunned.
  frightened: { negative: true, cleansable: true, label: 'Frightened', icon: '😱', immuneKey: 'frighten_immune' },
  // `active_locked` (W14b, Q152, Unwanted Audience; Al: „NUR aktive Effekte, passive Komponenten bleiben unberührt!"): eine KREATUR kann
  // ihren AKTIVEN Effekt nicht aktivieren. Anders als `negated` ruht nichts anderes — Passive, Trigger und Reaktionen laufen weiter.
  // Gelesen von `engine.isCreatureActiveEffectLocked` (Aktivierungs-Tor, Angebotsliste, CPU, Grimoire/Kohta-Wiederholung).
  active_locked: { negative: true, cleansable: true, label: 'Active Effects Locked', icon: '🎭', immuneKey: 'negate_immune' },
  // `berserked` — applied by Berserk Attachment Spell. The bearer:
  //   • cannot cast Spells (gated in `validateActionPlay`'s Spell branch),
  //   • cannot summon Creatures (gated in `validateActionPlay`'s Creature branch),
  //   • gains a once-per-turn free additional Attack — the engine's
  //     `validateActionPlay` / `getValidationContext` see the status and
  //     force `isInherentAction = true` on Attacks until the charge is
  //     spent (tracked on `hero._berserkChargeUsedTurn`),
  //   • is capped at 2 Attacks per turn (gated in validateActionPlay).
  // Cleansable (Juice, Beer, Cure, etc.). The Berserk Attachment Spell
  // routes ALL attached copies to their original owners' discard piles
  // when the status is cleansed (its `onStatusRemoved` hook).
  berserked: { negative: true, cleansable: true, label: 'Berserked', icon: '😡', immuneKey: 'berserk_immune' },
  // `ordered` (23.10., „The Master's Orders"): der Held steht unter dem Befehl des Anhaengers — der darf in seinen Zuegen mit ihm handeln, als gehoerte er ihm (zeitweise Uebernahme am
  // Zugbeginn, siehe the-master-s-orders.js). Der Status ist der Schalter und die Heilbarkeit der Karte („treated as a negative status effect"): geheilt (Juice, Beer, Cure …) faellt jede
  // Orders-Kopie am Helden in die Ablage ihres Besitzers.
  ordered: { negative: true, cleansable: true, label: 'Under Orders', icon: '📜', immuneKey: 'orders_immune' },
  // `polymorphed` (24.10., „Polymorph"): der Held kann keine Spells wirken (dieselben Sperr-Stellen wie `magic_silenced`/`frightened`: `validateActionPlay`, Hand-Grau, Reaktions-/Surprise-Wirker,
  // `heroKannZaubern`), bekommt aber +100 ATK (gebucht ueber die Karteninstanz, `actionSetAtkGrant`). Der Kartentext sagt ausdruecklich „This is treated as a negative status effect" — negativ und heilbar:
  // geheilt (Juice, Beer, Cure …) faellt Polymorph in die Ablage seines Besitzers (`anhaengselStatusHooks`, `heilenWirftAb`) und der ATK-Bonus verschwindet mit.
  polymorphed: { negative: true, cleansable: true, label: 'Polymorphed', icon: '🐱', immuneKey: 'polymorph_immune' },
  // `shrunk` (24.10., „Shrink"): Schaden, den der Held mit Attacks macht, wird 1; Schaden, den er von Attacks erleidet, wird verdoppelt (Haken in shrink.js). Der Kartentext sagt ausdruecklich „This is treated
  // as a negative status effect" — negativ und heilbar: geheilt (Juice, Beer, Cure …) faellt Shrink in die Ablage seines Besitzers (`anhaengselStatusHooks`, `heilenWirftAb`).
  shrunk: { negative: true, cleansable: true, label: 'Shrunk', icon: '🤏', immuneKey: 'shrink_immune' },
  // `androphobia` ("Androphobia"): der Held kann keine ANDEREN Helden mit Attacks, Spells, Effekten oder Abilities als Ziel waehlen (Picker-Filter `engine.markiereAndroGesperrte`, wie Blinded). Der Kartentext sagt
  // ausdruecklich „This counts as a negative status effect" — negativ und heilbar: geheilt (Juice, Beer, Cure …) faellt die Karte in die Ablage ihres Besitzers (`anhaengselStatusHooks`, `heilenWirftAb`).
  androphobia: { negative: true, cleansable: true, label: 'Androphobia', icon: '🚫', immuneKey: 'androphobia_immune' },
  // `pranked` (24.10., „Nasty Prank"): der Held darf einzelne Attacks/Spells NAMENTLICH nicht mehr ausführen. Ein Statuseintrag je Held; `names` = { [Kartenname]: { expiresAtTurn, expiresForPlayer,
  // permanent, by } } — jeder Name läuft für sich ab (bis zum Ende des nächsten Zuges des Gegners bzw. für den Rest des Spiels, wenn der Nutzer Magic Arts ≥ 1 hat). Sperren: `engine.heroPranked(hero, name)`
  // in `validateActionPlay`, den Hand-Grau-Schleifen und im Reaktions-/Surprise-Gate. Negativ und heilbar („This counts as a negative status effect"): geheilt fallen alle Namen weg.
  pranked: { negative: true, cleansable: true, label: 'Pranked', icon: '🤡', immuneKey: 'prank_immune' },
  // `cursed` — applied by Curse Attachment Spell. The bearer's
  // Attack stat is suppressed to 0 while attached: the engine's
  // `actionGrantAtk` / `actionRevokeAtk` / `grantTempHeroAtk` /
  // temp-atk-expiry sweep all detect the status and route ATK
  // mutations to a hidden `hero._cursedAtkSuppressed` accumulator
  // instead of `hero.atk`, which is forced to 0 for the duration.
  // On cleanse (Juice / Beer / Cure / anything `_viaCleanse`), the
  // Curse card module restores `hero.atk` from the accumulator and
  // discards all Curse attachments to their original owners' piles.
  cursed:    { negative: true, cleansable: true, label: 'Cursed',    icon: '🧿', immuneKey: 'curse_immune' },
  // `aged` (v1143) — angelegt von „Forbidden Curse of Aging" und
  // AUSSCHLIESSLICH an diese Karte gebunden (`attachmentStatus`). Der
  // Status ist der Schalter ihrer drei Wirkungen: Heilsperre, Sperre der
  // UEBRIGEN Status, Negierung von „Charme" (`_attachmentStatusHaelt`).
  // Heilbar wie Cursed; wird er entfernt, faellt die Karte in die Ablage
  // ihres urspruenglichen Besitzers. Die Sperre der uebrigen Status
  // nimmt ihn selbst aus („its OTHER status effects").
  aged:      { negative: true, cleansable: true, label: 'Aged',      icon: '⏳', immuneKey: 'aged_immune' },
  // `mind_controlled` (23.10.) — angelegt von „Mind Control" und AUSSCHLIESSLICH an diese Karte gebunden (`attachmentStatus`): „This is treated as a negative status effect."
  // Der Status ist der Griff für Heilen/Übertragen: wird er entfernt (Cure, Beer, Juice …), fällt die Karte in die Ablage ihres Besitzers und mit ihr die dauerhafte Kontrolle über den
  // Wirtshelden (`cards/effects/mind-control.js`, `onCardLeaveZone`). Heilbar wie Cursed.
  mind_controlled: { negative: true, cleansable: true, label: 'Mind Controlled', icon: '🧠', immuneKey: 'mind_control_immune' },
  // `soul_transmitted` (v1330, „Soul Transmigration Ritual"): Debuff am
  // wiederbelebten Helden. NICHT ENTFERNBAR (`unremovable` — gilt fuer
  // jede Entfernung, auch fuer Eintraege ohne `unhealable`, etwa aus dem
  // Puzzle-Editor) und nicht heil- oder uebertragbar. Seine Wirkung ist
  // der Loesch-Ersatz beim naechsten Besiegen (`deletesHeroOnDefeat`,
  // gelesen von `_runHeroDefeatSequence`): Held, Ability-Zonen und alle
  // Nicht-Creatures der Support Zones werden geloescht.
  soul_transmitted: { negative: true, cleansable: false, unremovable: true, label: 'Soul Transmitted', icon: '🕯️',
    deletesHeroOnDefeat: { supportPile: 'deleted' },
    // Karte fuer den Auftritt, wenn die Anwendung keine `source` traegt
    // (Puzzle-Editor).
    defaultSource: 'Soul Transmigration Ritual' },
  immune:  { negative: false, label: 'Immune',  icon: '🛡️' },
  shielded:{ negative: false, label: 'Shielded', icon: '✨' },
  // Storm Piano (v628): verhindert jeden normalen Schaden bis zum Ende des naechsten eigenen Zuges.
  // ★ v1341: `blocksDamage` — der Schadenspfad fragt das Flag, nicht mehr den Namen.
  damage_proof: { negative: false, label: 'Damage-proof', icon: '🛡️', blocksDamage: true },
  // Cheat Chair (v1341): „any damage that Hero would take for the rest of
  // the turn becomes 0" — eigener Status mit eigenem Abzeichen (Als
  // Vorgabe 24.9.). `endsAtTurnEnd`: endet am Ende GENAU des Zuges, in
  // dem er entstand (`armedTurn`), egal wessen Zug das ist.
  cheat_chair_guard: { negative: false, label: 'Cheat Chair', icon: '🪑', blocksDamage: true, endsAtTurnEnd: true },
};

function getNegativeStatuses() {
  return Object.entries(STATUS_EFFECTS).filter(([, v]) => v.negative).map(([k]) => k);
}

/** Negative statuses that healing/cleanse cards (Juice, Beer, Cure, etc.)
 *  are allowed to remove (nicht: Einträge mit `cleansable: false`). */
function getCleansableStatuses() {
  return Object.entries(STATUS_EFFECTS).filter(([, v]) => v.negative && v.cleansable !== false).map(([k]) => k);
}

/** Negative statuses whose "silences the hero" gate fires. Karian's
 *  pretend-paralysed flow filters on this rather than name-checking
 *  frozen / stunned, so a future paralysis-like status only needs
 *  `paralysisLike: true` in its STATUS_EFFECTS entry to opt in. */
function getParalysisStatuses() {
  return Object.entries(STATUS_EFFECTS).filter(([, v]) => v.negative && v.paralysisLike).map(([k]) => k);
}

/** Negative statuses that block targeted Attacks / Spells / effects.
 *  Currently just `blinded`, but future "blind-like" statuses can opt
 *  in with `blocksTargeting: true` and the engine's targeting gates
 *  will pick them up automatically. */
function getTargetingBlockingStatuses() {
  return Object.entries(STATUS_EFFECTS).filter(([, v]) => v.negative && v.blocksTargeting).map(([k]) => k);
}

/** Engine `actionDealDamage` source-name strings for every status that
 *  ticks damage. Cards intercepting "damage from a negative status"
 *  (Karian's redirect-to-heal) consume this set so adding a new
 *  damaging status only requires `dealsTickDamage: true` +
 *  `damageSourceName: '<EngineSourceName>'` in STATUS_EFFECTS. */
function getStatusDamageSourceNames() {
  return Object.entries(STATUS_EFFECTS)
    .filter(([, v]) => v.negative && v.dealsTickDamage && v.damageSourceName)
    .map(([, v]) => v.damageSourceName);
}

// ═══════════════════════════════════════════
//  BUFF EFFECT REGISTRY
//  Positive effects displayed as buff icons.
//  Add new buffs here to auto-integrate with
//  the buff display column and damage modifiers.
// ═══════════════════════════════════════════
const BUFF_EFFECTS = {
  cloudy: { label: 'Cloudy', icon: '☁️', tooltip: 'Takes half damage from all sources!', damageMultiplier: 0.5 },
  submerged: { label: 'Submerged', icon: '🌊', tooltip: 'Unaffected by all cards and effects while other possible targets exist!' },
  negative_status_immune: { label: 'Cool', icon: '😎', tooltip: 'Immune to all negative status effects!' },
  medusa_petrified: { label: 'Petrified', icon: '🗿', tooltip: 'Takes 0 damage from all sources! (Medusa\'s Curse)', damageMultiplier: 0, faelltMit: 'stunned' },
  golden_wings: { label: 'Golden Wings', icon: '🪽', tooltip: 'Golden Wings: Fully immune to all opponent effects for the rest of this turn.' },
  anti_magic_enchanted: { label: 'Anti Magic Enchantment', icon: '🛡️', tooltip: 'Anti Magic Enchantment: Once per turn, the controlling player may negate the effects of a Spell that hits this Artifact\'s equipped Hero.' },
  // Elixir of Cold — for the rest of this turn, anything this Hero hits
  // with an Attack or Spell becomes Frozen for 1 turn.
  cold_strike: { label: 'Cold Strike', icon: '❄️', tooltip: "This Hero's Attacks and Spells Freeze each target they hit for 1 turn. Wears off at the end of this turn." },
  // Elixir of Strength — primed +150 unstoppable damage on the Hero's
  // next single-target Attack. Persists across turns until consumed.
  empowered_strike: { label: 'Empowered Strike', icon: '💪', tooltip: "The next time this Hero hits exactly 1 target with an Attack, that Attack's damage is increased by 150 and cannot be reduced or negated." },
  // Unreasonable Anger (24.10.): jeder Schaden, den der Held an EINEM einzelnen Ziel verursacht, +100 — bis zum Ende des nächsten Zuges des Wirkers (Engine `_applyAngerBonusIfApplicable`).
  unreasonable_anger: { label: 'Unreasonable Anger', icon: '💢', tooltip: 'The next damage this Hero deals to a single target during its controller\'s next turn is increased by 100.' },
  // String of Fine — target takes 0 damage from any source for the
  // duration of the buff. `damageMultiplier: 0` is read by the
  // engine's standard buff-multiplier pass on hero & creature damage,
  // so any damage that goes through `actionDealDamage` is zeroed.
  // True damage (`actionDealTrueDamage` — Acid Vial, Rockfall, etc.)
  // bypasses this multiplier by design, matching the card text.
  damage_immune: { label: 'Damage Immune', icon: '💠', tooltip: 'Takes no damage from any sources.', damageMultiplier: 0 },
  // Disruption Ray — target takes DOUBLE damage from every source for
  // the duration of the buff. `damageMultiplier: 2` is read by the
  // engine's standard buff-multiplier pass on both hero & creature
  // damage (≥1 multipliers apply even through a `cannotBeReduced`
  // lock). True damage (`actionDealTrueDamage`) bypasses the
  // multiplier pass by design, same as Cloudy / Damage Immune.
  // `debuff: true` (v1388): schaedlicher Buff-Eintrag — zaehlt fuer „Plague
  // Spreader" (SC) neben den negativen Status. Neue schaedliche Buffs hier
  // ebenso markieren.
  disrupted: { label: 'Disrupted', icon: '☢️', tooltip: 'Disrupted: Takes double damage from all sources.', damageMultiplier: 2, debuff: true },
  // Anti Magic — the equipped Hero cannot be targeted by other Spells
  // up to and including the buff's `level` (per-instance data set at
  // attach time, sourced from the caster's Support Magic level when
  // Anti Magic resolved). Frontend uses a function-form tooltip that
  // reads the per-instance `level`. The targeting block lives in the
  // engine's `promptDamageTarget` / `promptMultiTarget` filters,
  // exempting Spells whose script opts out via `bypassesMagicImmune:
  // true` (Anti Magic itself, so a new copy can replace an old one).
  magic_immune: { label: 'Magic Immune', icon: '🛡️' },
};

// ═══════════════════════════════════════════
//  CARD TYPE HELPER
//  Supports multi-type cards where cardType
//  is slash-delimited (e.g. "Creature/Token").
//  Use instead of raw cd.cardType === 'X' checks.
// ═══════════════════════════════════════════

/**
 * Support Zones eines Helden, in denen eine CREATURE liegen darf: die drei Basiszonen und dazu die Zusatzzonen von „Flying Island in the Sky" (Plätze ab 3, „can only be
 * occupied by Creatures"). Jede eigene Schleife, die einen Platz für eine Creature (auch Creature-Token) sucht oder Creatures zählt, läuft bis `kreaturZonenZahl(zonen)` bzw.
 * über `kreaturPlaetze(zonen)`; Ausrüstung, Attachments und Nicht-Creature-Tokens bleiben in den Grundzonen (`grundZonen`).
 * @param {Array} zonen `supportZones[heroIdx]` der Brettseite (darf fehlen)
 */
function kreaturZonenZahl(zonen) { return Math.max(3, zonen?.length || 0); }
/**
 * Support Zones, die ALLES aufnehmen (Creatures, Ausrüstung, Attachments, Nicht-Creature-Tokens): die drei Basiszonen und dazu vollwertige Zusatzzonen („The user gains … additional Support
 * Zones": Declare the Winner). Sie liegen gleich hinter den Basiszonen, erst danach kommen die nur für Creatures (Gigalopolis, Flying Island in the Sky). Nie `< 3` schreiben.
 * @param {object} ps Spieler der Brettseite
 */
function grundZonen(ps, heroIdx) { return 3 + (ps?._vollZonen?.[heroIdx] || 0); }
function kreaturPlaetze(zonen) { return Array.from({ length: kreaturZonenZahl(zonen) }, (_, i) => i); }

/**
 * Check if a card has a specific type.
 * Handles single types ("Creature") and multi-types ("Creature/Token").
 * @param {object} cd - Card data object (from cards.json)
 * @param {string} type - Type to check for (e.g. 'Creature', 'Token', 'Artifact')
 * @returns {boolean}
 */
/**
 * Gehoert die Karte zu diesem Archetyp? Neben `archetype` zaehlt das optionale ZWEITE Feld `archetype2` (Dragsparov, the King of Dragons: Chess + Dream Landers).
 * Neue Archetyp-Abfragen gehen hierueber statt ueber `cd.archetype === '…'`.
 */
function hasArchetype(cd, name) {
  return !!cd && (cd.archetype === name || cd.archetype2 === name);
}

/** Namen der OFFENEN Support-Karten eines Helden (flach): verdeckte Karten (Rha'Bi, Bakhm) haben keine Identität — `engine.platzVerdeckt`. */
function offeneSupportNamen(gs, seite, heroIdx, engine = gs?._engineRef) {
  if (engine?.offeneSupportNamen) return engine.offeneSupportNamen(seite, heroIdx);
  return (gs?.players?.[seite]?.supportZones?.[heroIdx] || []).flatMap(slot => slot || []);
}

function hasCardType(cd, type) {
  if (!cd?.cardType) return false;
  if (cd.cardType === type) return true; // Fast path for single-type cards
  if (cd.cardType.split('/').some(t => t.trim() === type)) return true;
  // Also check subtype (e.g. Token with subtype 'Creature' counts as Creature)
  if (cd.subtype && cd.subtype.split('/').some(t => t.trim() === type)) return true;
  return false;
}

/**
 * Gehoert die Karte dieser Zauberschule an?
 *
 * ALS RULING (16.8., verbindlich): eine Karte, die "zum Teil"
 * Support Magic ist, ZAEHLT als Support Magic — Friendship sperrt sie.
 * Allgemein: eine Doppelschul-Karte gehoert BEIDEN Schulen an, so wie
 * es die Level-Deckung (`schools.push(s1); schools.push(s2)`) und rund
 * zwanzig Kartenskripte (Holy Cheese, Angry Cheese, Taio, Demon's
 * Gate …) seit jeher handhaben.
 *
 * WARUM ES EINEN HELFER BRAUCHT: seit der Regel "Doppelschulen stehen
 * ALPHABETISCH" (Als Regel 11.8.) ist die Reihenfolge kein Design mehr,
 * sondern Sortierung. "Support Magic" sortiert hinter alle anderen
 * fuenf Schulen — es landet also bei JEDER Doppelschul-Karte in
 * `spellSchool2`. Ein `cd.spellSchool1 === 'Support Magic'` uebersieht
 * damit systematisch alle sechs solchen Spells (Dangerous Knowledge,
 * Energy Drain, Holy Selection, Sacrifice to Divinity, The Light
 * Brigade Marches, Spectral Armor). Genau so war es an zehn Stellen.
 *
 * Fuer JEDE kuenftige Schulabfrage diesen Helfer nehmen, nie ein
 * Feld einzeln vergleichen.
 *
 * @param {object} cd     Kartendaten aus cards.json
 * @param {string} school z.B. 'Support Magic'
 * @returns {boolean}
 */
function hasSpellSchool(cd, school) {
  if (!cd || !school) return false;
  return cd.spellSchool1 === school || cd.spellSchool2 === school;
}

/**
 * ★ „SPELL SCHOOL ABILITY" — DIE FUENF (Als Vorgabe 12.9., verbindlich)
 *
 * Genau diese fuenf Ability-Karten sind Zauberschulen. Fighting ist
 * KEINE (das Regelheft nennt sie ausdruecklich „die einzige
 * Nicht-Zauberschule"), und die reinen Nutz-Abilities (Adventurousness,
 * Luck, Wisdom, Performance …) sind es auch nicht — Performance zaehlt
 * beim LEVEL als Joker mit, ist aber selbst keine Schule.
 *
 * Jede Karte, deren Text „Spell School Ability" sagt, liest diese Liste
 * — nie eine eigene. Cosmic Skeleton nimmt sie ohne Summoning Magic
 * („except Summoning Magic"), Sarcophagus of Sealed Magic komplett.
 */
const SPELL_SCHOOL_ABILITIES = [
  'Decay Magic', 'Destruction Magic', 'Magic Arts', 'Summoning Magic', 'Support Magic',
];

/**
 * Welche Zauberschul-Abilities liegen an DIESEM Helden? Gibt die Namen
 * zurueck (je Zone der Stapelname, also `slot[0]`), ohne Wiederholung.
 *
 * @param {Array<Array<string>>} abZones Ability-Stapel EINES Helden: `engine.abilityStapelNamen(seite, hi)` (samt Support Zones, Xal), nie `abilityZones` roh
 * @param {Array<string>} [erlaubt] Teilmenge; Standard sind alle fuenf
 */
function spellSchoolAbilitiesOn(abZones, erlaubt = SPELL_SCHOOL_ABILITIES) {
  const raus = new Set();
  for (const slot of (abZones || [])) {
    if (!slot || slot.length === 0) continue;
    if (erlaubt.includes(slot[0])) raus.add(slot[0]);
  }
  return [...raus];
}

/**
 * "Artifact-Creature" hybrid: a card whose cardType is `Artifact` AND whose
 * subtype contains `Creature` (Pollution Spewer is the reference implementation).
 * Plays like an Artifact — pays gold, goes to a Support Zone during Main
 * Phase, no Action cost, no spell school / level / hero-state requirements.
 * Once on the board it functions as a Creature — has HP, takes creature
 * damage, dies when HP hits 0, targetable by effects that hit Creatures.
 *
 * Its level is intentionally `null`. Effects that scale off a Creature's
 * level (Dark Gear, etc.) should treat Artifact-Creatures as "level-less"
 * and exclude them from their target pool — use `hasNumericCreatureLevel`
 * below.
 */
function isArtifactCreature(cd) {
  if (!cd) return false;
  return cd.cardType === 'Artifact' && hasCardType(cd, 'Creature');
}

/**
 * Ist diese Karte in einem STAPEL (Hand, Deck, Ablage, Loeschstapel, Side
 * Deck) eine Creature — fuer SUCHEN, ZAEHLEN und ZEIGEN?
 *
 * ★ Artifact Creatures zaehlen hier mit (Als Ruling 9.10.; das Ruling vom
 * 17.8. „ausserhalb des Bretts nur Artifact" ist fuer diese Fragen
 * aufgehoben): Powder Keg, Pollution Spewer und die fuenf Debt-O-Trons
 * werden von Cute Cheese & Co. gefunden und zaehlen bei „je Creature in
 * deinem Ablagestapel" mit.
 *
 * ★ BESCHWOEREN und PLATZIEREN ist etwas anderes: dafuer nimm
 * `isSummonablePileCreature`. Artifact Creatures haben feste
 * Beschwoerungsbedingungen (Gold, Kreditrahmen, Gegnerseite …), die ein
 * fremder Effekt nicht umgehen darf — die zentralen Riegel in
 * `summonCreatureWithHooks` / `actionPlaceCreature` weisen sie ab
 * (`artifact_creature_summon_blocked` / `_place_blocked`), nur der eigene
 * Spielweg der Karte (`opts.selfPlacement`) darf sie setzen.
 *
 * Merkhilfe fuer den Unterschied zu `hasCardType`: das fragt „was steht
 * auf der Karte?", dies fragt „ist sie DORT, wo sie liegt, eine Creature?".
 * Creature-TOKEN waren nie betroffen: sie sind keine Artifacts.
 */
function isPileCreature(cd) {
  if (!cd) return false;
  return hasCardType(cd, 'Creature');
}

/**
 * Surprise-Creature (Water Golem, Cybugs, Jumper Spider …). Spielgestalter 24.12.2026: „Die können NUR verdeckt gesetzt und aus ihrer verdeckten Lage heraus beschworen werden.“
 * Kein Handspiel (auch nicht als Zusatzaktion) und kein fremder Effekt („summon" wie „place") bringt sie aus Hand, Deck, Ablage oder
 * Löschstapel OFFEN aufs Feld. Erlaubt: verdeckt setzen, die Aktivierung (`_activateSurprise`), eine verdeckt eingelagerte Ushabti-Kreatur und die Rückkehr
 * einer besiegten Kreatur („revive"/Extra Life: dieselbe Kreatur bleibt, `{ wiederbelebung: true }`). Bewegungen auf dem Brett sind keine Beschwörung.
 */
function istSurpriseKreatur(cd) {
  return !!cd && cd.cardType === 'Creature' && String(cd.subtype || '').toLowerCase().split('/').some(t => t.trim() === 'surprise');
}

/**
 * Creature im Stapel, die ein FREMDER Effekt auf die EIGENE Brettseite
 * beschwoeren oder platzieren darf: `isPileCreature`, aber ohne Artifact
 * Creatures (feste Beschwoerungsbedingungen, s. dort) und ohne Karten mit
 * `placesOnOpponentBoard` (Powder Keg darf nie auf die eigene Seite).
 * Fuer jeden Pool, aus dem ein Effekt etwas aufs Brett legt —
 * Beschwoerungen, Wiederbelebungen, Platzierungen. Wer nur sucht oder
 * zaehlt, nimmt `isPileCreature`.
 */
function isSummonablePileCreature(cd, cardName) {
  return isPileCreature(cd)
    && !istSurpriseKreatur(cd)
    && !isArtifactCreature(cd)
    && isOwnSideSummonableCreature(cd, cardName);
}

/**
 * Für Erhöhungen, Halbierungen und Sperren in der Schadens-Hook-Runde (`x` = ctx oder Creature-Eintrag): kommt hier noch Schaden an? Nie `amount > 0` fragen — der Betrag ist schon um die
 * festen Abzüge früherer Zuhörer gesenkt (Tempeste −100); wer dann aussteigt, macht das Ergebnis von der Reihenfolge der Zuhörer abhängig („Punkt vor Strich").
 */
const schadenKommt = (x) => (typeof x?.trifft === 'boolean' ? x.trifft : x?.amount > 0);

/**
 * A Creature has a "numeric level" when its `level` field is a finite,
 * non-negative number. Regular Creatures have levels 0..5 (Lv0 is a real,
 * common category — Aggressive Town Guard, Pure Advantage Camel,
 * Stellin, all Slimes, all Guardian Beasts, the Spirits, etc.); only
 * Artifact-Creatures (Pollution Spewer and similar) have `level: null`.
 * Effects that need to scale / gate by level use this to exclude
 * truly level-less targets.
 *
 * Callers that scale a cost by `level` (e.g. Dark Gear's cost = level ×
 * BASE_COST) get a 0 cost for Lv0 Creatures, which is the intended
 * behaviour — stealing a Lv0 body is free.
 */
function hasNumericCreatureLevel(cd) {
  if (!cd) return false;
  return typeof cd.level === 'number' && cd.level >= 0;   // stufe-ok: Kreatur: hat sie eine Stufe?
}

/**
 * Whether a creature's effects are currently negated.
 * "Negated" (Dark Gear / Necromancy / Diplomacy) and "Nulled" (Null Zone)
 * are distinct status keys but both gate a creature's effects identically —
 * any code checking "can this creature's effects fire?" must treat them the
 * same. Centralize the OR here so new negation-like statuses can be added
 * in one place.
 */
function isCreatureNegated(inst) {
  const c = inst?.counters;
  return !!(c?.negated || c?.nulled);
}

/**
 * Resolve the live Creature CardInstance that a damage SOURCE
 * represents, or `null` when the source is a Hero (Spell/Attack) or no
 * matching live creature is on the board.
 *
 * Single source of truth for "retaliation/recoil should hit the
 * attacking Creature itself, not its host Hero" — shared by Fireshield,
 * Booby Trap, and any future retaliation card so the routing never
 * diverges again. Handles EVERY source shape the damage / surprise
 * pipelines produce:
 *   • a real CardInstance (legacy direct shape — has `.zone` / `.id`),
 *   • the `{ ..., cardInstance }` wrapper (creature-effect scripts and
 *     the engine surprise-window `sourceInfo`),
 *   • the MINIMAL `{ name, owner, heroIdx }` wrapper many generic
 *     creature-damage helpers pass (NO `.zone`, NO `.cardInstance`).
 * Card names are unique → exactly one card type, so the card DB tells
 * us whether `source.name` is a Creature; we then locate its live
 * support-zone instance (re-resolved by id so a stale snapshot never
 * lands the hit on the wrong target).
 */
/**
 * Welche Instanz steht hinter einem Quell-Literal `{ name, owner, heroIdx }`? Die Engine stempelt es beim Schaden mit der Creature, deren Effekt gerade läuft (`_quelleStempeln`).
 * `null` = kein (passender) Stempel; `{ id, inst }`: `inst` fehlt, wenn genau diese Kopie das Brett verlassen hat.
 */
function quellStempel(engine, source) {
  const st = source?._quellInst || source?.cardInstance?._quellInst;
  if (!st || st.name !== (source.cardInstance?.name || source.name)) return null;   // umbenannte Kopie der Quelle (Spiegel, Rückstoß): nicht mehr diese Creature
  return { id: st.id, inst: engine.cardInstances.find(c => c.id === st.id) || null };
}
/** Kartendaten einer Quelle; eine Instanz mit eigener Identität (Biomancy Token, Puppen) zählt als das, was sie auf dem Brett ist. */
function quellDaten(engine, source) {
  const inst = source.cardInstance || source;
  if (inst.zone === 'support' && inst.counters?._cardDataOverride) return inst.counters._cardDataOverride;
  const name = source.cardInstance?.name || source.name;
  return name ? engine._getCardDB()[name] || null : null;
}

function resolveSourceCreature(engine, source) {
  if (!source || !engine) return null;
  const cardDB = engine._getCardDB();
  const aliveSupport = (inst) => {
    if (!inst || inst.zone !== 'support') return null;
    // Befund 14.12.2026 (Flaming Dragonegg / Booby Trap): eine Creature, deren Abgang schon feststeht, ist KEIN Angreifer mehr. Ihre
    // Todes-Hooks laufen absichtlich, solange die Instanz noch getrackt ist und `zone === 'support'` liest (`actionMoveCard`) — bei
    // Opfer/Zerstörung sogar mit vollen HP. Wählt ihr Todeseffekt ein Ziel, durfte der Gegner deshalb Booby Trap & Co. gegen eine
    // Karte aktivieren, die regeltechnisch schon in der Ablage liegt. `kreaturImAbgang` (Engine) kennt Todesstempel und Opferzahlung.
    if (inst._deathResolved) return null;
    if (typeof engine.kreaturImAbgang === 'function' && engine.kreaturImAbgang(inst)) return null;
    // Clone hat keine eigenen HP (geteilter HP-Vorrat): es gelten die seines Heroes. Puppets sind keine Creatures und bleiben außen vor.
    const hp = hasCardType(cardDB[inst.name] || {}, 'Creature') && typeof engine.creatureCurrentHp === 'function'
      ? engine.creatureCurrentHp(inst) : (inst.counters?.currentHp ?? cardDB[inst.name]?.hp ?? 0);
    return hp > 0 ? inst : null;
  };

  // Creature-caster annotation: when a Spell is being cast BY a
  // Creature (Demon's Gate sets `gs._spellCasterCreature`, the engine
  // annotates the source with `_creatureCasterForSource`), retaliation
  // routing must hit that Creature rather than the Spell's host Hero.
  // The annotation may sit on the source directly OR on its
  // `cardInstance` field (the engine's surprise pipeline wraps the
  // annotated source in `{ cardName, cardInstance: source, … }`).
  // Re-resolve the live instance by id so a stale snapshot can't land
  // the hit on a wrong target.
  const ccc = source._creatureCasterForSource || source.cardInstance?._creatureCasterForSource;
  if (ccc?.id != null) {
    const byId = engine.cardInstances.find(c => c.id === ccc.id);
    return aliveSupport(byId);
  }

  // AUTHORITATIVE type check. Card names are unique → exactly one card
  // type, so if we can name the source and it is NOT a Creature it's a
  // Hero-cast Spell/Attack (whose `cardInstance` is the SPELL's inst —
  // present but not a creature). Only the support-zone-hint fallback
  // applies when the name has no DB entry (rare tokens).
  const name = source.cardInstance?.name || source.name;
  const cd = quellDaten(engine, source);
  const looksCreature = cd
    ? hasCardType(cd, 'Creature')
    : (source.zone === 'support' || source.cardInstance?.zone === 'support');
  if (!looksCreature) return null;

  // 1. Resolve the live instance by id (cardInstance hint, or a direct
  //    support-zone instance) — re-resolved so a stale snapshot can't
  //    land the hit on a wrong/old target. Fall through on a miss: the
  //    id may be stale; a name match below still finds the live one.
  const hint = source.cardInstance
    || (source.zone === 'support' && source.id != null ? source : null);
  if (hint?.id != null) {
    const byId = engine.cardInstances.find(c => c.id === hint.id);
    // Der zweite Zweig akzeptierte FRÜHER den übergebenen `hint` selbst,
    // sobald er `zone === 'support'` trug — ohne zu prüfen, ob diese
    // Instanz überhaupt noch lebt. Eine geopferte oder zerstörte Kreatur
    // hinterlässt aber genau so einen Schnappschuss: `zone` steht noch
    // auf 'support', und weil `counters.currentHp` fehlt, fiel
    // `aliveSupport` auf die BASIS-HP der Karte zurück und hielt sie für
    // lebendig. Das Rückstoß-Routing (Fireshield, Booby Trap) landete
    // dann auf einer Karte, die gar nicht mehr auf dem Feld steht —
    // genau das Gegenteil dessen, was der Kommentar oben verspricht
    // ("re-resolved so a stale snapshot can't land the hit on a
    // wrong/old target"). Der Schnappschuss zählt jetzt nur noch, wenn
    // er IDENTISCH mit einer lebenden Instanz der Engine ist; sonst
    // greift die Namensauflösung darunter, die ohnehin nur lebende
    // Support-Karten durchlässt.
    // Ist die Instanz noch getrackt, entscheidet SIE allein: hat genau diese Karte das Brett verlassen (Hand, Ablage, Abgang), gibt es
    // keinen Angreifer mehr — die Namenssuche darunter würde sonst eine GLEICHNAMIGE andere Creature desselben Helden treffen.
    if (byId) return aliveSupport(byId);
    // Nicht mehr getrackt, aber der Schnappschuss trägt schon den Todesstempel: dieselbe Karte, sie ist fort.
    if (hint._deathResolved) return null;
  }
  // Quell-Literal ohne Instanz: der Stempel nennt die Kopie, deren Effekt den Treffer macht (zwei gleichnamige Creatures desselben Heroes).
  const stempel = quellStempel(engine, source);
  if (stempel) return aliveSupport(stempel.inst);

  // 2. Locate by name + owner + (host hero) among live support cards.
  const owner = source.owner ?? source.cardInstance?.owner;
  const hi = source.heroIdx ?? source.cardInstance?.heroIdx;
  for (const c of engine.cardInstances) {
    if (c.zone !== 'support' || c.name !== name) continue;
    if (owner != null && (c.controller ?? c.owner) !== owner) continue;
    if (hi != null && hi >= 0 && c.heroIdx !== hi) continue;
    const alive = aliveSupport(c);
    if (alive) return alive;
  }
  return null;
}

/**
 * True when a damage SOURCE originated from a Creature (any shape).
 * Pairs with `resolveSourceCreature`: a creature source whose instance
 * is already gone (`isCreatureSource` true, `resolveSourceCreature`
 * null) means "the attacking Creature is no longer a valid target" —
 * NOT "fall back to hitting a Hero".
 */
/** Einmal-pro-Zug-Schlüssel des Mummy Tokens am Helden `heroIdx` der Brettseite `seite` (übernommener Hero: eigener Schlüssel, nicht der des eigenen Helden mit gleichem Index). */
function mummyHoptKey(pi, seite, heroIdx) {
  return `hero-effect:MummyToken:${pi}:${seite != null && seite !== pi ? `s${seite}-` : ''}${heroIdx}`;
}

function isCreatureSource(engine, source) {
  if (!source) return false;
  // Creature-caster annotation (Demon's Gate "casts" a Spell): the
  // attacker for retaliation purposes is the Creature, NOT the Spell's
  // host Hero. Retaliation routing flips first; type-gates that read
  // `source.name` directly still see the Spell (preserved by design —
  // see `_rewriteSourceForCreatureCaster`). The annotation may sit on
  // the source directly OR on its `cardInstance` field (the surprise
  // pipeline wraps the annotated source in
  // `{ cardName, cardInstance: source, … }`).
  if (source._creatureCasterForSource
      || source.cardInstance?._creatureCasterForSource) return true;
  // Type the source by its card name (unique → one card type). A
  // Hero-cast Spell/Attack carries a `cardInstance` too (the spell's
  // inst), so presence of `cardInstance` alone must NOT count as a
  // creature — only a Creature-typed name does.
  const cd = engine ? quellDaten(engine, source) : null;
  if (cd) return hasCardType(cd, 'Creature');
  // Unknown name (rare token / no DB entry): a support-zone hint is
  // the only remaining creature signal.
  return source.zone === 'support' || source.cardInstance?.zone === 'support';
}

/**
 * Befund 14.12.2026 (Flaming Dragonegg / Booby Trap): DER ANGREIFER einer Quelle, so wie ihn Vergeltungs-Surprises und -Reaktionen
 * treffen („Deal 100 damage to the attacker", „Burn the attacker", „Inflict 1 Stack of Poison to the attacker" …). EINE Stelle statt
 * eigener Zonen-Prüfungen je Karte (Firewall, Toxic Trap und Mountain Tear River lasen `cardInstance.zone === 'support'` selbst — eine
 * Creature im Abgang galt als lebend, eine schon abgelegte fiel auf ihren Träger-Helden zurück):
 *   • Kreaturen-Quelle (`isCreatureSource`) → `{ kreatur: inst }`, nur solange genau diese Creature lebend auf dem Brett steht
 *     (`resolveSourceCreature`: nicht im Abgang, nicht abgelegt, nicht als Surprise noch ungelegt). Sonst `null` — NIE ersatzweise
 *     ihr Träger-Held, der kein Angreifer ist.
 *   • sonst der handelnde Held `{ held, owner, heroIdx }`, wenn er lebt.
 * `null` heißt: kein Angreifer auf dem Brett. Surprises, deren Wirkung den Angreifer braucht, öffnen dann nicht; Surprises, die nur
 * negieren oder anderes tun (Flooding, Crimson Web ohne Anhängen …), fragen diesen Helfer nicht.
 */
/** Brettseite des handelnden Helden einer Quelle: `heroOwner` (Quelle, umhüllte Quelle oder Karteninstanz) vor `owner` (= Kontrolleur). */
function angreiferSeite(sourceInfo) {
  const s = sourceInfo.heroOwner ?? sourceInfo.source?.heroOwner ?? sourceInfo.cardInstance?.heroOwner;
  return Number.isInteger(s) && s >= 0 ? s : sourceInfo.owner;
}

function resolveAttacker(engine, sourceInfo) {
  if (!sourceInfo || !engine) return null;
  if (isCreatureSource(engine, sourceInfo)) {
    const inst = resolveSourceCreature(engine, sourceInfo);
    return inst ? { kreatur: inst } : null;
  }
  const owner = sourceInfo.owner, heroIdx = sourceInfo.heroIdx;
  if (owner == null || owner < 0 || heroIdx == null || heroIdx < 0) return null;
  // Übernommener Angreifer: der Held steht auf der Seite `heroOwner`, `owner` ist sein Kontrolleur (Playtest 22.12.2026: Dornen/Rückstoß trafen den gleich platzierten eigenen Helden).
  const seite = angreiferSeite(sourceInfo);
  const held = engine.gs?.players?.[seite]?.heroes?.[heroIdx];
  return held?.name && held.hp > 0 ? { held, owner: seite, heroIdx } : null;
}


/**
 * ★ W46a (Al, 22.10.2026: „Surprise Creature-Effekte sind immer noch Creature-Effekte"): Ist die Quelle eine auflösende CREATURE-SURPRISE, die noch in ihrer Surprise Zone liegt
 * (Cybug ANTS, Afflicted Vermin … wirken, BEVOR sie das Brett erreichen)? Dann gibt es keinen „Angreifer" auf dem Brett, den eine Retourkutsche (Firewall, Toxic Trap, Mountain Tear River …)
 * treffen könnte — sie dürfen NICHT auf den Träger-Helden der Surprise ausweichen (der kein Angreifer ist). Booby Trap/Fireshield/Frost Rune lesen das schon über `isCreatureSource` +
 * `resolveSourceCreature`; die Zonen-Leser rufen diesen Helfer.
 */
function istUngelegteCreatureSurprise(engine, source) {
  if (!source || !engine) return false;
  const inst = source.cardInstance || source;
  if (inst?.zone !== 'surprise') return false;
  const cd = inst.name ? engine._getCardDB()[inst.name] : null;
  return !!cd && hasCardType(cd, 'Creature');
}

/**
 * v666 (Als Sweep 30.8.): Ist die Quelle eines Zielwahl-/Treffer-
 * Fensters ein Attack, ein Spell oder ein Kreatureneffekt?
 *
 * Das Surprise-Fenster der Engine (`_checkSurpriseWindow`) oeffnet fuer
 * JEDE Zielwahl — auch Heldeneffekte (Molindas Uebernahme), Artefakt-
 * Effekte, Traenke. Surprises, deren Text „by an Attack, Spell or
 * Creature effect" sagt, pruefen das hier, statt es jede fuer sich
 * nachzubauen. Zulaessig:
 *   • `damageType` 'attack', 'creature' oder '*_spell' (Alice-Klasse:
 *     Heldeneffekt, der „als Spell" gilt; Arthors 300er als Attack);
 *   • die Quellkarte ist eine Attack- oder Spell-Karte;
 *   • die Quelle ist eine Kreatur auf dem Brett (`isCreatureSource`).
 * Ein Held, ein Artefakt oder ein Trank als Quelle ohne solchen Typ
 * loest NICHT aus. `opts.kinds` schraenkt weiter ein, z.B.
 * `['attack','spell']` fuer „chosen by an Attack or Spell".
 */
function isAttackSpellOrCreatureSource(engine, sourceInfo, opts = {}) {
  if (!sourceInfo || !engine) return false;
  const kinds = new Set(opts.kinds || ['attack', 'spell', 'creature']);
  const dt = String(sourceInfo.damageType || '');
  const srcInst = sourceInfo.cardInstance;
  const name = sourceInfo.cardName || srcInst?.name;
  const cd = srcInst
    ? (engine.getEffectiveCardData?.(srcInst) || engine._getCardDB()[srcInst.name] || (name ? engine._getCardDB()[name] : null))
    : (name ? engine._getCardDB()[name] : null);
  if (kinds.has('attack') && (dt === 'attack' || hasCardType(cd, 'Attack'))) return true;
  if (kinds.has('spell') && (/_spell$/.test(dt) || hasCardType(cd, 'Spell'))) return true;
  if (kinds.has('creature') && (dt === 'creature' || isCreatureSource(engine, sourceInfo))) return true;
  // ★ W32a (Al, 22.10.2026): auch Effekte, die als Attack/Spell ZÄHLEN, ohne dass die Quelle einen Schadenstyp trägt (Besiegt-Hooks: `ctx.source`): Heldeneffekte (Broghan & Co., Alice),
  // Gegenstandseffekte, Greatmaw-Treffer, Alluring-Light-Angriff — Art über `engine._zaehltAlsArt` (Skript-Deklaration bzw. Stempel).
  if ((kinds.has('attack') || kinds.has('spell')) && typeof engine._zaehltAlsArt === 'function') {
    const obj = srcInst || sourceInfo;
    const art = engine._zaehltAlsArt(obj.name ? obj : { ...obj, name });
    if (art && kinds.has(art)) return true;
  }
  return false;
}

/**
 * ★ W30a (Al, 21.10.2026: „Ja" — Bluff, Crimson Web, Tharxian Horse, Future Tech Weathercock reagieren auch auf Effekte, die als Attack/Spell ZÄHLEN):
 * Zählt die Quelle eines Zielwahl-Fensters als Attack oder Spell OHNE eine Attack-/Spell-Karte zu sein? Heldeneffekte (Broghan, Brackle, Arthor, Heragas, Kohta:
 * `treatedAsAttack`; Alice: `treatedAsSpell`), Gegenstandseffekte (Crusader's ×4, Bamboo Staff, Javelin Throw, Sacrificial Dagger, Sword in a Bottle) und der
 * Treffer von Infected Greatmaw. Kennzeichen wie bei Flooding/Alliance/Dive Down: `engine._heldenEffektStufe(…) != null`. Gewöhnliche Heldeneffekte (Siphem u. ä.),
 * Statusticks und Kreatureneffekte haben keine Stufe → `false`.
 */
function zaehltAlsAttackOderSpell(engine, sourceInfo) {
  if (!sourceInfo || !engine || typeof engine._heldenEffektStufe !== 'function') return false;
  const name = sourceInfo.cardName || sourceInfo.cardInstance?.name || sourceInfo.name;
  return engine._heldenEffektStufe(name, sourceInfo.damageType, sourceInfo.cardInstance || sourceInfo) != null;
}

/**
 * ★ W32a (Al, 22.10.2026, Punkt 5: „ALLE Karten, die auf Attacks und/oder Spells reagieren, zählen auch Effekte, die als Attack/Spell ZÄHLEN"): ZENTRALE Klassifikation
 * für Leser, die nur einen Kartentyp der Quelle prüfen und KEINEN Schadenstyp zur Hand haben (Besiegen ohne Schaden: Kohta, Insta-Kills; Pre-Damage-Fenster mit Kartenquelle):
 * die Quelle ist eine Attack-/Spell-KARTE ODER ein Effekt, der als Attack/Spell zählt (Heldeneffekte Broghan & Co./Alice, Gegenstandseffekte, Greatmaw-Treffer, Alluring-Light-Angriff —
 * `engine._heldenEffektStufe(…) != null`, dasselbe Kennzeichen wie Flooding/Alliance/Dive Down). Mit `damageType` (falls bekannt) gilt der Schadenstyp; ohne ihn zählt die Deklaration
 * des Skripts als Attack ODER Spell. Statusticks, gewöhnliche Heldeneffekte (Siphem u. ä.) und Kreatureneffekte → `false`.
 */
function quelleIstAttackOderSpell(engine, source, damageType) {
  if (!source || !engine) return false;
  const name = source.cardName || source.cardInstance?.name || source.name;
  if (!name) return false;
  const cd = engine._getCardDB()[name];
  const typ = String(cd?.cardType || '');
  if (typ.includes('Attack') || typ.includes('Spell')) return true;
  if (typeof engine._heldenEffektStufe !== 'function') return false;
  const obj = source.cardInstance || source;
  const dt = damageType ?? source.damageType;
  if (dt) return engine._heldenEffektStufe(name, dt, obj) != null;
  return engine._heldenEffektStufe(name, 'attack', obj) != null || engine._heldenEffektStufe(name, 'spell', obj) != null;
}

/**
 * Darf `cardName` durch einen GENERISCHEN „beschwöre / belebe eine
 * Creature"-Effekt auf die EIGENE Bretthaelfte gelegt werden?
 *
 * Als Ruling: Creatures, die laut ihrem Text NUR in gegnerische Zonen
 * gelegt werden koennen, duerfen auch ueber fremde Effekte nicht auf der
 * eigenen Seite landen. Solche Karten deklarieren `placesOnOpponentBoard`.
 *
 * Warum es das ueberhaupt braucht: Powder Keg ist `cardType: 'Artifact'`
 * mit `subtype: 'Creature'`. Der uebliche Pool-Filter `hasCardType(cd,
 * 'Creature')` laesst ihn deshalb durch (der strikte `cardType ===
 * 'Creature'` nicht), und jeder Wiederbelebungs-Effekt konnte ihn so auf
 * die eigene Haelfte holen.
 *
 * Fuer Pool-Listen gedacht — die Brett-Erkennung (ist DIESES Ding auf dem
 * Feld eine Creature?) bleibt bei `hasCardType`.
 */
function isOwnSideSummonableCreature(cd, cardName) {
  if (!cd || !hasCardType(cd, 'Creature')) return false;
  // Lazy require: _loader zieht _hooks nicht, ein Zyklus entsteht also
  // nicht — der Aufruf steht trotzdem hier drin, damit die Modul-
  // Ladereihenfolge egal bleibt.
  try {
    const { loadCardEffect } = require('./_loader');
    const script = loadCardEffect(cardName || cd.name);
    if (script?.placesOnOpponentBoard) return false;
  } catch { /* ohne Loader lieber durchlassen als alles blockieren */ }
  return true;
}

/**
 * Legt Frost die Effekte dieses Helden gerade still? Unter „Mischief Militia - Chilly Dog" („The effects and Abilities of Frozen targets you control are not negated") nicht.
 * Für die eigenen Stille-Prüfungen von Helden-/Ability-/Ausrüstungs-Skripten statt `hero.statuses?.frozen` — NICHT für „kann handeln/ausgerüstet werden": Handeln kann ein Eingefrorener nie.
 */
function frostStumm(engine, hero) {
  return !!hero?.statuses?.frozen && !engine?.frostWirkungslos?.(hero);
}

/**
 * Darf dieser Held GERADE ausgeruestet werden? (v341, Als Ruling)
 *
 * Die Regel „an einen toten Helden kann nichts ausgeruestet werden"
 * kommt nie allein: der normale Artefakt-Weg (server.js
 * `doPlayArtifact`) sperrt bei TOT, EINGEFROREN und BEZAUBERT.
 * Karten, die per `safePlaceInSupport` direkt ausruesten, umgehen
 * diesen Weg und muessen dieselbe Pruefung selbst mitbringen — und
 * genau dabei ist schon zweimal ein Teil vergessen worden.
 *
 * Deshalb steht die Regel ab v341 HIER, an einer Stelle, und alle
 * Wege lesen sie: der Server, Criminal Monkee, Modnir, Swellpnir.
 * Reine Lesefunktion ohne Engine-Bezug, damit auch Kartendateien
 * sie ohne Engine-Referenz benutzen koennen.
 */
function heroCanBeEquipped(hero) {
  if (!hero || !hero.name) return false;
  if (hero.hp <= 0) return false;                 // tot
  if (hero.statuses && hero.statuses.frozen) return false;   // eingefroren
  // Uebernommen: nur, wenn die Uebernahme Ausruestung erlaubt (Als Vorgabe
  // 29.9. — alles ausser Charme, der „It and its Support Zones" sperrt).
  if (!kontrollRechteVon(hero).ausruesten) return false;
  return true;
}

/**
 * ★ WAS DARF DER KONTROLLEUR MIT EINEM UEBERNOMMENEN HELDEN? (Als Vorgabe 29.9.)
 *
 * „Ueber Styx ist ALLES freigegeben. Diejenigen [Uebernahmen], die nicht
 * ausdruecklich Support Zones sperren, erlauben sowohl das Beschwoeren von
 * Creatures als auch das Anlegen von Equips oder Attachments."
 *
 *   Eigener Held / dauerhafte Uebernahme (Paraseed Control)  → alles
 *   Styx                                  → beschwoeren, ausruesten, abilities
 *   FTCD, Molinda, Succubus               → beschwoeren, ausruesten
 *   Golden Apple, Sixth Circle, Tree of Golden Apples → nur beschwoeren
 *                                           (Ruling 1.12.2026: „unaffected" — nichts wird angelegt)
 *   Charme Lv3 („It and its Support Zones are unaffected") → nichts
 *   Love Shot / Controlled Attack (nur eine Handlung)      → nichts
 *
 * Die Quelle stempelt `hero._kontrollRechte` beim Uebernehmen; das Ende
 * der Kontrolle raeumt den Stempel ab. Ohne Stempel: `charmedBy` →
 * Grundregel (beschwoeren + ausruesten), nur `controlledBy` → nichts.
 * Reine Lesefunktion am Heldenobjekt (ohne Engine), wie
 * `heroCanBeEquipped`.
 */
/**
 * Als Befund 29.9.: Brettseite des Helden (`pi`, `heroIdx`) waehrend einer
 * Pruefung/eines Zaubers fuer einen GELIEHENEN Helden (`gs._wirkerSeite`,
 * gesetzt von der Engine). Ohne Uebernahme = `pi`. Fuer Vertraege ohne
 * Engine-Argument; mit Engine gleichwertig `engine.heldSeiteFuer`.
 */
function heldSeite(gs, pi, heroIdx) {
  const w = gs?._wirkerSeite;
  if (w && w.pi === pi && w.heroIdx === heroIdx && (isSeat(gs, w.heroOwner))) return w.heroOwner;
  return pi;
}

/**
 * ★ Spielgestalter 23.12.2026 (gestohlene Heroes): Ein DAUERHAFT uebernommener Held (`permaControlBy`; `charmedBy` steht dabei auf demselben Spieler) laesst sich
 * voruebergehend weiter uebernehmen — auch von seinem Besitzer („a Hero your opponent controls"). Dann weicht `charmedBy` von `permaControlBy` ab: er ist TEMPORAER
 * gesteuert. `zeitweiseUebernommen` fragt genau das; „ist frei fuer eine Uebernahme" heisst also `!zeitweiseUebernommen(hero)`, nicht `charmedBy == null`.
 */
function zeitweiseUebernommen(hero) {
  return !!hero && hero.charmedBy != null && hero.charmedBy !== hero.permaControlBy;
}

function kontrollRechteVon(hero) {
  // W19b (Al, 19.10.): `zauber`/`attacken` — „Manche Kontrolleffekte koennen explizit ausschliessen, mit dem Hero Attacks/Spells
  // auszufuehren". Nur ein ausdruecklich gestempeltes `false` sperrt (heute stempelt keine Karte so); die Sperre gilt fuer JEDEN, der den
  // Helden dafuer nutzen will (Kontrolleur wie Besitzer). Ohne Stempel / ohne Uebernahme: erlaubt.
  const frei = (r) => ({ zauber: !(r && r.zauber === false), attacken: !(r && r.attacken === false) });
  const alle = { beschwoeren: true, ausruesten: true, abilities: true, zauber: true, attacken: true };
  if (!hero || !hero.name) return { beschwoeren: false, ausruesten: false, abilities: false, zauber: false, attacken: false };
  if (hero.permaControlBy != null && !zeitweiseUebernommen(hero)) return { ...alle, ...frei(hero._kontrollRechte) };           // zaehlt wie ein eigener
  if (hero.charmedBy == null && hero.controlledBy == null) return alle;   // nicht uebernommen
  const r = hero._kontrollRechte;
  if (r) return { beschwoeren: !!r.beschwoeren, ausruesten: !!r.ausruesten, abilities: !!r.abilities, ...frei(r) };
  if (hero.statuses && hero.statuses.charmed && hero.statuses.charmed.abilitiesErlaubt) return alle;
  if (hero.charmedBy != null) return { beschwoeren: true, ausruesten: true, abilities: false, zauber: true, attacken: true };
  return { beschwoeren: false, ausruesten: false, abilities: false, zauber: true, attacken: true };
}

/** Vorlagen fuer `_kontrollRechte` je Uebernahme-Art. */
const KONTROLL_RECHTE = {
  alles:  { beschwoeren: true,  ausruesten: true,  abilities: true },
  brett:  { beschwoeren: true,  ausruesten: true,  abilities: false },
  nichts: { beschwoeren: false, ausruesten: false, abilities: false },
  // Ruling 1.12.2026: Golden Apple, The Sixth Circle of Hell, Tree of Golden Apples — der übernommene Held ist „unaffected", nichts wird an ihn angelegt.
  nurBeschwoeren: { beschwoeren: true, ausruesten: false, abilities: false },
};

/**
 * ★ ALLGEMEINE SKALIERUNGSREGEL (Als Vorgabe 5.9.)
 *
 * „1/2/3", „100/200/300" und alles in dieser Form: der Wert wird an
 * einer Stufe abgelesen. Was ausserhalb der aufgezaehlten Stufen liegt,
 * wird GEKLEMMT — nicht ignoriert, nicht auf null gesetzt:
 *
 *   Stufe 0 (oder fehlend)        → der KLEINSTE angegebene Wert
 *   Stufe groesser als die Liste  → der GROESSTE angegebene Wert
 *
 * Beispiel Land Sharks („up to 1/2/3 targets, depending on the Hero's
 * Summoning Magic level"): ohne Summoning Magic bleibt 1 Ziel, bei
 * Stufe 4+ bleiben es 3.
 *
 * @param {number} level   abgelesene Stufe (0 = nicht vorhanden)
 * @param {Array} values   Werte in Stufenreihenfolge, [Stufe1, Stufe2, …]
 */
function scaledByLevel(level, values) {
  if (!Array.isArray(values) || values.length === 0) return undefined;
  const n = Number(level);
  if (!Number.isFinite(n) || n <= 1) return values[0];
  return values[Math.min(Math.floor(n), values.length) - 1];
}

/**
 * Stufe einer Ability an einem Helden — die hoechste ueber alle
 * Kandidaten-Zonensaetze (ein Held kann mehrere haben, etwa waehrend
 * eines Formwechsels).
 *
 * ★ Stand hier statt in einem Kartenmodul (v778): gebaut wurde die
 * Funktion fuer Doctor Fester und lebte deshalb in `_bleed-shared.js`
 * — mit Bleed hat sie aber nichts zu tun. „Wie hoch ist Ability X an
 * diesem Helden" ist eine allgemeine Frage; Gobbo braucht sie fuer
 * Fighting, ohne das Blut-Modul anzufassen. `_bleed-shared` reicht
 * `heroFightingLevel` unveraendert weiter, bestehende Aufrufer bleiben
 * also gueltig.
 *
 * @param {object} engine
 * @param {number} pi        Spielerindex
 * @param {number} heroIdx   Heldenindex
 * @param {string} ability   Name der Ability, z.B. 'Fighting'
 * @returns {number} Stufe (0 = nicht vorhanden)
 */
function heroAbilityLevel(engine, pi, heroIdx, ability) {
  let best = 0;
  for (const abZones of engine._getCandidateAbilityZoneSets(pi, heroIdx)) {
    best = Math.max(best, engine.countAbilitiesForSchool(ability, abZones));
  }
  return best;
}

/** Fighting-Stufe eines Helden. Kuerzel fuer `heroAbilityLevel(..., 'Fighting')`. */
function heroFightingLevel(engine, pi, heroIdx) {
  return heroAbilityLevel(engine, pi, heroIdx, 'Fighting');
}

// ═══════════════════════════════════════════
//  KARTENNAMEN VERGLEICHEN (v875, Als Regel 11.9.)
//
//  „[W]" und „[B]" sind KOSMETIK, kein Namensbestandteil: im Spiel
//  heissen beide Karten schlicht „Pawn of Kings". Fuer JEDEN
//  Namensvergleich — „a card with a different name", „a card with the
//  same name", Namenssperren fuer den Rest des Zuges — zaehlt deshalb
//  der BASISNAME.
//
//  Der Helfer steht hier, weil `_hooks` ueberall importiert wird und
//  selbst nichts importiert (kein Ringschluss). `_of-kings-shared`
//  leitet sein `familyName` auf denselben Code um, damit es die Regel
//  nur EINMAL gibt.
// ═══════════════════════════════════════════
const CARD_VARIANT_RE = /\s*\[(B|W)\]$/;

/** „Pawn of Kings [W]" → „Pawn of Kings". */
function baseCardName(name) {
  return String(name || '').replace(CARD_VARIANT_RE, '');
}

/** Sind das im Spielsinn DIESELBE Karte? */
function sameCardName(a, b) {
  return baseCardName(a) === baseCardName(b);
}

/** „a copy of it"/„cards with the same name" in einem Stapel (Namensliste): alles, was wie `name` heißt, die genau gleiche Fassung ([B]/[W]) zuerst. Gezählt UND bewegt wird diese Liste. */
function gleichnamige(liste, name) {
  return (liste || []).filter(k => sameCardName(k, name)).sort((a, b) => (b === name) - (a === name));
}

/** „with different names": aus der Liste (Namen oder Einträge, `nameVon`) je Grundname nur der erste — für die Zahl verschiedener Namen und für die Antwort einer Mehrfachgalerie (`distinctNames: true`). */
function jeNameEinmal(liste, nameVon = (x) => x) {
  const gesehen = new Set();
  return (liste || []).filter(x => { const b = baseCardName(nameVon(x)); return !gesehen.has(b) && !!gesehen.add(b); });
}

/** 'B' | 'W' | null — nur fuer Anzeige und Bildauswahl. */
function cardVariantTag(name) {
  const m = CARD_VARIANT_RE.exec(String(name || ''));
  return m ? m[1] : null;
}

/**
 * ★ ALLE Blendungs-Status (v1059). Wer „ist geblendet?" fragt, fragt
 * diese Liste — nicht `statuses.blinded` direkt. Eine zweite Art kam
 * mit „Trunk Sand" dazu; ohne den gemeinsamen Namen haette jede der
 * zwoelf Lesestellen in der Engine still nur die erste gesehen.
 */
const BLIND_STATUSES = ['blinded', 'blinded_hit'];

/**
 * ★ v1293 — SELBSTSENKUNG ZAEHLT EINMAL („This card's level is reduced
 * by …"). `_applyCardLevelReductions` fragt JEDE aktive Instanz nach
 * `reduceCardLevel` — liegen zwei Kopien auf der Hand (oder eine auf
 * der Hand, eine auf dem Brett), senkte jede die gepruefte Karte, die
 * Senkung zaehlte doppelt. Nur die Kopie mit der kleinsten Id darf
 * beitragen. Das war die „Ruin-Mourner-Bauform", bisher in drei Karten
 * einzeln abgeschrieben und in sieben anderen vergessen.
 */
function selbstsenkungZaehlt(engine, inst, cardName, ownerIdx, opts = {}) {
  if (!inst || !engine) return false;
  // `opts.zone`: gilt die Senkung nur in EINER Zone („in your hand"),
  // zaehlen auch nur Kopien dort — sonst gewinnt eine Brettkopie, die
  // selbst 0 liefert, und die Handkarte bekaeme gar nichts.
  const kopien = (engine.cardInstances || []).filter(c =>
    c.name === cardName
    && (!opts.zone || c.zone === opts.zone || (opts.zone === 'hand' && c.zone === 'creationZone'))   // 11.11.: eine Karte in Crestinas Vorrat (Extra-Hand) zaehlt als Handkopie
    && (c.controller ?? c.owner) === ownerIdx
    && !c.faceDown
    && (typeof c.isActiveIn !== 'function' || c.isActiveIn()));
  if (kopien.length === 0) return false;
  return kopien.map(c => c.id).sort()[0] === inst.id;
}

/**
 * W51b/W52a — VERTRAGSSTUECK "WER BONI/ZUSTAND AN DEN EQUIP-ZUSTAND HAENGT".
 *
 * Eine Karte, die rechnet "+X je Artifact am Helden", "bereit zum Aufstieg, solange Equip Y liegt", "Effekt weg, wenn die Fee geht" … hat einen ZUSTAND, der am
 * Ausgeruestet-/Angehaengt-SEIN einer Karte haengt. Fuer ihn gilt (W52a, Al: „ein allgemeiner Hook fuer *alle* Equip-Verluste"):
 *
 *   • VERLUST — der Hook `onEquipLost` feuert bei JEDEM Verlassen einer Ausruestung / eines Anhaengsels von seinem Wirt (zerstoert, abgelegt, geloescht, zurueck auf die Hand,
 *     Wirtsheld besiegt/entfernt, UMGEHAENGT; `ctx.reason`/`ctx.isMove` unterscheiden), zentral gefeuert von `engine.fireEquipLost`. Der Handler ist der bisherige
 *     `onCardLeaveZone`-Handler (gleiche Felder: `leavingCard`, `fromZone`, `fromOwner`, `fromHeroIdx`, `fromZoneSlot`).
 *   • ANKUNFT — das rohe `onCardEnterZone` fuer normales Anlegen/Anhaengen; das UMHAENGEN (Slippery Fridge, Inheritance Ceremony, `actionTransferAttachment`) sendet Enter nur an
 *     die bewegte Karte selbst (kein Spielen, keine Zaehler) und kommt ueber `onEquipGained` mit `isMove`.
 *
 * `equipZustandHooks(hooks)` verdrahtet beides in einem Zug: aus `{ onCardEnterZone, onCardLeaveZone, …uebrige Hooks }` wird
 *   `onEquipLost`   = der `onCardLeaveZone`-Handler — und das rohe `onCardLeaveZone` wird ENTFERNT (W52a): derselbe Abgang darf nicht ein zweites Mal ueber das rohe Leave
 *                     gebucht werden (der Zustandslauscher sah sonst jeden Abgang doppelt);
 *   `onCardEnterZone` bleibt (normale Ankuenfte) und
 *   `onEquipGained` = derselbe Enter-Handler, aber NUR bei `ctx.isMove` (Umhaengen; sonst doppelt gebucht), mit den Feldern `enteringCard` (= `equipCard`), `toZone` ('support'),
 *                     `toHeroIdx` (= `equipHeroIdx`) nachgezogen.
 * Vorhandene eigene `onEquipLost`/`onEquipGained` im uebergebenen Objekt gewinnen (dann bleibt ein uebergebenes `onCardLeaveZone` unangetastet). Zaehl-/"wurde gespielt"-Lauscher
 * (Luck, Fiona-Aszension …) nutzen das NICHT — sie bleiben bei `onCardEnterZone`/`onCardLeaveZone`: fuer sie ist ein Umhaengen kein Ereignis (Ruling W51a).
 */
function equipZustandHooks(hooks) {
  const out = { ...hooks };
  const enter = hooks.onCardEnterZone, leave = hooks.onCardLeaveZone;
  if (typeof leave === 'function' && !out.onEquipLost) {
    out.onEquipLost = leave;
    delete out.onCardLeaveZone;   // W52a: genau EINE Buchung je Abgang (jetzt meldet `onEquipLost` jeden Abgang)
  }
  if (typeof enter === 'function' && !out.onEquipGained) {
    out.onEquipGained = function (ctx, ...rest) {
      if (!ctx || !ctx.isMove) return undefined;
      if (ctx.enteringCard == null) ctx.enteringCard = ctx.equipCard;
      if (ctx.toZone == null) ctx.toZone = 'support';
      if (ctx.toHeroIdx == null) ctx.toHeroIdx = ctx.equipHeroIdx;
      return enter.call(this, ctx, ...rest);
    };
  }
  return out;
}

/**
 * „Whenever this Hero defeats a target …" gegen HEROES: aus einem `onHeroKO`-Kontext `{ quelle, typ }` des tödlichen SCHADENS (`ctx.schaden`), sonst null (Tod ohne Schaden: `heldQuelle` bzw.
 * `onHeroDefeatedWithoutDamage`). `onHeroKO` statt `afterDamage` mit `hp <= 0`: nur hier steht fest, dass die Niederlage nicht ersetzt wurde (Guardian Angel, Gabby, the Pirate Zombie …).
 * Der eigene Hero/Wirt muss leben (`auchTot`: nicht), denn `onHeroKO` erreicht auch die Karten gefallener Heroes.
 */
function heldKoDurchSchaden(ctx, { auchTot = false } = {}) {
  if (!ctx?.schaden) return null;
  if (!auchTot) {
    const ich = ctx.attachedHero ?? ctx._engine?.gs?.players?.[ctx.cardHeroOwner ?? ctx.cardOwner]?.heroes?.[ctx.cardHeroIdx];
    if (!ich?.name || !(ich.hp > 0)) return null;
  }
  return ctx.schaden;
}

/**
 * Alle Status, die ein Held TRÄGT — auch Frost/Betäubung, die Grand Inquisitor Karian stillgelegt hat (Stash `_karianSuspendedParalysis`: sie IST Frozen/Stunned, nur
 * unbehindert), und Status, die unter einem späteren Schutz ruhen (Entscheidung 263, `_ruhendeStatus`). Für Karten, die fragen, ob ein Hero Frozen/Stunned IST (Frost Breaker, Ice Sculpture Garden, Cure …). „Kann er handeln?" fragt weiter `hero.statuses`.
 */
function getrageneStatus(hero) {
  const still = hero?._karianSuspendedParalysis, ruht = hero?._ruhendeStatus;   // `_status-ruhe-shared.js`
  return still || ruht ? { ...(ruht || {}), ...(still || {}), ...(hero.statuses || {}) } : (hero?.statuses || {});
}

/**
 * `onCardLeaveZone` aus einer Support Zone: verlässt GENAU die lauschende Karte (`ctx.card`) ihren Platz? Maßgeblich ist die Identität — Heldenindex und Zonennummer
 * stimmen auch bei einer fremden Karte am gleichen Platz der anderen Brettseite überein (übernommener Hero: `cardOwner` ist der Kontrolleur, nicht die Brettseite).
 * Ohne `leavingCard` (alte Meldungen) entscheidet der Platz auf der BRETTSEITE des Wirts.
 */
function verlaesstSelbst(ctx) {
  if (ctx.fromZone !== 'support') return false;
  if (ctx.leavingCard) return ctx.leavingCard.id === ctx.card.id;
  return (ctx.fromOwner == null || ctx.fromOwner === (ctx.cardHeroOwner ?? ctx.cardOwner))
    && ctx.fromHeroIdx === ctx.card.heroIdx && (ctx.fromZoneSlot == null || ctx.fromZoneSlot === ctx.card.zoneSlot);
}

/**
 * „Whenever your opponent draws 1 or more cards via an effect" (`onDraw` feuert je Karte): meldet `ctx._drawBatch` für `traeger[feld]` zum ersten Mal? Mehrere Kennungen bleiben gemerkt — die Antwort
 * eines anderen Ziehers zieht mitten im Vorgang (zwei Melissas), danach kommt die nächste Karte DESSELBEN Vorgangs.
 */
function neuerZiehvorgang(traeger, feld, batch) {
  if (batch == null) return true;
  const bekannt = Array.isArray(traeger[feld]) ? traeger[feld] : [];
  if (bekannt.includes(batch)) return false;
  traeger[feld] = [...bekannt, batch].slice(-12);
  return true;
}

/**
 * „this Hero defeats a target": Opfer sind nicht vom Hero besiegt (Spielgestalter 24.12.2026), auch wenn sein Effekt oder die Karte, die er wirkt, sie verlangt. Für `onHeroKO`,
 * `onHeroDefeatedWithoutDamage`, `onCreatureDeath`, `onCreatureDeathClaim` und die Einträge von `onTargetsDefeated`/`targetsDefeatedCondition`.
 */
function opferTod(e) {
  return !!(e && (e.istOpfer || e.isSacrifice));
}

/**
 * „delete it / add it …" nach einem Tod (`ctx.creature`): der Spieler, in dessen Ablage GENAU diese Creature gelandet ist und liegt, sonst -1. Der Name allein genügt nicht: ging sie woandershin
 * (Hell Fox löscht sich selbst, Homecoming nimmt sie auf die Hand), ist eine gleichnamige ältere Kopie in der Ablage nicht gemeint.
 */
function inDerAblageGelandet(engine, tod) {
  if (!tod?.name || (tod.ziel !== undefined && tod.ziel !== 'discard')) return -1;
  const seite = tod.ablageBesitzer ?? tod.originalOwner ?? tod.owner;
  return (engine.gs.players[seite]?.discardPile || []).includes(tod.name) ? seite : -1;
}

module.exports = {
  inDerAblageGelandet,
  verlaesstSelbst,
  opferTod,
  neuerZiehvorgang,
  getrageneStatus,
  frostStumm,
  heldKoDurchSchaden,
  kreaturZonenZahl, kreaturPlaetze, grundZonen,
  equipZustandHooks,
  heldSeite,
  selbstsenkungZaehlt,
  BLIND_STATUSES,
  baseCardName, sameCardName, gleichnamige, jeNameEinmal, cardVariantTag,
  SPEED, HOOKS, PHASES, PHASE_NAMES, ZONES,
  heroAbilityLevel, heroFightingLevel, scaledByLevel,
  STATUS_EFFECTS, getNegativeStatuses, getCleansableStatuses,
  getParalysisStatuses, getTargetingBlockingStatuses, getStatusDamageSourceNames, BUFF_EFFECTS,
  hasArchetype, offeneSupportNamen, hasCardType, hasSpellSchool, SPELL_SCHOOL_ABILITIES, spellSchoolAbilitiesOn, isArtifactCreature, istSurpriseKreatur, isPileCreature, hasNumericCreatureLevel, schadenKommt, isCreatureNegated,
  heroCanBeEquipped,
  zeitweiseUebernommen, kontrollRechteVon,
  KONTROLL_RECHTE,
  isOwnSideSummonableCreature,
  isSummonablePileCreature,
  mummyHoptKey, resolveSourceCreature, quellStempel, isCreatureSource, resolveAttacker, istUngelegteCreatureSurprise, isAttackSpellOrCreatureSource, zaehltAlsAttackOderSpell, quelleIstAttackOderSpell,
  POISON_BASE_DAMAGE, BURN_BASE_DAMAGE,
};
