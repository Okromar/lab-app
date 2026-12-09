// Composants utilitaires d'affichage (mesures, bornes, jauges).

/**
 * Formate une mesure numérique pour affichage stable.
 * @param {number|null|undefined} value
 * @param {{ decimals?: number, fallback?: string }} [options]
 * @returns {string}
 */
export function formatMeasurement(value, options = {}) {
  const { decimals = 2, fallback = "—" } = options;
  if (typeof value !== "number" || Number.isNaN(value) || !Number.isFinite(value)) {
    return fallback;
  }
  return value.toFixed(decimals);
}

/**
 * Crée un afficheur numérique dans le conteneur fourni.
 * @param {HTMLElement} container
 * @param {{ label?: string, unit?: string, decimals?: number, initialValue?: number|null }} [options]
 */
export function createDigitalDisplay(container, options = {}) {
  const { label = "Mesure", unit = "", decimals = 2, initialValue = null } = options;

  const root = document.createElement("div");
  root.className = "instrument-display";

  const labelEl = document.createElement("span");
  labelEl.className = "instrument-display__label";
  labelEl.textContent = label;

  const readoutEl = document.createElement("div");
  readoutEl.className = "instrument-display__readout";

  const valueEl = document.createElement("span");
  valueEl.className = "instrument-display__value";
  valueEl.textContent = formatMeasurement(initialValue, { decimals });

  const unitEl = document.createElement("span");
  unitEl.className = "instrument-display__unit";
  unitEl.textContent = unit;

  readoutEl.append(valueEl, unitEl);
  root.append(labelEl, readoutEl);
  container.appendChild(root);

  return {
    element: root,
    setValue(nextValue) {
      valueEl.textContent = formatMeasurement(nextValue, { decimals });
    },
    setUnit(nextUnit) {
      unitEl.textContent = nextUnit;
    },
    setLabel(nextLabel) {
      labelEl.textContent = nextLabel;
    },
    reset() {
      valueEl.textContent = formatMeasurement(initialValue, { decimals });
    },
    destroy() {
      root.remove();
    },
  };
}

/**
 * Crée une borne de connexion interactive (prête pour le futur système de câblage).
 * @param {HTMLElement} container
 * @param {{ id: string, label?: string, polarity?: 'positive'|'negative'|'signal'|'ground' }} options
 */
export function createTerminal(container, options) {
  const { id, label = id, polarity = "signal" } = options;

  const button = document.createElement("button");
  button.type = "button";
  button.className = `terminal terminal--${polarity}`;
  button.dataset.terminalId = id;

  const dot = document.createElement("span");
  dot.className = "terminal__dot";
  dot.setAttribute("aria-hidden", "true");

  const text = document.createElement("span");
  text.textContent = label;

  button.append(dot, text);
  container.appendChild(button);

  return {
    id,
    element: button,
    setConnected(isConnected) {
      button.classList.toggle("is-connected", Boolean(isConnected));
      button.setAttribute("aria-pressed", String(Boolean(isConnected)));
    },
    destroy() {
      button.remove();
    },
  };
}

/**
 * Crée une jauge linéaire simple.
 * @param {HTMLElement} container
 * @param {{ label?: string, min?: number, max?: number, unit?: string, decimals?: number }} [options]
 */
export function createGauge(container, options = {}) {
  let { label = "Jauge", min = 0, max = 100, unit = "%", decimals = 1 } = options;

  const root = document.createElement("div");
  root.className = "instrument-gauge";

  const header = document.createElement("div");
  header.className = "instrument-gauge__header";

  const labelEl = document.createElement("span");
  labelEl.className = "instrument-gauge__label";
  labelEl.textContent = label;

  const valueEl = document.createElement("span");
  valueEl.className = "instrument-gauge__value";
  valueEl.textContent = `— ${unit}`.trim();

  header.append(labelEl, valueEl);

  const track = document.createElement("div");
  track.className = "instrument-gauge__track";

  const fill = document.createElement("div");
  fill.className = "instrument-gauge__fill";
  track.appendChild(fill);

  const scale = document.createElement("div");
  scale.className = "instrument-gauge__scale";

  const minEl = document.createElement("span");
  minEl.textContent = String(min);
  const maxEl = document.createElement("span");
  maxEl.textContent = String(max);
  scale.append(minEl, maxEl);

  root.append(header, track, scale);
  container.appendChild(root);

  const setValue = (val) => {
    if (typeof val !== "number" || Number.isNaN(val)) {
      fill.style.width = "0%";
      valueEl.textContent = `— ${unit}`.trim();
      return;
    }
    const clamped = Math.max(min, Math.min(max, val));
    const ratio = max > min ? ((clamped - min) / (max - min)) * 100 : 0;
    fill.style.width = `${ratio.toFixed(1)}%`;
    valueEl.textContent = `${formatMeasurement(val, { decimals })} ${unit}`.trim();
  };

  return {
    element: root,
    setValue,
    setRange(nextMin, nextMax) {
      min = nextMin;
      max = nextMax;
      minEl.textContent = String(min);
      maxEl.textContent = String(max);
    },
    reset() {
      setValue(null);
    },
    destroy() {
      root.remove();
    },
  };
}

/**
 * Prépare un emplacement de graphe/oscilloscope basé sur <canvas>.
 * @param {HTMLElement} container
 * @param {{ title?: string, width?: number, height?: number }} [options]
 */
export function createGraphSlot(container, options = {}) {
  const { title = "Graphe", width = 480, height = 200 } = options;

  const root = document.createElement("div");
  root.className = "instrument-graph";

  const viewport = document.createElement("div");
  viewport.className = "instrument-graph__viewport";

  const canvas = document.createElement("canvas");
  canvas.className = "instrument-graph__canvas";
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute("aria-label", title);

  viewport.appendChild(canvas);
  root.appendChild(viewport);
  container.appendChild(root);

  return {
    element: root,
    canvas,
    getContext() {
      return canvas.getContext("2d");
    },
    clear() {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    },
    destroy() {
      root.remove();
    },
  };
}
