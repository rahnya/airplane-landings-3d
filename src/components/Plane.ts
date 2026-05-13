import {
    MeshBuilder,
    StandardMaterial,
    Color3,
    Vector3,
    ActionManager,
    ExecuteCodeAction,
    PhysicsAggregate,
    PhysicsShapeType,
    Mesh,
  } from "@babylonjs/core";
  import { scene } from "./init";
  import { groundBody } from "./base";
  
  // Phases du cycle de vie d'un avion
  export type PlanePhase = "flying" | "landing" | "rolling" | "parking" | "parked";
  
  // Noms lisibles pour les logs console
  const COLORS = ["Bleu", "Vert", "Rouge"];
  
  // Hauteur du centre de la capsule posée sur le sol
  // Sol surface = y:0, rayon capsule = 0.9 → centre à y:0.9
  const GROUND_Y = 0.9;
  
  // ── Positions fixes des 3 boutons côte à côte ────────────────────────────────
  // Tous à la même hauteur et même Z, espacés de 3.5 unités sur l'axe X
  // Ils forment un panneau de contrôle groupé à gauche de la piste
  const BUTTON_POSITIONS = [
    new Vector3(-12, 1.5, -5), // bouton bleu   (avion 0)
    new Vector3(-15.5, 1.5, -5), // bouton vert   (avion 1)
    new Vector3(-19, 1.5, -5), // bouton rouge  (avion 2)
  ];
  
  export class Plane {
    mesh: Mesh;        // Mesh 3D de l'avion (capsule)
    button: Mesh;      // Cube bouton cliquable de cet avion
    body: any;         // Corps physique Havok
    phase: PlanePhase = "flying"; // État courant
  
    private startY: number;    // Hauteur de départ en vol
    private parkZ: number;     // Position Z de la zone de parking cible
    readonly id: number;       // Identifiant 0/1/2
  
    private planeMat: StandardMaterial;       // Matériau normal de l'avion
    private buttonMat: StandardMaterial;      // Matériau normal du bouton
    private buttonHoverMat: StandardMaterial; // Matériau au survol du bouton
  
    constructor(id: number, startPos: Vector3, parkZ: number, color: Color3) {
      this.id = id;
      this.startY = startPos.y;
      this.parkZ = parkZ;
  
      // ── Avion (capsule) ───────────────────────────────────────────────────
      // CreateCapsule = forme demandée dans les consignes pour le "personnage"
      this.mesh = MeshBuilder.CreateCapsule(
        `plane_${id}`,
        { radius: 0.9, height: 5.5 },
        scene
      ) as Mesh;
      this.mesh.position.copyFrom(startPos);
      // rotation.x = PI/2 → capsule couchée dans l'axe Z (sens de la piste)
      this.mesh.rotation.x = Math.PI / 2;
  
      // Blanc avec une légère teinte de la couleur de l'avion
      this.planeMat = new StandardMaterial(`M_Plane_${id}`, scene);
      this.planeMat.diffuseColor = Color3.Lerp(Color3.White(), color, 0.25);
      this.planeMat.specularColor = new Color3(0.5, 0.5, 0.5);
      this.mesh.material = this.planeMat;
  
      // ── Bouton ───────────────────────────────────────────────────────────
      // Cube positionné dans le panneau de contrôle (côte à côte avec les autres)
      this.button = MeshBuilder.CreateBox(
        `btn_${id}`,
        { width: 2.5, height: 2, depth: 1 },
        scene
      ) as Mesh;
      // Position fixe issue du tableau BUTTON_POSITIONS selon l'id de l'avion
      this.button.position.copyFrom(BUTTON_POSITIONS[id]);
  
      // Couleur pleine + légère émission pour le rendre visible même sans lumière directe
      this.buttonMat = new StandardMaterial(`M_Btn_${id}`, scene);
      this.buttonMat.diffuseColor = color;
      this.buttonMat.emissiveColor = color.scale(0.3);
      this.button.material = this.buttonMat;
  
      // Matériau hover : blanc pur avec émission colorée forte
      this.buttonHoverMat = new StandardMaterial(`M_BtnHover_${id}`, scene);
      this.buttonHoverMat.diffuseColor = Color3.White();
      this.buttonHoverMat.emissiveColor = color.scale(0.6);
  
      // ── Événements souris sur le bouton ──────────────────────────────────
      // ActionManager nécessaire pour enregistrer des actions sur un mesh
      this.button.actionManager = new ActionManager(scene);
  
      // Survol : passe en matériau hover si l'avion est encore en vol
      this.button.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnPointerOverTrigger, () => {
          if (this.phase === "flying") this.button.material = this.buttonHoverMat;
        })
      );
  
      // Fin de survol : restaure le matériau normal
      this.button.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnPointerOutTrigger, () => {
          this.button.material = this.buttonMat;
        })
      );
  
      // Clic : déclenche l'autorisation d'atterrissage
      this.button.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnPickTrigger, () => {
          this.authorize();
        })
      );
    }
  
    // ── Initialisation du corps physique Havok ────────────────────────────────
    initPhysics() {
      const agg = new PhysicsAggregate(
        this.mesh,
        PhysicsShapeType.CAPSULE,
        { mass: 1, restitution: 0, friction: 0.9 },
        scene
      );
      this.body = agg.body;
  
      // Gravité désactivée au départ → l'avion flotte
      this.body.setGravityFactor(0);
  
      // Inertia = zéro → l'avion ne peut pas basculer/tourner sous l'effet de Havok
      this.body.setMassProperties({ inertia: Vector3.Zero() });
  
      // ── Détection de collision réelle avec le sol ─────────────────────────
      // On écoute les vrais contacts Havok plutôt que de vérifier position.y
      this.body.setCollisionCallbackEnabled(true);
      this.body.getCollisionObservable().add((event: any) => {
        if (this.phase !== "landing") return;          // uniquement en descente
        if (event.collidedAgainst !== groundBody) return; // uniquement avec le sol
  
        // Contact confirmé → couper la gravité et passer au roulage
        this.body.setGravityFactor(0);
        this.body.setLinearVelocity(Vector3.Zero());
        this.mesh.position.y = GROUND_Y;
        this.phase = "rolling";
        console.log(`🛬 [Avion ${COLORS[this.id]}] Touché sol ! Roulage vers z=${this.parkZ}...`);
      });
    }
  
    // ── Autorisation d'atterrissage (déclenchée par le clic bouton) ───────────
    authorize() {
      if (this.phase !== "flying") return; // bouton inactif si déjà parti
  
      this.phase = "landing";
  
      // Bouton devient gris → indique visuellement qu'il est désactivé
      this.buttonMat.diffuseColor = new Color3(0.4, 0.4, 0.4);
      this.buttonMat.emissiveColor = new Color3(0.1, 0.1, 0.1);
  
      // Réactiver la gravité → chute physique réelle gérée par Havok
      this.body.setGravityFactor(1);
      this.body.setLinearVelocity(Vector3.Zero());
  
      console.log(`✈️  [Avion ${COLORS[this.id]}] Autorisation accordée — chute libre`);
    }
  
    // ── Mise à jour appelée à chaque frame par game.ts ───────────────────────
    update() {
      if (!this.body) return;
      const t = performance.now() / 1000; // temps écoulé en secondes
  
      switch (this.phase) {
  
        case "flying": {
          // Flottement sinusoïdal : crée un mouvement doux de haut en bas
          // this.id * 2 décale la phase pour désynchroniser les 3 avions
          const floatY = this.startY + Math.sin(t * 1.2 + this.id * 2) * 0.5;
          this.body.setLinearVelocity(
            new Vector3(0, (floatY - this.mesh.position.y) * 5, 0)
          );
          break;
        }
  
        case "landing": {
          // Havok gère la chute via la gravité
          // On force X=0 et Z=0 pour que l'avion descende parfaitement droit
          const vel = this.body.getLinearVelocity();
          this.body.setLinearVelocity(new Vector3(0, vel.y, 0));
          break;
        }
  
        case "rolling": {
          // Maintenir la hauteur sol manuellement (gravité coupée)
          this.mesh.position.y = GROUND_Y;
  
          if (this.mesh.position.z < this.parkZ - 0.2) {
            // Avancer vers la zone de parking
            this.body.setLinearVelocity(new Vector3(0, 0, 6));
          } else {
            // Arrivé à destination → passer à la rotation de parking
            this.body.setLinearVelocity(Vector3.Zero());
            this.mesh.position.z = this.parkZ; // snap précis à la position cible
            this.phase = "parking";
            console.log(`🔄 [Avion ${COLORS[this.id]}] Rotation pour se garer...`);
          }
          break;
        }
  
        case "parking": {
          // L'avion pivote de 90° pour se mettre en travers de la piste
          // On passe de rotation.x=PI/2 (dans l'axe Z) à rotation.z=PI/2 (axe X)
          const targetX = 0;
          const targetZ = Math.PI / 2;
  
          const ecartX = targetX - this.mesh.rotation.x;
          const ecartZ = targetZ - this.mesh.rotation.z;
  
          if (Math.abs(ecartX) > 0.01 || Math.abs(ecartZ) > 0.01) {
            // Interpolation : avance de 8% de l'écart restant → ralentit progressivement
            this.mesh.rotation.x += ecartX * 0.08;
            this.mesh.rotation.z += ecartZ * 0.08;
          } else {
            // Rotation terminée : snap aux valeurs exactes
            this.mesh.rotation.x = targetX;
            this.mesh.rotation.z = targetZ;
            this.phase = "parked";
            console.log(`✅ [Avion ${COLORS[this.id]}] Parké à z=${this.parkZ}`);
          }
          break;
        }
  
        case "parked": {
          // Forcer l'immobilité totale (évite les micro-glissements Havok)
          this.body.setLinearVelocity(Vector3.Zero());
          break;
        }
      }
    }
  
    // Retourne la position 3D du centre de l'avion (utilisée pour la détection collision)
    getPosition(): Vector3 {
      return this.mesh.position;
    }
  }