// ─── Imports BabylonJS ───────────────────────────────────────────────────────
import {
  Engine,   // Moteur de rendu WebGL
  Scene,    // Conteneur de tous les objets 3D
  ArcRotateCamera, // Caméra orbitale (tourne autour d'un point)
  HemisphericLight, // Lumière ambiante venue du ciel
  Vector3,  // Représente un point ou une direction en 3D (x, y, z)
} from "@babylonjs/core";

// Récupère le canvas HTML sur lequel BabylonJS va dessiner
const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;

// Crée le moteur WebGL lié au canvas
// Le second argument (true) active l'antialiasing
export const engine = new Engine(canvas, true);

// Crée la scène principale — c'est ici que vivront tous les objets
export const scene = new Scene(engine);

// ─── Caméra ─────────────────────────────────────────────────────────────────
// ArcRotateCamera : tourne autour d'une cible
// Paramètres : nom, angle horizontal, angle vertical, distance, cible, scène
const camera = new ArcRotateCamera(
  "cam",
  -Math.PI / 2,      // angle alpha (horizontal) : face à la scène
  Math.PI / 3.5,     // angle beta (vertical) : vue légèrement plongeante
  60,                // rayon : distance depuis la cible
  new Vector3(0, 0, 10), // cible : centre de la piste
  scene
);
// Permet à l'utilisateur de tourner/zoomer avec la souris
camera.attachControl(canvas, true);
// Limite le zoom pour ne pas rentrer dans le sol ou partir trop loin
camera.lowerRadiusLimit = 25;
camera.upperRadiusLimit = 100;

// ─── Lumière ────────────────────────────────────────────────────────────────
// HemisphericLight : lumière venue du dessus (simule la lumière du jour)
// Vector3(0,1,0) = direction vers le haut
new HemisphericLight("light", new Vector3(0, 1, 0), scene);