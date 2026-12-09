/**
 * shared/assets/erea/connectors.js — Catalogue, géométrie des bornes/raccords
 * et utilitaires de connexion (banane 4 mm & air 6 bar) pour Labos 01, 02 et 03.
 */

export const E = (id, type, terms, o = {}) => ({ id, type, terms, rot: 0, ...o });

export function parseSensorDefaults(id, num) {
  const m = /^([a-zA-Z])([01])$/.exec((id || "").trim());
  if (m) return { cyl: m[1].toUpperCase(), end: Number(m[2]) };
  return { cyl: "A", end: num % 2 === 0 ? 1 : 0 };
}

export const EREA_CATALOG = [
  // Supports & Sources
  {
    key: "panel_beige",
    cat: "sup",
    name: "Plaque de câblage",
    desc: "Platine + fiches",
    prefix: "PL",
    create: (id) => E(id, "panel_beige", [], { isBoard: true, w: 615, h: 615 }),
  },
  {
    key: "psu_erea",
    cat: "sup",
    name: "Alim. EREA 24V DC",
    desc: "Bloc +1 +2 / -1 -2",
    prefix: "PSU",
    create: (id) => E(id, "psu_erea", ["+1", "+2", "-1", "-2"]),
  },
  {
    key: "src",
    cat: "sup",
    name: "Source Air 6 bar",
    desc: "Sortie unique (FRL)",
    prefix: "AIR",
    singleton: true,
    create: (id) => E(id, "src", ["p1"]),
  },
  {
    key: "pneu_tee",
    cat: "sup",
    name: "Raccord en T",
    desc: "Splitter air 3 voies",
    prefix: "T",
    create: (id) => E(id, "pneu_tee", ["p1", "p2", "p3"], { pPress: false }),
  },
  {
    key: "term_block",
    cat: "sup",
    name: "Bornier 4 douilles",
    desc: "Répartiteur électrique",
    prefix: "X",
    create: (id) => E(id, "term_block", ["1", "2", "3", "4"]),
  },
  {
    key: "pneu_manifold",
    cat: "sup",
    name: "Nourrice Air 4v",
    desc: "Répartiteur 4 départs",
    prefix: "N",
    create: (id) => E(id, "pneu_manifold", ["p1", "p2", "p3", "p4"], { pPress: false }),
  },

  // Commande & Relais électriques
  {
    key: "relay_erea",
    cat: "elec_act",
    name: "Relais KA (4 RT)",
    desc: "Bobine + 4 contacts",
    prefix: "KA",
    create: (id, num) =>
      E(
        id,
        "relay_erea",
        ["A1", "A2", "11", "12", "14", "21", "22", "24", "31", "32", "34", "41", "42", "44"],
        { coils: [["A1", "A2"]], on: false, sub: num === 1 ? "KD" : num === 2 ? "KG" : `K${num}` }
      ),
  },
  {
    key: "btn_no_g",
    cat: "elec_cmd",
    name: "Bouton Vert I (NO)",
    desc: "Contact travail 13-14",
    prefix: "S",
    create: (id) => E(id, "btn", ["13", "14"], { no: true, pressed: false, color: "#2fb344", sym: "I" }),
  },
  {
    key: "btn_no_b",
    cat: "elec_cmd",
    name: "Bouton Noir (NO)",
    desc: "Contact travail 13-14",
    prefix: "S",
    create: (id) => E(id, "btn", ["13", "14"], { no: true, pressed: false, color: "#1a1d24", sym: "" }),
  },
  {
    key: "btn_nc_r",
    cat: "elec_cmd",
    name: "Bouton Rouge O (NF)",
    desc: "Contact repos 11-12",
    prefix: "S",
    create: (id) => E(id, "btn", ["11", "12"], { no: false, pressed: false, color: "#e03131", sym: "O" }),
  },
  {
    key: "au",
    cat: "elec_cmd",
    name: "Arrêt d'urgence",
    desc: "Coup de poing NF 11-12",
    prefix: "AU",
    create: (id) => E(id, "au", ["11", "12"], { no: false, pressed: false }),
  },
  {
    key: "lamp_g",
    cat: "elec_act",
    name: "Voyant Vert (H)",
    desc: "Témoin lumineux X1-X2",
    prefix: "H",
    create: (id) => E(id, "lamp", ["X1", "X2"], { coils: [["X1", "X2"]], color: "#2fb344" }),
  },
  {
    key: "lamp_o",
    cat: "elec_act",
    name: "Voyant Orange (H)",
    desc: "Témoin lumineux X1-X2",
    prefix: "H",
    create: (id) => E(id, "lamp", ["X1", "X2"], { coils: [["X1", "X2"]], color: "#f59f00" }),
  },
  {
    key: "lamp_r",
    cat: "elec_act",
    name: "Voyant Rouge (H)",
    desc: "Témoin lumineux X1-X2",
    prefix: "H",
    create: (id) => E(id, "lamp", ["X1", "X2"], { coils: [["X1", "X2"]], color: "#e03131" }),
  },
  {
    key: "motor",
    cat: "elec_act",
    name: "Moteur CC (M)",
    desc: "Moteur 24V M+ / M-",
    prefix: "M",
    create: (id) => E(id, "motor", ["M+", "M-"], { coils: [["M+", "M-"]], dir: 0, a: 0 }),
  },
  {
    key: "sens",
    cat: "elec_cmd",
    name: "Fin de course élec.",
    desc: "Galet C / NF / NO",
    prefix: "a",
    create: (id, num) => {
      const def = parseSensorDefaults(id, num);
      return E(id, "sens", ["C", "NF", "NO"], { cyl: def.cyl, end: def.end, pressed: false, manualPressed: false });
    },
  },

  // Pneumatique & Électropneumatique
  {
    key: "cyl_d",
    cat: "pneu_act",
    name: "Vérin Double Effet",
    desc: "Orifices + et − (A+/A−)",
    prefix: "A",
    create: (id) => E(id, "cyl", ["p+", "p-"], { pos: 0, single: false }),
  },
  {
    key: "cyl_s",
    cat: "pneu_act",
    name: "Vérin Simple Effet",
    desc: "Rappel ressort (A+)",
    prefix: "A",
    create: (id) => E(id, "cyl", ["p+"], { pos: 0, single: true }),
  },
  {
    key: "v52",
    cat: "pneu_act",
    name: "Distributeur 5/2 Air",
    desc: "Pilotage air 14 / 12",
    prefix: "D",
    create: (id) => E(id, "v52", ["p1", "p2", "p4", "p14", "p12"], { s: 2, conflict: false }),
  },
  {
    key: "v52e",
    cat: "pneu_act",
    name: "Électrovanne 5/2",
    desc: "Bistable bobines Y1/Y2",
    prefix: "V",
    create: (id) =>
      E(id, "v52e", ["p1", "p2", "p4", "Y1a", "Y1b", "Y2a", "Y2b"], {
        s: 2,
        conflict: false,
        coils: [["Y1a", "Y1b"], ["Y2a", "Y2b"]],
      }),
  },
  {
    key: "v32e",
    cat: "pneu_act",
    name: "Électrovanne 3/2",
    desc: "Monostable ressort Y",
    prefix: "YV",
    create: (id) => E(id, "v32e", ["pP", "pA", "Ya", "Yb"], { on: false, coils: [["Ya", "Yb"]] }),
  },
  {
    key: "v32m",
    cat: "pneu_cmd",
    name: "Poussoir 3/2 Pneu.",
    desc: "Entrée P → Sortie A",
    prefix: "m",
    create: (id) => E(id, "v32m", ["pP", "pA"], { pressed: false }),
  },
  {
    key: "v32s",
    cat: "pneu_cmd",
    name: "Capteur Galet 3/2",
    desc: "Fin de course air P→A",
    prefix: "a",
    create: (id, num) => {
      const def = parseSensorDefaults(id, num);
      return E(id, "v32s", ["pP", "pA"], { cyl: def.cyl, end: def.end, pressed: false, manualPressed: false });
    },
  },
  {
    key: "pneu_and",
    cat: "pneu_cmd",
    name: "Cellule ET (Air)",
    desc: "Sortie S = A · B",
    prefix: "ET",
    create: (id) => E(id, "pneu_and", ["pA", "pB", "pS"], { on: false }),
  },
  {
    key: "pneu_or",
    cat: "pneu_cmd",
    name: "Cellule OU (Air)",
    desc: "Sortie S = A + B",
    prefix: "OU",
    create: (id) => E(id, "pneu_or", ["pA", "pB", "pS"], { on: false }),
  },
];


export function geo(c) {
  const T = c.type;
  const q = c.terms;
  if (T === "panel_beige") return { w: c.w || 615, h: c.h || 615, t: [] };
  if (T === "psu_erea") {
    return {
      w: 164,
      h: 272,
      t: [
        ["+1", 35, 23, "u"],
        ["+2", 53, 23, "u"],
        ["-1", 35, 249, "d"],
        ["-2", 53, 249, "d"],
      ],
    };
  }
  if (T === "lamp") return { w: 120, h: 66, t: [[q[0], 16, 36, "u"], [q[1], 104, 36, "u"]] };
  if (T === "btn") return { w: 124, h: 66, t: [[q[0], 16, 36, "u"], [q[1], 108, 36, "u"]] };
  if (T === "au") return { w: 132, h: 166, t: [["11", 42, 22, "u"], ["12", 90, 22, "u"]] };
  if (T === "motor") return { w: 124, h: 66, t: [["M+", 16, 38, "u"], ["M-", 108, 38, "u"]] };
  if (T === "relay_erea") {
    const terms = [["A1", 155, 34, "u"], ["A2", 155, 112, "d"]];
    [248, 348, 448, 548].forEach((cx, idx) => {
      const g = idx + 1;
      terms.push([`${g}1`, cx, 34, "u"]);
      terms.push([`${g}2`, cx - 22, 112, "d"]);
      terms.push([`${g}4`, cx + 22, 112, "d"]);
    });
    return { w: 590, h: 140, t: terms };
  }
  if (T === "term_block") {
    return { w: 140, h: 48, t: [["1", 20, 24, "u"], ["2", 53, 24, "u"], ["3", 86, 24, "u"], ["4", 119, 24, "u"]] };
  }
  if (T === "pneu_tee") {
    return { w: 88, h: 68, t: [["p1", 12, 24, "l"], ["p2", 76, 24, "r"], ["p3", 44, 58, "d"]] };
  }
  if (T === "pneu_manifold") {
    return { w: 144, h: 52, t: [["p1", 22, 28, "d"], ["p2", 56, 28, "d"], ["p3", 90, 28, "d"], ["p4", 124, 28, "d"]] };
  }
  if (T === "src") return { w: 152, h: 86, t: [["p1", 76, 80, "d"]] };
  if (T === "cyl") return { w: 230, h: 88, t: c.single ? [["p+", 32, 14, "u"]] : [["p+", 32, 14, "u"], ["p-", 118, 14, "u"]] };
  if (T === "v52") return { w: 190, h: 100, t: [["p4", 65, 14, "u"], ["p2", 125, 14, "u"], ["p1", 95, 94, "d"], ["p14", 14, 55, "l"], ["p12", 176, 55, "r"]] };
  if (T === "v52e") {
    return {
      w: 190,
      h: 100,
      t: [["p4", 65, 14, "u"], ["p2", 125, 14, "u"], ["p1", 95, 94, "d"], [q[3], 16, 38, "l"], [q[4], 16, 72, "l"], [q[5], 174, 38, "r"], [q[6], 174, 72, "r"]],
    };
  }
  if (T === "v32e") return { w: 160, h: 100, t: [["pA", 60, 14, "u"], ["pP", 60, 94, "d"], ["Ya", 12, 38, "l"], ["Yb", 12, 72, "l"]] };
  if (T === "sens") return { w: 112, h: 86, t: [["C", 20, 76, "d"], ["NF", 56, 76, "d"], ["NO", 92, 76, "d"]] };
  if (T === "pneu_and" || T === "pneu_or") {
    return { w: 120, h: 82, t: [["pS", 60, 14, "u"], ["pA", 20, 68, "d"], ["pB", 100, 68, "d"]] };
  }
  return { w: 112, h: 86, t: [["pP", 28, 76, "d"], ["pA", 84, 76, "d"]] };
}

export function rotatePoint(tx, ty, cx, cy, rot) {
  const r = ((rot || 0) % 360 + 360) % 360;
  if (r === 90) return [cx - (ty - cy), cy + (tx - cx)];
  if (r === 180) return [cx - (tx - cx), cy - (ty - cy)];
  if (r === 270) return [cx + (ty - cy), cy - (tx - cx)];
  return [tx, ty];
}


export const isPneuTerm = (fullId) => (fullId.split(".")[1] || "").startsWith("p");

export function termLabel(t, type) {
  if (type === "src" && t === "p1") return "P";
  return ({ po1: "1", po2: "2", po3: "3", po4: "4", pP: "P", pA: "A", pB: "B", pS: "S" }[t]) || (t[0] === "p" ? t.slice(1) : t);
}

export function plugSvg(p, ctl, color, isAir) {
  const ang = (Math.atan2(ctl[1] - p[1], ctl[0] - p[0]) * 180) / Math.PI;
  if (isAir) {
    return `<g transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) rotate(${ang.toFixed(1)})" pointer-events="none">
      <rect x="1" y="-4.6" width="12" height="9.2" rx="2" fill="#0284c7" stroke="#0c4a6e" stroke-width="1"/>
      <rect x="1" y="-5.6" width="3.5" height="11.2" rx="1" fill="#e2e8f0" stroke="#0f172a" stroke-width="0.8"/>
    </g>`;
  }
  return `<g transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) rotate(${ang.toFixed(1)})" pointer-events="none">
    <rect x="2" y="-4.2" width="15" height="8.4" rx="2.2" fill="${color}" stroke="#0b0f14" stroke-width="1"/>
    <rect x="2" y="-5.3" width="3.4" height="10.6" rx="1" fill="#c9ced6" stroke="#0b0f14" stroke-width="0.9"/>
    <rect x="7" y="-3.4" width="8" height="1.5" rx="0.7" fill="#ffffff" opacity="0.3"/>
    <rect x="16" y="-2.6" width="4" height="5.2" rx="1.5" fill="#0b0f14" opacity="0.85"/>
  </g>`;
}

export function renderTerminalsSvg(c, G) {
  return G.t
    .map(([t, tx, ty, dir]) => {
      const isPn = t[0] === "p";
      const cls = isPn ? "term-pneu" : "";
      const lx = tx + (dir === "l" ? -14 : dir === "r" ? 14 : 0);
      const ly = ty + (dir === "u" ? -13 : dir === "d" ? 21 : 4);
      const anchor = dir === "l" ? "end" : dir === "r" ? "start" : "middle";
      return `
        <g class="term-group ${cls}" data-id="${c.id}.${t}">
          <circle class="term-outer" cx="${tx}" cy="${ty}" r="8"/>
          <circle class="term-inner" cx="${tx}" cy="${ty}" r="4.5"/>
          <text class="tl" x="${lx}" y="${ly}" text-anchor="${anchor}">${termLabel(t, c.type)}</text>
        </g>
      `;
    })
    .join("");
}

export function createEreaConnectors(allowedKeys = []) {
  const catalog = EREA_CATALOG.filter((item) => allowedKeys.includes(item.key));
  return {
    allowedKeys,
    catalog,
    geo,
    rotatePoint,
    isPneuTerm,
    termLabel,
    plugSvg,
    renderTerminalsSvg,
  };
}
