// Import nécessaire pour activer le debugLayer sur la scène BabylonJS
import "@babylonjs/core/Debug/debugLayer";
// Import de l'inspecteur visuel BabylonJS (panneau latéral interactif)
import "@babylonjs/inspector";
import { scene } from "./init";

// Affiche l'inspecteur en mode intégré dans la page (pas une popup séparée)
// Permet d'explorer la scène : meshes, matériaux, physique, etc.
scene.debugLayer.show({
  embedMode: true,
});