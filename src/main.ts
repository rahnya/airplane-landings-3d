// ─── Point d'entrée principal ─────────────────────────────────────────────────
// Importé en premier : crée le moteur, la scène, la caméra et la lumière
import { engine, scene } from "./components/init";

// Initialise le moteur physique Havok (asynchrone car charge un fichier .wasm)
import { initPhysics } from "./components/physic";

// Crée la piste, les zones de parking et la tour de contrôle
import { createBase } from "./components/base";

// Interface HUD (compteur, overlays game over / victoire)
import { initUI } from "./components/ui";

// Logique de jeu : création des avions, boucle, détection collision
import { initGame } from "./components/game";

// Inspecteur BabylonJS : panneau latéral pour explorer la scène en temps réel
//import "./components/debug";

// ─── Lancement ────────────────────────────────────────────────────────────────
(async () => {
  await initPhysics(); // Attendre que Havok soit prêt
  createBase();        // Construire le décor
  initUI();            // Afficher le HUD
  initGame();          // Lancer le jeu

  // Boucle de rendu : appelle scene.render() à chaque frame (60fps)
  engine.runRenderLoop(() => scene.render());

  // Adapter la résolution si la fenêtre est redimensionnée
  window.addEventListener("resize", () => engine.resize());
})();