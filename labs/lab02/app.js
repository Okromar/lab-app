/**
 * labs/lab02/app.js — Labo 02 : Pneumatique (Air comprimé 6 bar)
 */
import { initEreaWorkbench } from "../../shared/js/erea-workbench.js?v=admin2";
import { labImages } from "./assets/images.js";
import { labConnectors, LAB_CONNECTOR_KEYS } from "./assets/connectors.js";

document.addEventListener("DOMContentLoaded", () => {
  initEreaWorkbench({
    mode: "pneu",
    allowedKeys: LAB_CONNECTOR_KEYS,
    categories: [
          {
                "id": "all",
                "label": "Tous"
          },
          {
                "id": "sup",
                "label": "Air & Support"
          },
          {
                "id": "pneu_cmd",
                "label": "Commande & Logique"
          },
          {
                "id": "pneu_act",
                "label": "Distributeurs & Vérins"
          }
    ],
    defaultTitle: "",
    powerLabelOn: "Air 6 bar : ON",
    powerLabelOff: "Air OFF",
    defaultWireColor: "#0ea5e9",
    onQuickBoardKeys: ["src"],
    assets: {
      images: labImages,
      connectors: labConnectors,
    },
  });
});
