/**
 * labs/lab09/assets/images.js — Ressources graphiques vectorielles (Labo 09 · Connectique industrielle TP 3 (Démarrage Étoile-Triangle))
 * Chaque composant et la platine vide sont disponibles en SVG autonome dans ./images/*.svg.
 */

import { createIndusImages } from "../../../shared/assets/indus/images.js";

export const LAB_IMAGE_KEYS = [
  "diff",
  "mcb",
  "contactor",
  "timer",
  "thermal",
  "btn_no",
  "btn_nc",
  "au",
  "led_g",
  "led_r",
  "led_o"
];

export const labImages = createIndusImages({
  allowedKeys: LAB_IMAGE_KEYS,
  showMotor: true,
  basePath: "./assets/images",
});
