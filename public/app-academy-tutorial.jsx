// ═══ GESCHLOSSENES MODUL: Tutorial-Duell der Pixel Academy (Client) ═══
// Spielgestalter 22.12.2026: Nathans Herausforderung auf der Fähre ist das Tutorial der Kampagne. Rowan erklärt sich in Gedanken selbst,
// wie das Spiel und sein Deck noch gleich gehen, und klingt dabei etwas nervös. Welcher Schritt läuft, bestimmt allein der Server
// (academy-tutorial.js → gameState.academyTutorial = { id, step, n, of }); hier stehen nur Rowans Gedanken, die Hervorhebungen und die
// Merkzeile. Schritte und Texte tragen dieselben Kennungen (geprüft in test/academy-tutorial.test.js).
//
// Schnittstelle: <window.AcademyTutorial gameState ready name /> neben dem GameBoard (app-academy.jsx). `ready`: der Kampf-Einstieg ist
// vorbei; `name`: Rowans Vorname aus dem Spielstand. Alles andere (Textbox, Sperre des Bretts, Kamera) macht die Tutorial-Textbox des Spiels.
//
// Schritt: hint = Merkzeile (kurze Aufforderung an sich selbst), pages = Gedanken [Text, …Hervorhebungen], marks = blinkende Ziele am Brett.

const ACT_HAND = (n) => `.game-hand-me [data-card-name="${n}"]`;
const ACT_HERO = (n) => `[data-hero-owner="me"][data-hero-name="${n}"]`;
const ACT_ABILITY = (n) => `[data-ability-owner="me"][data-card-name="${n}"]`;
const ACT_OPP = (n) => `[data-support-owner="opp"][data-card-name="${n}"]`;
const ACT_MINE = (n) => `[data-support-owner="me"][data-card-name="${n}"]`;
const ACT_PHASE = (n) => ({ selector: '.board-phase-tracker', an: [`[data-phase-name="${n}"]`] });
const ACT_TARL = ACT_HERO('Tarleinn the Traveler'), ACT_NICO = ACT_HERO('Nicolas, the Hidden Alchemist'), ACT_SEMI = ACT_HERO('Treasure Huntress Semi');
const ACT_DM = ACT_HAND('Destruction Magic'), ACT_STORM = ACT_HAND('Gathering Storm');

const ACADEMY_TUTORIAL = {
  attach1: { hint: 'Attach one Destruction Magic to Tarleinn. One.', marks: [ACT_DM, ACT_TARL], pages: [
    ['Okay. Real cards. A real person, about three feet away. He\'s looking right at me. *Breathe.*'],
    ['I\'ve played this a few thousand times. On a phone, with my thumbs. It\'s the same game. So. What do I actually know?'],
    ['Three Heroes each. Mine are Nicolas, Tarleinn and Semi. Knock out all three on the other side and you win. Lose all three and you get to say "good game" and mean it.', ACT_NICO, ACT_TARL, ACT_SEMI],
    ['A turn goes in order. Main Phase, to set things up. **Action Phase**, for the one big thing. Main Phase again, for whatever\'s left. I\'m up first, so nobody can say I\'m slow. Yet.', ACT_PHASE('Main Phase 1')],
    ['Abilities first. You attach them to a Hero and they stay for good. Each Hero can take **one new Ability per turn**. Put the same one on again and it levels up. Three is the top.', ACT_ABILITY('Destruction Magic')],
    ['I\'m holding two Destruction Magic, and Tarleinn starts with one. So one this turn makes level 2, and the other one next turn makes level 3. That\'s easy. That\'s *counting*. I can count.', ACT_DM, ACT_TARL],
    ['One goes on Tarleinn. The other one stays in my hand. Do *not* get excited and put it somewhere else.', ACT_DM, ACT_TARL],
  ] },
  alchemy1: { hint: 'Use Nicolas\'s Alchemy: 4 Gold, one Potion.', marks: [ACT_ABILITY('Alchemy')], pages: [
    ['It\'s on. My hand only shook a little. He can\'t have seen that. He definitely saw that.', ACT_ABILITY('Destruction Magic')],
    ['Gold. I get 4 at the start of every turn, and Semi digs up 6 more, because she\'s Semi. That\'s my 10.', '[data-gold-player="0"]', ACT_SEMI],
    ['Destruction Magic just sits there and lets Tarleinn cast bigger Spells. Some Abilities you have to **use**, and Alchemy\'s one of those. Once a turn: pay 4 Gold, draw a card from the Potion Deck.', ACT_ABILITY('Alchemy')],
    ['And it doesn\'t cost my Action. It\'s just *there*, every turn, and online I forgot it about once a week. Not today. Nicolas, do your thing.', ACT_ABILITY('Alchemy')],
  ] },
  action1: { hint: 'Keep the Magnetic Potion. Go to the Action Phase.', marks: ['[data-phase-name="Action Phase"]'], pages: [
    ['*Magnetic Potion.* It pulls any card I want out of my deck. Any card! Don\'t say wow. Don\'t do anything with my face.', ACT_HAND('Magnetic Potion')],
    ['Potions cost no Gold and no Action, so of course I want to drink it right now. No. I\'ll keep it. Next turn I\'ll use it to find the best card in the deck, when I can actually play the best card in the deck.', ACT_HAND('Magnetic Potion')],
    ['What else? The White Eye costs 10 Gold, and I\'ve got 6 left. That has to wait as well. So I\'m done setting up. On to the Action Phase.', ACT_PHASE('Action Phase')],
  ] },
  adventure: { hint: 'Spend the Action on Semi\'s Adventurousness: 20 Gold.', marks: [ACT_ABILITY('Adventurousness')], pages: [
    ['Action Phase. This is the tight one. **I get one Action a turn.** A Spell, or an Attack, or a Creature, or an Ability that asks for one. One of those. Then it\'s gone.', ACT_PHASE('Action Phase')],
    ['I could throw Magic Arrows at him. Except whoever goes first can\'t deal any damage to the other side on turn one. I\'d be throwing them into the sea.', ACT_HAND('Magic Arrows')],
    ['So I\'ll spend it on something that pays. Semi\'s Adventurousness asks for my Action and gives me 20 Gold. It\'s boring. Boring is good. I\'d love for this to stay boring.', ACT_ABILITY('Adventurousness')],
  ] },
  end1: { hint: 'End the turn.', marks: ['[data-phase-name="End Phase"]'], pages: [
    ['26 Gold. The Action\'s spent, so I\'m in the second Main Phase already. That\'s the last chance for small things.', '[data-gold-player="0"]', ACT_PHASE('Main Phase 2')],
    ['I don\'t have any small things. That\'s it, then. End the turn, put my hands somewhere, and look like a person who does this all the time.', ACT_PHASE('End Phase')],
  ] },
  foe1: { hint: 'Nathan\'s turn. Watch what he plays.', marks: [], pages: [] },
  trap: { hint: 'Set Booby Trap face down in the zone beside Tarleinn.', marks: [ACT_HAND('Booby Trap'), '[data-surprise-owner="me"][data-surprise-hero="1"]'], pages: [
    ['Ow. One small wire thing walks in and Tarleinn goes from 400 HP to 200. *Half.* It\'s cardboard. It\'s fine. Why is my neck sweating?', ACT_TARL, ACT_OPP('Wire Hatchling')],
    ['My turn. New card, 10 more Gold. And the new card is Booby Trap. Oh, *hello*.', ACT_HAND('Booby Trap')],
    ['Booby Trap is a **Surprise**. You set it face down in the zone beside a Hero, for no Action at all, and there it waits. The next time that Hero\'s about to get hit, it goes off and deals 100 damage to whoever did it.', ACT_HAND('Booby Trap')],
    ['It\'s a Destruction Spell, so it wants a Hero with Destruction Magic. And Tarleinn\'s the one with the target painted on. That settles that.', ACT_HAND('Booby Trap'), '[data-surprise-owner="me"][data-surprise-hero="1"]'],
  ] },
  alchemy2: { hint: 'Alchemy again: 4 Gold, one Potion.', marks: [ACT_ABILITY('Alchemy')], pages: [
    ['He\'s staring at the face-down card. Good. Let him.'],
    ['Next. An Ability I\'ve used is ready again every turn, so that\'s 4 Gold for another Potion. I didn\'t forget. Write that down, somebody.', ACT_ABILITY('Alchemy')],
  ] },
  magnet: { hint: 'Use Magnetic Potion and pick Gathering Storm.', marks: [ACT_HAND('Magnetic Potion'), '.modal-overlay [data-card-mini="Gathering Storm"]'], pages: [
    ['Elixir of Mana. That one gets used Spells back out of the discard pile. I\'ve used none so far, so it\'s for later.', ACT_HAND('Elixir of Mana')],
    ['But *now*. Magnetic Potion. Nicolas lets me play two Potions a turn, and this is the first. Any card in the deck. As if there were a question.', ACT_HAND('Magnetic Potion')],
    ['**Gathering Storm.** It stays attached to Tarleinn, and every time Nathan starts a turn, three of his targets take damage. The whole deck is built round that one card. Scroll down, or type the name. Go and get it.', ACT_HAND('Magnetic Potion')],
  ] },
  attach2: { hint: 'Attach the second Destruction Magic to Tarleinn.', marks: [ACT_DM, ACT_TARL], pages: [
    ['There it is. And it\'s level 3. A Hero can only cast a Spell if the right magic is at least as high as the Spell, and Tarleinn\'s at 2.', ACT_STORM, ACT_ABILITY('Destruction Magic')],
    ['Which is what the other Destruction Magic was for. I kept it. I actually kept it. Thank you, me from five minutes ago.', ACT_DM, ACT_TARL],
  ] },
  eye: { hint: 'Equip The White Eye to Tarleinn (10 Gold).', marks: [ACT_HAND('The White Eye'), ACT_TARL], pages: [
    ['Level 3. Now the Gold. **Artifacts** are what Gold is for: you pay, you play, no Action needed.', '[data-gold-player="0"]', ACT_HAND('The White Eye')],
    ['The White Eye is an **Equipment**. It goes into one of the Hero\'s Support Zones and stays there. And if the Hero with the Storm is wearing the Eye, the Storm hits *twice* as hard. 140 instead of 70.', ACT_HAND('The White Eye'), ACT_TARL],
    ['So both of them on Tarleinn. Always both on Tarleinn. Do not equip it to Semi because she\'d look nice in it.', ACT_HAND('The White Eye'), ACT_TARL],
  ] },
  isle: { hint: 'Play Tarleinn\'s Floating Island with Tarleinn.', marks: [ACT_HAND('Tarleinn\'s Floating Island'), ACT_TARL], pages: [
    ['One Action this turn, and it belongs to the Storm. But here\'s the trick. When *Tarleinn* casts Floating Island, it counts as an **additional Action**. An extra one. My real one stays right where it is.', ACT_HAND('Tarleinn\'s Floating Island')],
    ['And it\'s an **Area**, so it changes the whole field. While it\'s out, I may draw a card once a turn when something of mine gets healed. So the Island goes down first.', ACT_HAND('Tarleinn\'s Floating Island'), ACT_TARL],
  ] },
  decline: { hint: 'No healing yet. Cancel it.', marks: ['.panel-zielwahl-knoepfe button:last-child'], pages: [
    ['Right. That\'s Tarleinn\'s own effect. She has two schools of magic, Destruction and Support, so when she casts a Spell I may heal something. **Once a turn.** Once!', ACT_TARL],
    ['And the bigger the Spell, the bigger the heal. The Island is level 0, and that\'s 40 HP. The Storm is level 3. That\'s 150.', ACT_STORM],
    ['So I say no. Tarleinn\'s at half, and I\'m saying no to free healing. It feels illegal. It\'s correct. Say no.', ACT_TARL],
  ] },
  action2: { hint: 'Go to the Action Phase.', marks: ['[data-phase-name="Action Phase"]'], pages: [
    ['Okay. The Island\'s out. The heal\'s still there. My Action\'s still there. Everything\'s where I left it. Action Phase, before I think about it too much.', ACT_PHASE('Action Phase')],
  ] },
  storm: { hint: 'Cast Gathering Storm with Tarleinn.', marks: [ACT_STORM, ACT_TARL], pages: [
    ['This is it. One Action, one Spell, and it\'s *the* Spell. Tarleinn, Gathering Storm. Do not drop it on the floor. It\'s windy, and there\'s a lot of ocean.', ACT_STORM, ACT_TARL],
  ] },
  heal: { hint: 'Heal Tarleinn: 150 HP.', marks: [ACT_TARL], pages: [
    ['And *there\'s* the question again, and this time it\'s worth 150. Yes. Yes, please. On Tarleinn.', ACT_TARL],
  ] },
  draw: { hint: 'Yes. Draw the card.', marks: [], pages: [
    ['Something of mine got healed, so the Island wants to give me a card. It all hooks together. I forgot how good that feels when it isn\'t on a screen.'],
  ] },
  gear: { hint: 'Dark Gear on Wire Hatchling (10 Gold), or end the turn.', marks: [ACT_HAND('Dark Gear'), ACT_OPP('Wire Hatchling')], pages: [
    ['The Storm\'s up. The Eye\'s on. Tarleinn\'s back at 350, my Action\'s spent, and I\'m in the second Main Phase with 22 Gold. And the wire thing\'s still standing there, looking pleased with itself.', ACT_MINE('Gathering Storm'), ACT_OPP('Wire Hatchling')],
    ['Dark Gear takes one of the other player\'s Creatures and keeps it. 5 Gold for every level, so 10 for that one. Artifacts work in this Main Phase too. It isn\'t personal, Nathan. It\'s a bit personal.', ACT_HAND('Dark Gear'), ACT_OPP('Wire Hatchling')],
  ] },
  free: { hint: null, marks: [], pages: (own) => [
    ...(own ? [['His wire thing is my wire thing now. He\'s making a noise. I think it\'s a happy noise. With him I\'m not sure yet.', ACT_MINE('Wire Hatchling')]] : []),
    ['So. When Nathan\'s next turn starts, the Storm hits three of his targets for 140 each. And the turn after that. And the one after that. All I have to do is keep Tarleinn standing.', ACT_MINE('Gathering Storm')],
    ['It\'s the same game. There\'s only a person on the other end of it. **I can win this from here.** End the turn whenever I\'m ready, and don\'t do anything stupid.', ACT_PHASE('End Phase')],
  ] },
};
// Was Rowan denkt, wenn er etwas anderes anfasst als das, was er sich vorgenommen hat (der Server hat den Zug abgewiesen).
const ACADEMY_TUTORIAL_NO = ['No. Wait. One thing at a time.', 'Not that. Hands. *Listen* to me, hands.', 'Hang on. That wasn\'t the plan.', 'Nope. Put it back. He didn\'t see that.'];

function AcademyTutorial({ gameState, ready, name }) {
  const t = gameState && gameState.academyTutorial;
  const step = t && !gameState.result ? t.step : null;
  const me = gameState && gameState.players ? gameState.players[gameState.myIndex || 0] : null;
  const own = !!(me && (me.supportZones || []).some(h => (h || []).some(z => (z || []).includes('Wire Hatchling'))));
  const [open, setOpen] = useState(false);          // Rowans Gedanken stehen gerade
  const [slip, setSlip] = useState(null);           // { n, text }: eben daneben gegriffen
  const slips = useRef(0);
  const shown = useRef(null);
  const def = step ? ACADEMY_TUTORIAL[step] : null;

  // Kennung für die Tutorial-Textbox des Spiels: Brett während der Gedanken gesperrt, Kamera fährt am Handy zu den Zielen (app-shared.jsx, app-board.jsx)
  useEffect(() => {
    if (!t) return undefined;
    window._currentTutorialNum = 'academy';
    return () => { window._currentTutorialNum = null; if (window.showTextBox) window.showTextBox(null); if (window.ppTutorialZoomAus) window.ppTutorialZoomAus(); };
  }, [!!t]);

  const think = useCallback((s) => {
    const d = ACADEMY_TUTORIAL[s];
    const pages = !d ? [] : typeof d.pages === 'function' ? d.pages(own) : d.pages;
    if (!pages.length || !window.showTextBox) return;
    setOpen(true); setSlip(null);
    window.showTextBox({
      speaker: (me && me.avatar) || '/academy/assets/sprites/rowan.png', speakerName: name || 'Rowan', speakerColor: '#399edf',
      pages: pages.map(([text, ...highlights]) => ({ text, highlights })),
      onDismiss: () => setOpen(false),
    });
  }, [own, me && me.avatar, name]);
  const thinkRef = useRef(think); thinkRef.current = think;

  // Neuer Schritt: kurz warten (die Karte fliegt noch), dann denkt Rowan laut. Beim ersten Schritt steht vorher der Brettaufbau,
  // beim letzten ist die gestohlene Creature noch rund eine Sekunde zwischen den Zonen unterwegs (`own` stimmt erst danach).
  useEffect(() => {
    if (!step || !ready || shown.current === step) return undefined;
    const first = shown.current === null;
    const timer = setTimeout(() => { shown.current = step; thinkRef.current(step); }, first ? 2200 : step === 'free' ? 2400 : 900);
    return () => clearTimeout(timer);
  }, [step, ready]);

  useEffect(() => {
    if (!gameState || !gameState.result) return;
    if (window.showTextBox) window.showTextBox(null);
    setOpen(false);
  }, [!!(gameState && gameState.result)]);

  useEffect(() => {
    const no = () => {
      const n = slips.current++;
      if (window.playSFX) window.playSFX('ui_error', { dedupe: 200, volume: 0.6 });
      setSlip({ n, text: ACADEMY_TUTORIAL_NO[n % ACADEMY_TUTORIAL_NO.length] });
    };
    socket.on('academy_tutorial_no', no);
    return () => socket.off('academy_tutorial_no', no);
  }, []);
  useEffect(() => {
    if (!slip) return undefined;
    const timer = setTimeout(() => setSlip(null), 3200);
    return () => clearTimeout(timer);
  }, [slip]);

  if (!def || !def.hint) return null;
  const marks = open || !ready || shown.current !== step ? [] : def.marks;
  const slipText = slip ? slip.text.split('*').map((s, i) => (i % 2 ? <em key={i}>{s}</em> : s)) : null;
  return (
    <>
      {/* Ziele am Brett: harter, blinkender Rahmen über den Selektor — kein Layout lesen, der Rahmen wandert mit der Karte mit.
          Die Heil-Abfrage rückt nach oben, sonst liegt sie genau auf Tarleinn. */}
      <style>{`
        @keyframes ppActMark { 0% { outline-color: #f8ca21; } 50% { outline-color: #12101f; } 100% { outline-color: #12101f; } }
        @keyframes ppActNo { 0% { transform: translateX(-6px); } 25% { transform: translateX(6px); } 50% { transform: translateX(-4px); } 75% { transform: translateX(2px); } 100% { transform: translateX(0); } }
        ${marks.length ? marks.map(m => m).join(', ') + ' { outline: 3px solid #f8ca21; outline-offset: 1px; animation: ppActMark .8s steps(1, end) infinite; }' : ''}
        ${step === 'decline' || step === 'heal' ? '.first-choice-panel.panel-zielwahl { top: 30% !important; }' : ''}
      `}</style>
      {!open && (
        <div key={slip ? 'no' + slip.n : 'hint'} className="academy-tutorial-hint" role="button" tabIndex={-1} title="Think it through again"
          onClick={() => { if (window.playSFX) window.playSFX('ui_click', { dedupe: 80, volume: 0.5 }); think(step); }}
          style={{ position: 'fixed', left: '50%', top: 6, marginLeft: 'calc(min(560px, 92vw) / -2)', width: 'min(560px, 92vw)', zIndex: 8000, boxSizing: 'border-box',
            display: 'flex', alignItems: 'center', gap: 10, padding: '5px 12px', cursor: 'pointer', background: '#12101f', color: '#ebdcc1',
            boxShadow: slip ? '0 0 0 2px #f03232, 0 0 0 4px #12101f' : '0 0 0 2px #a89370, 0 0 0 4px #12101f',
            fontFamily: "'Pixel Intv', monospace", fontSize: 16, lineHeight: 1.25, animation: slip ? 'ppActNo .25s steps(1, end) 1' : 'none' }}>
          <img src={(me && me.avatar) || '/academy/assets/sprites/rowan.png'} alt="" draggable={false}
            style={{ width: 34, height: 34, objectFit: 'contain', objectPosition: 'top', imageRendering: 'pixelated', flexShrink: 0 }} />
          <span>{slip && <span style={{ color: '#fe7476' }}>{slipText} </span>}<span style={{ color: '#fbc86a' }}>{def.hint}</span></span>
        </div>
      )}
    </>
  );
}
window.AcademyTutorial = AcademyTutorial;
window.ACADEMY_TUTORIAL = ACADEMY_TUTORIAL;
