import {
    MeshBuilder,
    StandardMaterial,
    Color3,
    PhysicsAggregate,
    PhysicsShapeType,
  } from "@babylonjs/core";
  import { scene } from "./init";
  
  // Positions Z des zones de parking sur la piste
  // Bleu = loin (34), Vert = milieu (22), Rouge = près (10)
  export const PARK_SPOTS = [34, 22, 10] as const;
  
  // Corps physique du sol, exporté pour la détection de collision dans Plane.ts
  export let groundBody: any = null;
  
  export function createBase() {
  
    // ── Sol / Piste ──────────────────────────────────────────────────────────
    // Grande boîte plate qui représente la piste d'atterrissage
    // depth:98 pour couvrir toute la zone de jeu (avions + parkings)
    const ground = MeshBuilder.CreateBox(
      "ground",
      { width: 14, height: 0.3, depth: 98 },
      scene
    );
    ground.position.set(0, -0.15, 14); // centrée en z=14 pour couvrir z=-35 à z=63
  
    const matGround = new StandardMaterial("M_Ground", scene);
    matGround.diffuseColor = new Color3(0.35, 0.35, 0.35); // gris foncé
    ground.material = matGround;
  
    // Physique statique : mass:0 = ne bouge jamais, sert de sol solide
    const agg = new PhysicsAggregate(
      ground,
      PhysicsShapeType.BOX,
      { mass: 0, restitution: 0, friction: 0.9 },
      scene
    );
    // On garde le body pour détecter les collisions avion/sol dans Plane.ts
    groundBody = agg.body;
  
    // ── Lignes blanches de centre de piste ───────────────────────────────────
    // Créées en boucle tous les 8 unités le long de l'axe Z
    for (let z = -30; z <= 60; z += 8) {
      const line = MeshBuilder.CreateBox(
        `line_${z}`,
        { width: 0.8, height: 0.02, depth: 3 },
        scene
      );
      line.position.set(0, 0.03, z);
      const mat = new StandardMaterial(`M_Line_${z}`, scene);
      mat.diffuseColor = new Color3(0.95, 0.95, 0.95); // blanc cassé
      line.material = mat;
    }
  
    // ── Zones de parking colorées ────────────────────────────────────────────
    // Chaque rectangle coloré indique où l'avion correspondant doit s'arrêter
    const spotColors = [
      new Color3(0.2, 0.4,  1.0),  // bleu  → avion 0, z=34
      new Color3(0.2, 0.85, 0.2),  // vert  → avion 1, z=22
      new Color3(1.0, 0.25, 0.25), // rouge → avion 2, z=10
    ];
    PARK_SPOTS.forEach((z, i) => {
      const spot = MeshBuilder.CreateBox(
        `spot_${i}`,
        { width: 12, height: 0.05, depth: 6 },
        scene
      );
      spot.position.set(0, 0.03, z);
      const mat = new StandardMaterial(`M_Spot_${i}`, scene);
      mat.diffuseColor = spotColors[i];
      mat.alpha = 0.5; // semi-transparent pour voir la piste dessous
      spot.material = mat;
    });
  
    // ── Tour de contrôle : petite base décorative sous les boutons ───────────
    // Simple socle pour donner un contexte visuel aux 3 boutons
    const base = MeshBuilder.CreateBox(
      "towerBase",
      { width: 11, height: 1, depth: 3 },
      scene
    );
    // Positionnée à gauche de la piste, face au début de la zone de jeu
    base.position.set(-16, 0.5, -5);
    const matBase = new StandardMaterial("M_TowerBase", scene);
    matBase.diffuseColor = new Color3(0.5, 0.5, 0.55); // gris bleuté
    base.material = matBase;
  }