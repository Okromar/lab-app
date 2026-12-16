export const C = (id, type, terms, o = {}) => ({ id, type, terms, rot: 0, ...o });

export const DUCTS = Object.freeze({
  panelX: 342,
  panelY: 42,
  panelW: 798,
  panelH: 632,
  topY: 78,
  midY: 282,
  botY: 502,
  leftX: 372,
  rightX: 1108,
  boxX: 28,
  boxY: 44,
  boxW: 280,
  boxH: 392,
  boxChannelX: 254,
});

export const INDUS_CATALOG = [

  {
    key: "diff",
    cat: "prot",
    name: "Différentiel Q0",
    desc: "Protection Q0 (1-2 / 3-4)",
    prefix: "Q",
    create: (id) => C(id, "diff", ["1", "2", "3", "4"], { closed: true }),
  },
  {
    key: "mcb",
    cat: "prot",
    name: "Disjoncteur C6",
    desc: "Magnétothermique Q1",
    prefix: "Q",
    create: (id) => C(id, "mcb", ["1", "2", "3", "4"], { closed: true }),
  },
  {
    key: "contactor",
    cat: "din",
    name: "Contacteur",
    desc: "A1-A2, 13-14, 21-22, 33-34",
    prefix: "KM",
    create: (id) =>
      C(id, "contactor", ["A1", "13", "21", "33", "A2", "14", "22", "34"], {
        coils: [["A1", "A2"]],
        on: false,
      }),
  },
  {
    key: "aux_block",
    cat: "din",
    name: "Bloc Auxiliaire",
    desc: "Additif sur KM : 53-54, 61-62, 71-72, 83-84",
    prefix: "AUX",
    attachTo: "contactor",
    create: (id) =>
      C(id, "aux_block", ["53", "61", "71", "83", "54", "62", "72", "84"], {}),
  },
  {
    key: "timer",
    cat: "din",
    name: "Temporisateur",
    desc: "KT1, 55-56 NF / 67-68 NO",
    prefix: "KT",
    create: (id) =>
      C(id, "timer", ["A1", "55", "67", "A2", "56", "68"], {
        coils: [["A1", "A2"]],
        on: false,
        delay: 3.0,
        elapsed: 0,
        timedOut: false,
      }),
  },
  {
    key: "thermal",
    cat: "din",
    name: "Relais Thermique",
    desc: "F1, 95-96 NF / 97-98 NO",
    prefix: "F",
    create: (id) => C(id, "thermal", ["95", "96", "97", "98"], { tripped: false }),
  },

  {
    key: "btn_no",
    cat: "cmd",
    name: "Poussoir Vert (NO)",
    desc: "Marche S1/S2, 13-14",
    prefix: "S",
    create: (id) => C(id, "btn", ["13", "14"], { no: true, pressed: false, color: "#16a34a", sym: "I" }),
  },
  {
    key: "btn_nc",
    cat: "cmd",
    name: "Poussoir Rouge (NF)",
    desc: "Arrêt S0, 11-12",
    prefix: "S",
    create: (id) => C(id, "btn", ["11", "12"], { no: false, pressed: false, color: "#dc2626", sym: "O" }),
  },
  {
    key: "au",
    cat: "cmd",
    name: "Arrêt d'urgence",
    desc: "Coup de poing NF 11-12",
    prefix: "AU",
    create: (id) => C(id, "au", ["11", "12"], { no: false, pressed: false }),
  },
  {
    key: "led_g",
    cat: "cmd",
    name: "Voyant LED Vert",
    desc: "Marche H1, X1-X2",
    prefix: "H",
    create: (id) => C(id, "lamp", ["X1", "X2"], { coils: [["X1", "X2"]], color: "#16a34a", on: false }),
  },
  {
    key: "led_r",
    cat: "cmd",
    name: "Voyant LED Rouge",
    desc: "Défaut H2, X1-X2",
    prefix: "H",
    create: (id) => C(id, "lamp", ["X1", "X2"], { coils: [["X1", "X2"]], color: "#dc2626", on: false }),
  },
  {
    key: "led_o",
    cat: "cmd",
    name: "Voyant LED Orange",
    desc: "Témoin H3, X1-X2",
    prefix: "H",
    create: (id) => C(id, "lamp", ["X1", "X2"], { coils: [["X1", "X2"]], color: "#ea580c", on: false }),
  },
];

export function geo(c) {
  switch (c.type) {
    case "diff":
      return {
        w: 112,
        h: 122,
        t: [
          ["1", 32, 12, "u"],
          ["3", 80, 12, "u"],
          ["2", 32, 110, "d"],
          ["4", 80, 110, "d"],
        ],
      };
    case "mcb":
      return {
        w: 84,
        h: 122,
        t: [
          ["1", 24, 12, "u"],
          ["3", 60, 12, "u"],
          ["2", 24, 110, "d"],
          ["4", 60, 110, "d"],
        ],
      };
    case "contactor": {
      const baseT = [
        ["A1", 18, 12, "u"],
        ["13", 50, 12, "u"],
        ["21", 82, 12, "u"],
        ["33", 114, 12, "u"],
        ["A2", 18, 114, "d"],
        ["14", 50, 114, "d"],
        ["22", 82, 114, "d"],
        ["34", 114, 114, "d"],
      ];
      if (c.hasAux) {
        baseT.push(
          ["53", 24, 44, "u"],
          ["61", 52, 44, "u"],
          ["71", 80, 44, "u"],
          ["83", 108, 44, "u"],
          ["54", 24, 82, "d"],
          ["62", 52, 82, "d"],
          ["72", 80, 82, "d"],
          ["84", 108, 82, "d"]
        );
      }
      return { w: 132, h: 126, t: baseT };
    }
    case "aux_block":
      return {
        w: 118,
        h: 74,
        t: [
          ["53", 17, 18, "u"],
          ["61", 45, 18, "u"],
          ["71", 73, 18, "u"],
          ["83", 101, 18, "u"],
          ["54", 17, 56, "d"],
          ["62", 45, 56, "d"],
          ["72", 73, 56, "d"],
          ["84", 101, 56, "d"],
        ],
      };
    case "timer":
      return {
        w: 116,
        h: 126,
        t: [
          ["A1", 22, 12, "u"],
          ["55", 58, 12, "u"],
          ["67", 94, 12, "u"],
          ["A2", 22, 114, "d"],
          ["56", 58, 114, "d"],
          ["68", 94, 114, "d"],
        ],
      };
    case "thermal":
      return {
        w: 116,
        h: 118,
        t: [
          ["95", 20, 106, "d"],
          ["96", 46, 106, "d"],
          ["97", 72, 106, "d"],
          ["98", 98, 106, "d"],
        ],
      };
    case "tb_x21":
      return {
        w: 130,
        h: 72,
        t: [
          ["1", 19, 14, "u"],
          ["2", 42, 14, "u"],
          ["3", 65, 14, "u"],
          ["4", 88, 14, "u"],
          ["5", 111, 14, "u"],
        ],
      };
    case "tb_x23":
      return {
        w: 153,
        h: 72,
        t: [
          ["1", 19, 14, "u"],
          ["2", 42, 14, "u"],
          ["3", 65, 14, "u"],
          ["4", 88, 14, "u"],
          ["5", 111, 14, "u"],
          ["6", 134, 14, "u"],
        ],
      };
    case "tb_x22":
      return {
        w: 228,
        h: 72,
        t: Array.from({ length: 10 }, (_, i) => [String(i + 1), 16.5 + i * 21.5, 14, "u"]),
      };
    case "p2_x22":
      return {
        w: 245,
        h: 64,
        t: Array.from({ length: 10 }, (_, i) => [String(i + 1), 16.5 + i * 23.5, 12, "u"]),
      };
    case "btn":
    case "au":
      return {
        w: 96,
        h: 62,
        t: [
          [c.terms[0], 14, 34, "l"],
          [c.terms[1], 82, 34, "r"],
        ],
      };
    case "lamp":
      return {
        w: 96,
        h: 62,
        t: [
          ["X1", 14, 34, "l"],
          ["X2", 82, 34, "r"],
        ],
      };
    case "motor3":
      return { w: 266, h: 176, t: [] };
    default:
      return { w: 100, h: 80, t: [] };
  }
}

export function rotatePoint(tx, ty, cx, cy, rot) {
  const r = ((rot || 0) % 360 + 360) % 360;
  if (r === 90) return [cx - (ty - cy), cy + (tx - cx)];
  if (r === 180) return [cx - (tx - cx), cy - (ty - cy)];
  if (r === 270) return [cx + (ty - cy), cy - (tx - cx)];
  return [tx, ty];
}

function chooseHorizontalDuct(pt, dir) {
  const { topY, midY, botY } = DUCTS;
  if (pt[1] > 520) return botY;
  if (pt[1] < 260) return dir === "u" ? topY : midY;
  return dir === "u" ? midY : botY;
}

function simplifyPts(pts) {
  const out = [];
  for (const p of pts) {
    if (!out.length || Math.hypot(p[0] - out[out.length - 1][0], p[1] - out[out.length - 1][1]) > 2) {
      out.push([Math.round(p[0]), Math.round(p[1])]);
    }
  }

  const res = [];
  for (let i = 0; i < out.length; i += 1) {
    if (i > 0 && i < out.length - 1) {
      const a = res[res.length - 1];
      const b = out[i];
      const c = out[i + 1];
      const sameX = Math.abs(a[0] - b[0]) < 2 && Math.abs(b[0] - c[0]) < 2;
      const sameY = Math.abs(a[1] - b[1]) < 2 && Math.abs(b[1] - c[1]) < 2;
      if (sameX || sameY) continue;
    }
    res.push(out[i]);
  }
  return res;
}

export function computeDuctRoute(pA, pB, dirA, dirB, wireIdx) {
  const { leftX, rightX, boxX, boxW, boxChannelX } = DUCTS;
  const lane = ((wireIdx % 7) - 3) * 2.6;
  const inBoxA = pA[0] < boxX + boxW + 10;
  const inBoxB = pB[0] < boxX + boxW + 10;

  if (inBoxA && inBoxB) {
    const midY = pA[1] > 320 || pB[1] > 320 ? 344 + lane : Math.round((pA[1] + pB[1]) / 2 + lane);
    if (Math.abs(pA[1] - pB[1]) < 8) {
      const yOff = pA[1] > 320 ? -18 + lane * 0.6 : 18 + lane;
      return simplifyPts([pA, [pA[0], pA[1] + yOff], [pB[0], pB[1] + yOff], pB]).slice(1, -1);
    }
    const chX = Math.abs(pA[0] - pB[0]) < 16 ? pA[0] : boxChannelX + lane;
    if (pA[1] > 320) {
      return simplifyPts([pA, [pA[0], midY], [pB[0], midY], pB]).slice(1, -1);
    }
    if (pB[1] > 320) {
      return simplifyPts([pA, [pA[0], midY], [pB[0], midY], pB]).slice(1, -1);
    }
    return simplifyPts([pA, [chX, pA[1]], [chX, pB[1]], pB]).slice(1, -1);
  }

  const dYA = chooseHorizontalDuct(pA, dirA) + lane;
  const dYB = chooseHorizontalDuct(pB, dirB) + lane;

  const full = [pA];
  if (inBoxA) {
    const vx = leftX + lane;
    full.push([vx, pA[1]], [vx, dYB], [pB[0], dYB], pB);
    return simplifyPts(full).slice(1, -1);
  }
  if (inBoxB) {
    const vx = leftX + lane;
    full.push([pA[0], dYA], [vx, dYA], [vx, pB[1]], pB);
    return simplifyPts(full).slice(1, -1);
  }

  if (Math.abs(dYA - dYB) < 12) {
    full.push([pA[0], dYA], [pB[0], dYA], pB);
  } else {

    const distLeft = Math.abs(pA[0] - leftX) + Math.abs(pB[0] - leftX);
    const distRight = Math.abs(pA[0] - rightX) + Math.abs(pB[0] - rightX);
    const vx = (distLeft <= distRight ? leftX : rightX) + lane;
    full.push([pA[0], dYA], [vx, dYA], [vx, dYB], [pB[0], dYB], pB);
  }
  return simplifyPts(full).slice(1, -1);
}

function terminalTitle(c, t) {
  if (c.type === "tb_x21") {
    const roles = { "1": "Phase L (Alimentation)", "2": "Phase L2 / Distribution", "3": "Phase L3 / Distribution", "4": "Neutre N (0 V)", "5": "Terre PE" };
    return `${c.id}:${t} — ${roles[t] || "Alimentation"}`;
  }
  if (c.type === "tb_x23") {
    const roles = { "1": "U1 / L1 Puissance", "2": "V1 / L2 Puissance", "3": "W1 / L3 Puissance", "4": "Distribution 4", "5": "Neutre N", "6": "Terre PE" };
    return `${c.id}:${t} — ${roles[t] || "Puissance"}`;
  }
  if (c.type === "tb_x22") return `X22:${t} ↔ Poste 2 borne ${t} (Gaine verte)`;
  if (c.type === "p2_x22") return `Poste 2 X22:${t} ↔ Tableau X22:${t} (Gaine verte)`;
  return `${c.id}.${t}`;
}

const AUX_TERMS = new Set(["53", "61", "71", "83", "54", "62", "72", "84"]);

export function renderTerminalsSvg(c, G) {
  const isTightTb = c.type === "tb_x22" || c.type === "p2_x22";
  return G.t
    .map(([t, tx, ty, dir]) => {
      const isAux = (c.type === "contactor" && AUX_TERMS.has(t)) || c.type === "aux_block";
      const hitR = isAux ? 8.6 : isTightTb ? 9.2 : 10.5;
      const outerR = isAux ? 5.6 : 6.8;
      const innerR = isAux ? 3.0 : 3.6;
      const lx = tx + (dir === "l" ? -13 : dir === "r" ? 13 : 0);
      const ly = ty + (dir === "u" ? -11 : dir === "d" ? 18 : 3);
      const anchor = dir === "l" ? "end" : dir === "r" ? "start" : "middle";
      const hideLabel =
        isAux || c.type === "tb_x21" || c.type === "tb_x23" || c.type === "tb_x22" || c.type === "p2_x22";
      return `
        <g class="term-group" data-id="${c.id}.${t}">
          <title>${terminalTitle(c, t)}</title>
          <circle class="term-hit" cx="${tx}" cy="${ty}" r="${hitR}" fill="transparent"/>
          <circle class="term-outer" cx="${tx}" cy="${ty}" r="${outerR}"/>
          <circle class="term-inner" cx="${tx}" cy="${ty}" r="${innerR}"/>
          ${hideLabel ? "" : `<text class="tl" x="${lx}" y="${ly}" text-anchor="${anchor}">${t}</text>`}
        </g>
      `;
    })
    .join("");
}

export function createIndusConnectors({ allowedKeys = [], initialComps = [] } = {}) {
  const catalog = INDUS_CATALOG.filter((item) => allowedKeys.includes(item.key));
  return {
    DUCTS,
    allowedKeys,
    catalog,
    initialComps,
    geo,
    rotatePoint,
    computeDuctRoute,
    renderTerminalsSvg,
  };
}
