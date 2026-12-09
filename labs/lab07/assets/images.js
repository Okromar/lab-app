/**
 * labs/lab07/assets/images.js — Ressources graphiques vectorielles (Labo 07 · Connectique industrielle TP 1 (Contacteur, auto-maintien, LED & temporisation))
 * Chaque composant et la platine vide sont disponibles en SVG autonome dans ./images/*.svg.
 */

import { createIndusImages } from "../../../shared/assets/indus/images.js";

export const LAB_IMAGE_KEYS = [
  "diff",
  "mcb",
  "contactor",
  "timer",
  "btn_no",
  "btn_nc",
  "au",
  "led_g",
  "led_r",
  "led_o"
];

export const labImages = createIndusImages({
  allowedKeys: LAB_IMAGE_KEYS,
  showMotor: false,
  basePath: "./assets/images",
});
