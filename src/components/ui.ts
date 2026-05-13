// ─── Interface HUD (Head-Up Display) ─────────────────────────────────────────
// Le HUD est une interface 2D affichée par-dessus la scène 3D
// Il est créé en HTML/CSS pur et positionné en fixed sur la page

export function initUI() {
    // Bandeau d'instructions en haut de l'écran
    const hud = document.createElement("div");
    hud.style.cssText = `
      position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
      color: white; font-family: sans-serif; text-align: center;
      pointer-events: none; z-index: 10;
    `;
    hud.innerHTML = `
      <div style="background:rgba(0,0,0,0.55);padding:10px 24px;border-radius:10px;">
        <div style="font-size:13px;opacity:0.8">
          🔵 Bleu → fond de piste &nbsp;|&nbsp; 🟢 Vert → milieu &nbsp;|&nbsp; 🔴 Rouge → début
        </div>
        <div style="font-size:13px;opacity:0.7;margin-top:2px">
          Cliquez sur un bouton coloré pour autoriser l'atterrissage
        </div>
        <div id="counter" style="font-size:20px;font-weight:bold;margin-top:6px">
          ✈️ Parkés : 0 / 3
        </div>
      </div>
    `;
    document.body.appendChild(hud);
  }
  
  // Met à jour le compteur d'avions parkés dans le HUD
  export function updateCounter(parked: number, total: number) {
    const el = document.getElementById("counter");
    if (el) el.textContent = `✈️ Nombre d'avions parkés : ${parked} / ${total}`;
  }
  
  // Affiche l'écran de Game Over (collision détectée)
  export function showGameOver() {
    const overlay = document.createElement("div");
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(160,0,0,0.85);
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; color: white; font-family: sans-serif; z-index: 100;
    `;
    overlay.innerHTML = `
      <div style="font-size:72px">💥</div>
      <div style="font-size:40px;font-weight:bold;margin:12px">COLLISION !</div>
      <div style="font-size:16px;opacity:0.85;margin-bottom:28px">
        Envoyez toujours l'avion le plus loin en premier : 🔵 → 🟢 → 🔴
      </div>
      <button onclick="location.reload()" style="
        padding:14px 32px; font-size:18px; border:none; border-radius:8px;
        background:white; color:crimson; font-weight:bold; cursor:pointer;
      ">Recommencer</button>
    `;
    document.body.appendChild(overlay);
  }
  
  // Affiche l'écran de victoire (tous les avions parkés)
  export function showVictory() {
    const overlay = document.createElement("div");
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(0,120,0,0.85);
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; color: white; font-family: sans-serif; z-index: 100;
    `;
    overlay.innerHTML = `
      <div style="font-size:72px">🏆</div>
      <div style="font-size:40px;font-weight:bold;margin:12px">MISSION ACCOMPLIE !</div>
      <div style="font-size:16px;opacity:0.85;margin-bottom:28px">
        Tous les avions sont parkés sans incident
      </div>
      <button onclick="location.reload()" style="
        padding:14px 32px; font-size:18px; border:none; border-radius:8px;
        background:white; color:green; font-weight:bold; cursor:pointer;
      ">Rejouer</button>
    `;
    document.body.appendChild(overlay);
  }