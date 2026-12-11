/**
 * labs/lab08/app.js — Labo 08 · Connectique industrielle TP 2 (Moteur 2 sens & relais thermique F1)
 */
import { initIndusWorkbench } from "../../shared/js/indus-workbench.js?v=admin3";
import { labImages } from "./assets/images.js";
import { labConnectors, LAB_CONNECTOR_KEYS, LAB_INITIAL_COMPS } from "./assets/connectors.js";

document.addEventListener("DOMContentLoaded", () => {
  initIndusWorkbench({
    labKind: "tp2",
    showMotor: true,
    allowedKeys: LAB_CONNECTOR_KEYS,
    categories: [
          {
                "id": "all",
                "label": "Tous"
          },
          {
                "id": "prot",
                "label": "Protections"
          },
          {
                "id": "din",
                "label": "Rail DIN"
          },
          {
                "id": "cmd",
                "label": "Boîtier Poste 2"
          }
    ],
    initialComps: LAB_INITIAL_COMPS,
    assets: {
      images: labImages,
      connectors: labConnectors,
    },
  });
});
