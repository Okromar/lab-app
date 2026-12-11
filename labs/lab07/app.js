/**
 * labs/lab07/app.js — Labo 07 · Connectique industrielle TP 1 (Contacteur, auto-maintien, LED & temporisation)
 */
import { initIndusWorkbench } from "../../shared/js/indus-workbench.js?v=admin2";
import { labImages } from "./assets/images.js";
import { labConnectors, LAB_CONNECTOR_KEYS, LAB_INITIAL_COMPS } from "./assets/connectors.js";

document.addEventListener("DOMContentLoaded", () => {
  initIndusWorkbench({
    labKind: "tp1",
    showMotor: false,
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
