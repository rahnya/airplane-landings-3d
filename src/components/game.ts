import { Vector3, Color3 } from "@babylonjs/core";
import { scene } from "./init";
import { Plane } from "./Plane";
import { PARK_SPOTS } from "./base";
import { updateCounter, showGameOver, showVictory } from "./ui";

// Distance minimale entre deux centres de capsule avant collision
// La capsule fait height:5.5 → deux capsules se touchent à ~5.5 unités
const COLLISION_DISTANCE = 5.5;

export function initGame() {
  // Création des 3 avions avec leur couleur, position de départ et spot cible
  // Ordre : bleu (loin) → vert (milieu) → rouge (près)
  // La bonne stratégie est de les envoyer dans cet ordre
  const planes: Plane[] = [
    new Plane(0, new Vector3(0, 8, -28), PARK_SPOTS[0], new Color3(0.2, 0.4,  1.0)),
    new Plane(1, new Vector3(0, 8, -18), PARK_SPOTS[1], new Color3(0.2, 0.85, 0.2)),
    new Plane(2, new Vector3(0, 8, -8),  PARK_SPOTS[2], new Color3(1.0, 0.25, 0.25)),
  ];

  planes.forEach(p => p.initPhysics());

  let gameEnded = false;

  // Boucle principale : s'exécute à chaque frame avant le rendu
  scene.onBeforeRenderObservable.add(() => {
    if (gameEnded) return;

    // Mettre à jour chaque avion (flottement, descente, roulage, rotation)
    planes.forEach(p => p.update());

    // ── Détection des collisions ─────────────────────────────────────────
    for (let i = 0; i < planes.length; i++) {
      for (let j = i + 1; j < planes.length; j++) {
        const a = planes[i];
        const b = planes[j];

        // Seul cas ignoré : les deux sont encore en vol
        // Dans tous les autres cas (rolling, landing, parking, parked)
        // une proximité = collision réelle
        if (a.phase === "flying" && b.phase === "flying") continue;

        const dist = Vector3.Distance(a.getPosition(), b.getPosition());
        if (dist < COLLISION_DISTANCE) {
          gameEnded = true;
          showGameOver();
          return;
        }
      }
    }

    // ── Compteur HUD ──────────────────────────────────────────────────────
    const parked = planes.filter(p => p.phase === "parked").length;
    updateCounter(parked, planes.length);

    // ── Victoire ──────────────────────────────────────────────────────────
    if (parked === planes.length) {
      gameEnded = true;
      showVictory();
    }
  });
}