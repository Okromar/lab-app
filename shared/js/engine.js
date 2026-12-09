// Bus d'événements et boucle de simulation temps réel.

export class EventBus {
  constructor() {
    /** @type {Map<string, Set<Function>>} */
    this.listeners = new Map();
  }

  on(eventName, handler) {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName).add(handler);
    return () => this.off(eventName, handler);
  }

  off(eventName, handler) {
    const handlers = this.listeners.get(eventName);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  emit(eventName, payload) {
    const handlers = this.listeners.get(eventName);
    if (!handlers) return;
    handlers.forEach((handler) => handler(payload));
  }

  clear() {
    this.listeners.clear();
  }
}

export class SimulationEngine {
  /**
   * @param {{ id?: string, initialState?: Record<string, any> }} [config]
   */
  constructor(config = {}) {
    this.id = config.id || "unnamed-engine";
    this.bus = new EventBus();
    this.state = { ...(config.initialState || {}) };
    this.manips = new Map();
    this.activeManipId = null;

    this._running = false;
    this._rafId = null;
    this._lastTimestamp = 0;
  }

  /**
   * Enregistre une configuration de manipulation (ex: "1", "2", "3").
   * @param {string} manipId
   * @param {{ label?: string, setup?: Function, step?: Function, reset?: Function }} manipConfig
   */
  registerManip(manipId, manipConfig = {}) {
    this.manips.set(String(manipId), {
      id: String(manipId),
      label: manipConfig.label || `Manipulation ${manipId}`,
      setup: manipConfig.setup || null,
      step: manipConfig.step || null,
      reset: manipConfig.reset || null,
    });
    return this;
  }

  /**
   * Sélectionne une manipulation enregistrée.
   * @param {string} manipId
   */
  selectManip(manipId) {
    const key = String(manipId);
    const manip = this.manips.get(key) || null;
    this.activeManipId = manip ? manip.id : key;

    if (manip && typeof manip.setup === "function") {
      manip.setup(this);
    }

    this.bus.emit("manip:change", {
      manipId: this.activeManipId,
      manip,
    });
    return manip;
  }

  getActiveManip() {
    return this.manips.get(this.activeManipId) || null;
  }

  /**
   * Met à jour l'état partagé du moteur et notifie les abonnés.
   * @param {Record<string, any>} patch
   */
  setState(patch) {
    Object.assign(this.state, patch);
    this.bus.emit("state:change", { ...this.state });
  }

  /**
   * Démarre la boucle d'animation (prête pour les futures simulations temps réel).
   */
  start() {
    if (this._running) return;
    this._running = true;
    this._lastTimestamp = performance.now();
    this.bus.emit("engine:start", { id: this.id });

    const tick = (timestamp) => {
      if (!this._running) return;
      const dt = Math.min((timestamp - this._lastTimestamp) / 1000, 0.1);
      this._lastTimestamp = timestamp;
      this.step(dt);
      this._rafId = window.requestAnimationFrame(tick);
    };

    this._rafId = window.requestAnimationFrame(tick);
  }

  pause() {
    if (!this._running) return;
    this._running = false;
    if (this._rafId !== null) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this.bus.emit("engine:pause", { id: this.id });
  }

  reset() {
    const active = this.getActiveManip();
    if (active && typeof active.reset === "function") {
      active.reset(this);
    }
    this.bus.emit("engine:reset", { id: this.id, manipId: this.activeManipId });
  }

  /**
   * Exécute un pas de simulation (délégué à la manip active si définie).
   * @param {number} dt Delta temps en secondes
   */
  step(dt) {
    const active = this.getActiveManip();
    if (active && typeof active.step === "function") {
      active.step(dt, this);
    }
    this.bus.emit("engine:step", { dt });
  }

  destroy() {
    this.pause();
    this.bus.clear();
    this.manips.clear();
  }
}

export function createEngine(config = {}) {
  return new SimulationEngine(config);
}
