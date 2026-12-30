// ARCADE, gemeinsam: Tastatur. `halten` = gedrückte Tasten, `neu(code)` = seit dem letzten Bild gedrückt. Codes sind Tastenplätze (KeyW …), damit
// WASD auch auf QWERTZ/AZERTY an derselben Stelle liegt.
export class Eingabe {
  constructor(ziel = window) {
    this.halten = new Set(); this._neu = new Set();
    ziel.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
      if (!e.repeat) { this.halten.add(e.code); this._neu.add(e.code); }
    });
    ziel.addEventListener('keyup', (e) => this.halten.delete(e.code));
    ziel.addEventListener('blur', () => { this.halten.clear(); if (this.beiVerlust) this.beiVerlust(); });
  }
  an(...codes) { return codes.some(c => this.halten.has(c)); }
  neu(...codes) { return codes.some(c => this._neu.has(c)); }
  bildEnde() { this._neu.clear(); }
}
