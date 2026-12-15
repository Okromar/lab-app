import { createEreaImages } from "../../../shared/assets/erea/images.js";

export const LAB_IMAGE_KEYS = [
  "panel_beige",
  "src",
  "pneu_tee",
  "pneu_manifold",
  "v32m",
  "v32s",
  "pneu_and",
  "pneu_or",
  "v52",
  "cyl_d",
  "cyl_s"
];

export const labImages = createEreaImages({
  allowedKeys: LAB_IMAGE_KEYS,
  basePath: "./assets/images",
});
