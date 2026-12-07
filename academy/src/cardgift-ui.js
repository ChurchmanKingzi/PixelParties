// Fenster „Give … a card“: Auswahl der Kopie, die Rowan einer Figur schenkt (Mechanik und Reaktionen: 49-card-gifts.js).
// Die Szene cgift_<id> ruft io.fx("cardgift:<id>") auf; dieses Skript hängt sich davor, zeigt die passenden Karten (im Deck der
// Figur, von Rowans Deck nicht gebraucht) je Seltenheit und schreibt die Wahl nach S.vars.cg_card / S.vars.cg_rar. Abbrechen lässt
// beides leer (die Szene endet dann ohne Geschenk). Ohne dieses Skript fragt die Szene im Text nach (Karte, dann Kopie).
// Eingebunden über _tail.html (<script src="cardgift-ui.js"> nach cards-ui.js) oder, solange das fehlt, von 49-card-gifts.js
// nachgeladen. Läuft nach _tail.html (nutzt S, $, esc, mutate, sfx, unlockAudio, io, STORY) und cards-ui.js (Kartendaten, Stile
// .ppc-card/.ppc-rt). Pixel-UI: harte Ringe aus box-shadow, keine Unschärfe, Farben nur aus den Oberflächen-Variablen.
(function () {
  'use strict';
  if (window.PPCardGift || typeof STORY === 'undefined' || !STORY.cardGift || typeof io === 'undefined') return;
  const CG = STORY.cardGift, LABEL = CG.LABEL, ORDER = CG.ORDER;
  const st = document.createElement('style');
  st.textContent = [
    '.cgf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;margin:6px 0}',
    '.cgf-grid .ppc-card.on{box-shadow:0 0 0 2px var(--gold),0 0 0 4px #000}',
    '.cgf-pick{display:flex;gap:10px;align-items:flex-start;padding:6px 10px;margin:8px 0;background:var(--bg);box-shadow:0 0 0 2px var(--edge);font-size:16px;color:var(--dim)}',
    '.cgf-pick b{color:var(--text);font-weight:400}',
    '.cgf-pick .art{flex:0 0 auto;width:76px;height:51px;image-rendering:pixelated;background-color:var(--bg);background-repeat:no-repeat;box-shadow:0 0 0 2px #000}',
    '.cgf-bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
  ].join('\n');
  document.head.append(st);
  const nameOf = (id) => { try { return (typeof tagName === 'function' ? tagName(id) : null) || id; } catch (e) { return id; } };
  const click = () => { try { sfx('ui_click', .4); } catch (e) {} };
  function artDiv(c) {
    // Motiv wie in cards-ui.js (Academy-Atlas, sonst Kunst des Hauptspiels)
    let css = null; try { css = c && window.PPCards && window.PPCards.artCss ? window.PPCards.artCss(c.n) : null; } catch (e) {}
    if (!css && c && c.art) css = 'background-image:url("assets/cards' + c.art[0] + '.png");background-position:' + (-c.art[1] * 76) + 'px ' + (-c.art[2] * 51) + 'px';
    const d = document.createElement('div'); d.className = 'art' + (css ? '' : ' none'); if (css) d.style.cssText = css;
    return d;
  }
  async function pick(id) {
    if (!S) return;
    try { unlockAudio(); } catch (e) {}
    let CDB = {};
    if (window.PPCards) { try { CDB = (await window.PPCards.load()) || {}; window.PPCards.ensure(); } catch (e) {} }
    const cands = CG.candidates(S, id);
    const o = $('overlay'); o.hidden = false;
    try { sfx('ui_prompt_open', .35); } catch (e) {}
    return new Promise((res) => {
      let sel = null;
      const close = (choice) => {
        o.hidden = true; o.innerHTML = '';
        if (choice) mutate(s => { s.vars.cg_card = choice[0]; s.vars.cg_rar = choice[1]; });
        res();
      };
      const draw = () => {
        const who = esc(nameOf(id));
        o.innerHTML = '<div><h2>Give ' + who + ' a card</h2><div class="note">Cards ' + who + ' plays that your own deck can spare. Pick the copy you want to give; your deck keeps the rest.</div>'
          + '<div class="cgf-grid" id="cgfG"></div><div class="cgf-pick" id="cgfP"' + (sel ? '' : ' hidden') + '></div>'
          + '<div class="cgf-bar"><button id="cgfGive"' + (sel ? '' : ' disabled') + '>' + (sel ? 'Give the ' + esc(LABEL[sel[1]]) + ' ' + esc(sel[0]) : 'Pick a card') + '</button><button id="cgfNo">Keep my cards</button></div></div>';
        const G = $('cgfG');
        if (!cands.length) G.outerHTML = '<div class="note">Nothing you own fits ' + who + '\'s deck right now.</div>';
        for (const c of cands) for (const [r, k] of c.rar.slice().sort((a, b) => ORDER.indexOf(b[0]) - ORDER.indexOf(a[0]))) {
          const b = document.createElement('button'); b.className = 'ppc-card ppc-r-' + r + (sel && sel[0] === c.n && sel[1] === r ? ' on' : '');
          b.append(artDiv(CDB[c.n]));
          const t = document.createElement('div'); t.innerHTML = esc(c.n) + '<br><small>' + esc(LABEL[r]) + ' · ×' + k + '</small>'; b.append(t);
          b.onclick = (e) => { e.stopPropagation(); click(); sel = (sel && sel[0] === c.n && sel[1] === r) ? null : [c.n, r]; draw(); };
          G && G.append(b);
        }
        if (sel) {
          const P = $('cgfP'), c = CDB[sel[0]] || {}, cand = cands.find(x => x.n === sel[0]) || { spare: 1 };
          P.append(artDiv(c));
          const d = document.createElement('div');
          d.innerHTML = '<b>' + esc(sel[0]) + '</b> · <span class="ppc-rt ' + esc(sel[1]) + '">' + esc(LABEL[sel[1]]) + '</span>' + (c.t ? ' · ' + esc(c.t) : '')
            + '<br>' + esc(c.e || '') + '<br><span class="note">Spare copies: ' + cand.spare + '. Your deck stays as it is.</span>';
          P.append(d);
        }
        $('cgfGive').onclick = (e) => { e.stopPropagation(); if (!sel) return; click(); close(sel); };
        $('cgfNo').onclick = (e) => { e.stopPropagation(); click(); close(null); };
      };
      draw();
    });
  }
  // Szenenschritt { fx: "cardgift:<id>" } → Auswahlfenster; alle anderen Effekte wie bisher
  const fx0 = io.fx;
  io.fx = async (name, ms) => { if (typeof name === 'string' && name.indexOf('cardgift:') === 0) return pick(name.slice(9)); return fx0 ? fx0(name, ms) : undefined; };
  window.PPCardGift = { pick };
})();
