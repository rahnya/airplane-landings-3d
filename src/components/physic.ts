// ─── Imports ─────────────────────────────────────────────────────────────────
import {
  Vector3,      // Pour définir la direction de la gravité
  HavokPlugin,  // Plugin qui connecte Havok à BabylonJS
} from "@babylonjs/core";
import HavokPhysics from "@babylonjs/havok"; // Moteur physique Havok (WebAssembly)
import { scene } from "./init";

// ─── Initialisation asynchrone de la physique ────────────────────────────────
export async function initPhysics(): Promise<void> {
  // Charge le fichier WebAssembly de Havok depuis le dossier public/
  const havok = await HavokPhysics({ locateFile: () => "/HavokPhysics.wasm" });

  // Active la physique sur la scène
  // Vector3(0, -9.81, 0) = gravité terrestre vers le bas
  scene.enablePhysics(new Vector3(0, -9.81, 0), new HavokPlugin(true, havok));
}