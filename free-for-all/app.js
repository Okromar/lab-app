// Point d'entrée de l'atelier libre.

import { initTopbar } from "../shared/js/nav.js";
import { createEngine } from "../shared/js/engine.js";
import { formatMeasurement } from "../shared/js/instruments.js";
import { ffaImages } from "./assets/images.js";
import { ffaConnectors } from "./assets/connectors.js";

const engine = createEngine({
  id: "free-for-all",
  initialState: {
    components: [],
    wires: [],
  },
});

function initFreeForAll() {
  initTopbar({ currentPage: "free-for-all" });

  const statusEl = document.getElementById("ffa-status");
  const countEl = document.getElementById("ffa-component-count");
  const resetBtn = document.getElementById("ffa-reset-btn");

  const updateSummary = () => {
    const count = engine.state.components.length;
    if (countEl) {
      countEl.textContent = `${count} composant${count > 1 ? "s" : ""} chargé${count > 1 ? "s" : ""}`;
    }
  };

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      engine.setState({ components: [], wires: [] });
      engine.reset();
      if (statusEl) {
        statusEl.textContent = "Zone de travail réinitialisée";
      }
      updateSummary();
    });
  }

  // Point d'extension pour les futurs instruments & composants
  void formatMeasurement;
  void ffaImages;
  void ffaConnectors;
  updateSummary();
}

document.addEventListener("DOMContentLoaded", initFreeForAll);
