/**
 * labs/lab03/app.js — Labo 03 : Électropneumatique (Commande 24 V DC + Air 6 bar)
 */
import { initEreaWorkbench } from "../../shared/js/erea-workbench.js?v=admin3";
import { labImages } from "./assets/images.js";
import { labConnectors, LAB_CONNECTOR_KEYS } from "./assets/connectors.js";

document.addEventListener("DOMContentLoaded", () => {
  initEreaWorkbench({
    mode: "epneu",
    allowedKeys: LAB_CONNECTOR_KEYS,
    categories: [
          {
                "id": "all",
                "label": "Tous"
          },
          {
                "id": "sup",
                "label": "Sources"
          },
          {
                "id": "elec_cmd",
                "label": "Boutons & Capteurs"
          },
          {
                "id": "elec_act",
                "label": "Relais & Voyants"
          },
          {
                "id": "pneu_act",
                "label": "Électrovannes & Vérins"
          }
    ],
    defaultTitle: "",
    powerLabelOn: "24V / Air : ON",
    powerLabelOff: "24V / Air OFF",
    defaultWireColor: "#d92626",
    onQuickBoardKeys: ["psu_erea","src"],
    assets: {
      images: labImages,
      connectors: labConnectors,
    },
  });
});
