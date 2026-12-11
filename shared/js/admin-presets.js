/**
 * shared/js/admin-presets.js — Catalogue complet des schémas de test validés
 * pour le Mode Admin (au moins 2 montages complets et testables pour chacun des 9 labos).
 */

import { EREA_CATALOG } from "../assets/erea/connectors.js";
import { INDUS_CATALOG } from "../assets/indus/connectors.js";

const EREA_BY_KEY = Object.fromEntries(EREA_CATALOG.map((i) => [i.key, i]));
const INDUS_BY_KEY = Object.fromEntries(INDUS_CATALOG.map((i) => [i.key, i]));

function ereaComp(key, id, x, y, extra = {}) {
  const item = EREA_BY_KEY[key];
  if (!item) throw new Error(`Unknown EREA key: ${key}`);
  const num = Number((id.match(/\d+$/) || [1])[0]);
  return { ...item.create(id, num), x, y, ...extra };
}

function indusComp(key, id, x, y, extra = {}) {
  const item = INDUS_BY_KEY[key];
  if (!item) throw new Error(`Unknown INDUS key: ${key}`);
  return { ...item.create(id, 1), x, y, ...extra };
}

/* =========================================================================
 * LABO 1 : EREA (Labos 01, 02, 03)
 * ========================================================================= */
export const EREA_ADMIN_PRESETS = {
  elec: [
    {
      id: "lab01-automaintien",
      title: "Test 1 · Auto-maintien KA1 + Voyant H1",
      desc: "Montage marche/arrêt S1/S0 avec auto-maintien par contact 11-14 de KA1 et voyant vert H1 sur 21-24.",
      testHint: "Cliquez S1 → KA1 colle et H1 reste allumé ; cliquez S0 pour couper.",
      build: () => ({
        comps: [
          ereaComp("panel_beige", "PL1", 56, 36),
          ereaComp("psu_erea", "PSU1", 92, 74),
          ereaComp("btn_nc_r", "S0", 290, 88),
          ereaComp("btn_no_g", "S1", 450, 88),
          ereaComp("relay_erea", "KA1", 120, 270),
          ereaComp("lamp_g", "H1", 460, 300),
        ],
        wires: [
          { a: "PSU1.+1", b: "S0.11", col: "#d92626" },
          { a: "S0.12", b: "S1.13", col: "#d92626" },
          { a: "S1.14", b: "KA1.A1", col: "#d92626" },
          { a: "KA1.A2", b: "PSU1.-1", col: "#2563eb" },
          // Auto-maintien 11-14
          { a: "S0.12", b: "KA1.11", col: "#f59e0b" },
          { a: "KA1.14", b: "KA1.A1", col: "#f59e0b" },
          // Voyant H1 via 21-24
          { a: "PSU1.+2", b: "KA1.21", col: "#d92626" },
          { a: "KA1.24", b: "H1.X1", col: "#16a34a" },
          { a: "H1.X2", b: "PSU1.-2", col: "#2563eb" },
        ],
      }),
    },
    {
      id: "lab01-moteur-2sens",
      title: "Test 2 · Moteur CC 2 sens + Verrouillage NF",
      desc: "Inversion de polarité sur moteur M1 via relais KD (KA1) / KG (KA2) avec verrouillage croisé 11-12.",
      testHint: "Maintenez S1 (sens horaire) ou S2 (sens antihoraire) ; Maj+clic sur S1/S2 pour tester le verrouillage.",
      build: () => ({
        comps: [
          ereaComp("panel_beige", "PL1", 40, 32),
          ereaComp("psu_erea", "PSU1", 72, 64),
          ereaComp("btn_nc_r", "S0", 252, 74),
          ereaComp("btn_no_g", "S1", 390, 74),
          ereaComp("btn_no_b", "S2", 522, 74),
          ereaComp("relay_erea", "KA1", 78, 250, { sub: "KD" }),
          ereaComp("relay_erea", "KA2", 342, 250, { sub: "KG" }),
          ereaComp("motor", "M1", 448, 494),
        ],
        wires: [
          { a: "PSU1.+1", b: "S0.11", col: "#d92626" },
          { a: "S0.12", b: "S1.13", col: "#d92626" },
          { a: "S0.12", b: "S2.13", col: "#d92626" },
          // Commande KD verrouillée par KA2.11-12
          { a: "S1.14", b: "KA2.11", col: "#f59e0b" },
          { a: "KA2.12", b: "KA1.A1", col: "#f59e0b" },
          { a: "KA1.A2", b: "PSU1.-1", col: "#2563eb" },
          // Commande KG verrouillée par KA1.11-12
          { a: "S2.14", b: "KA1.11", col: "#16a34a" },
          { a: "KA1.12", b: "KA2.A1", col: "#16a34a" },
          { a: "KA2.A2", b: "PSU1.-1", col: "#2563eb" },
          // Pont en H moteur M1
          { a: "PSU1.+2", b: "KA1.21", col: "#d92626" },
          { a: "KA1.24", b: "M1.M+", col: "#d92626" },
          { a: "PSU1.-2", b: "KA1.31", col: "#2563eb" },
          { a: "KA1.34", b: "M1.M-", col: "#2563eb" },
          { a: "PSU1.+2", b: "KA2.21", col: "#d92626" },
          { a: "KA2.24", b: "M1.M-", col: "#9333ea" },
          { a: "PSU1.-2", b: "KA2.31", col: "#2563eb" },
          { a: "KA2.34", b: "M1.M+", col: "#0284c7" },
        ],
      }),
    },
  ],

  pneu: [
    {
      id: "lab02-v52-manuel",
      title: "Test 1 · Vérin Double Effet A sur 5/2 (m1/m2)",
      desc: "Source 6 bar + nourrice N1 alimentant le distributeur bistable 5/2 D1 et deux poussoirs 3/2 m1/m2.",
      testHint: "Appuyez sur m1 pour faire sortir le vérin A, puis sur m2 pour le faire rentrer.",
      build: () => ({
        comps: [
          ereaComp("src", "AIR1", 64, 460),
          ereaComp("pneu_manifold", "N1", 210, 470),
          ereaComp("v32m", "m1", 120, 270),
          ereaComp("v32m", "m2", 520, 270),
          ereaComp("v52", "D1", 310, 250),
          ereaComp("cyl_d", "A", 280, 74),
        ],
        wires: [
          { a: "AIR1.p1", b: "N1.p1", col: "#0284c7" },
          { a: "N1.p2", b: "D1.p1", col: "#0284c7" },
          { a: "N1.p3", b: "m1.pP", col: "#0284c7" },
          { a: "N1.p4", b: "m2.pP", col: "#0284c7" },
          { a: "m1.pA", b: "D1.p14", col: "#0ea5e9" },
          { a: "m2.pA", b: "D1.p12", col: "#0ea5e9" },
          { a: "D1.p4", b: "A.p+", col: "#0284c7" },
          { a: "D1.p2", b: "A.p-", col: "#0284c7" },
        ],
      }),
    },
    {
      id: "lab02-bimanuelle-auto",
      title: "Test 2 · Bimanuelle (Cellule ET) + Retour auto a1",
      desc: "Sortie du vérin A par commande ET (m1 · m2) et rentrée automatique dès activation du galet fin de course a1.",
      testHint: "Verrouillez m1 (Maj+clic) puis cliquez m2 → A sort jusqu'à a1 et rentre automatiquement !",
      build: () => ({
        comps: [
          ereaComp("src", "AIR1", 44, 490),
          ereaComp("pneu_manifold", "N1", 185, 500),
          ereaComp("pneu_tee", "T1", 120, 390),
          ereaComp("v32m", "m1", 56, 260),
          ereaComp("v32m", "m2", 184, 260),
          ereaComp("pneu_and", "ET1", 126, 146),
          ereaComp("v52", "D1", 360, 254),
          ereaComp("v32s", "a1", 560, 260, { cyl: "A", end: 1 }),
          ereaComp("cyl_d", "A", 336, 68),
        ],
        wires: [
          { a: "AIR1.p1", b: "N1.p1", col: "#0284c7" },
          { a: "N1.p2", b: "D1.p1", col: "#0284c7" },
          { a: "N1.p3", b: "T1.p1", col: "#0284c7" },
          { a: "N1.p4", b: "a1.pP", col: "#0284c7" },
          { a: "T1.p2", b: "m1.pP", col: "#0284c7" },
          { a: "T1.p3", b: "m2.pP", col: "#0284c7" },
          { a: "m1.pA", b: "ET1.pA", col: "#0ea5e9" },
          { a: "m2.pA", b: "ET1.pB", col: "#0ea5e9" },
          { a: "ET1.pS", b: "D1.p14", col: "#0ea5e9" },
          { a: "a1.pA", b: "D1.p12", col: "#0ea5e9" },
          { a: "D1.p4", b: "A.p+", col: "#0284c7" },
          { a: "D1.p2", b: "A.p-", col: "#0284c7" },
        ],
      }),
    },
  ],

  epneu: [
    {
      id: "lab03-cycle-auto",
      title: "Test 1 · Aller-retour auto A+/A− (EV 5/2 + Galet a1)",
      desc: "Commande 24V DC sur électrovanne bistable V1 : S1 lance A+, le capteur électrique a1 déclenche Y2 (A−) + H1.",
      testHint: "Cliquez S1 → A sort, actionne le galet a1, allume H1 et rentre automatiquement !",
      build: () => ({
        comps: [
          ereaComp("psu_erea", "PSU1", 56, 70),
          ereaComp("btn_no_g", "S1", 230, 82),
          ereaComp("sens", "a1", 520, 82, { cyl: "A", end: 1 }),
          ereaComp("lamp_g", "H1", 670, 82),
          ereaComp("src", "AIR1", 64, 460),
          ereaComp("v52e", "V1", 290, 390),
          ereaComp("cyl_d", "A", 300, 210),
        ],
        wires: [
          // Air 6 bar
          { a: "AIR1.p1", b: "V1.p1", col: "#0284c7" },
          { a: "V1.p4", b: "A.p+", col: "#0284c7" },
          { a: "V1.p2", b: "A.p-", col: "#0284c7" },
          // Commande Y1 (sortie)
          { a: "PSU1.+1", b: "S1.13", col: "#d92626" },
          { a: "S1.14", b: "V1.Y1a", col: "#d92626" },
          { a: "V1.Y1b", b: "PSU1.-1", col: "#2563eb" },
          // Retour auto Y2 via capteur a1 + témoin H1
          { a: "PSU1.+2", b: "a1.C", col: "#d92626" },
          { a: "a1.NO", b: "V1.Y2a", col: "#f59e0b" },
          { a: "V1.Y2b", b: "PSU1.-2", col: "#2563eb" },
          { a: "a1.NO", b: "H1.X1", col: "#16a34a" },
          { a: "H1.X2", b: "PSU1.-2", col: "#2563eb" },
        ],
      }),
    },
    {
      id: "lab03-ev32-automaintien",
      title: "Test 2 · EV 3/2 monostable + Relais KA1 + AU/S0",
      desc: "Maintien électrique d'un vérin simple effet par KA1 (auto-maintien 11-14) avec chaîne d'arrêt AU1 + S0.",
      testHint: "Cliquez S1 → KA1 maintient YV1 et A reste sorti ; S0 ou AU1 coupe et le ressort rentre A.",
      build: () => ({
        comps: [
          ereaComp("psu_erea", "PSU1", 46, 58),
          ereaComp("au", "AU1", 218, 66),
          ereaComp("btn_nc_r", "S0", 350, 66),
          ereaComp("btn_no_g", "S1", 482, 66),
          ereaComp("relay_erea", "KA1", 56, 240),
          ereaComp("lamp_g", "H1", 620, 66),
          ereaComp("src", "AIR1", 320, 480),
          ereaComp("v32e", "YV1", 490, 430),
          ereaComp("cyl_s", "A", 480, 240),
        ],
        wires: [
          // Air
          { a: "AIR1.p1", b: "YV1.pP", col: "#0284c7" },
          { a: "YV1.pA", b: "A.p+", col: "#0284c7" },
          // Chaîne commande + auto-maintien KA1
          { a: "PSU1.+1", b: "AU1.11", col: "#d92626" },
          { a: "AU1.12", b: "S0.11", col: "#d92626" },
          { a: "S0.12", b: "S1.13", col: "#d92626" },
          { a: "S1.14", b: "KA1.A1", col: "#d92626" },
          { a: "KA1.A2", b: "PSU1.-1", col: "#2563eb" },
          { a: "S0.12", b: "KA1.11", col: "#f59e0b" },
          { a: "KA1.14", b: "KA1.A1", col: "#f59e0b" },
          // Pilotage EV 3/2 + voyant H1
          { a: "PSU1.+2", b: "KA1.21", col: "#d92626" },
          { a: "KA1.24", b: "YV1.Ya", col: "#16a34a" },
          { a: "YV1.Yb", b: "PSU1.-2", col: "#2563eb" },
          { a: "KA1.24", b: "H1.X1", col: "#16a34a" },
          { a: "H1.X2", b: "PSU1.-2", col: "#2563eb" },
        ],
      }),
    },
  ],
};

/* =========================================================================
 * LABO 3 : CONNECTIQUE INDUSTRIELLE (Labos 07, 08, 09)
 * ========================================================================= */
export const INDUS_ADMIN_PRESETS = {
  tp1: [
    {
      id: "lab07-automaintien",
      title: "Test 1 · Auto-maintien KM1 + H1 via Bornier X22",
      desc: "Câblage complet X21 → Q0 → Q1 → X22 ↔ Poste 2 (S0/S1/H1) + auto-maintien KM1 (13-14) et voyant H1 (33-34).",
      testHint: "Cliquez S1 → KM1 colle et H1 s'allume ; testez S0 ou ouvrez le sectionneur orange X22:1 !",
      build: () => ({
        comps: [
          indusComp("diff", "Q0", 432, 117),
          indusComp("mcb", "Q1", 604, 117),
          indusComp("contactor", "KM1", 432, 327),
          indusComp("timer", "KT1", 604, 327),
          indusComp("btn_nc", "S0", 56, 100),
          indusComp("btn_no", "S1", 176, 100),
          indusComp("led_g", "H1", 56, 184),
        ],
        borniers: {},
        wires: [
          // Alimentation Phase & Neutre : X21 -> Q0 -> Q1
          { a: "X21.1", b: "Q0.1", color: "#d92626" },
          { a: "X21.4", b: "Q0.3", color: "#2563eb" },
          { a: "Q0.2", b: "Q1.1", color: "#d92626" },
          { a: "Q0.4", b: "Q1.3", color: "#2563eb" },
          // Départ commande vers Poste 2 via X22:1
          { a: "Q1.2", b: "X22.1", color: "#d92626" },
          { a: "P2_X22.1", b: "S0.11", color: "#d92626" },
          { a: "S0.12", b: "S1.13", color: "#d92626" },
          // Retour S1 vers KM1.A1 via X22:2
          { a: "S1.14", b: "P2_X22.2", color: "#f59e0b" },
          { a: "X22.2", b: "KM1.A1", color: "#f59e0b" },
          // Auto-maintien KM1 (13-14) via X22:3
          { a: "S0.12", b: "P2_X22.3", color: "#d92626" },
          { a: "X22.3", b: "KM1.13", color: "#d92626" },
          { a: "KM1.14", b: "KM1.A1", color: "#f59e0b" },
          // Voyant H1 via KM1 (33-34) & X22:4
          { a: "Q1.2", b: "KM1.33", color: "#d92626" },
          { a: "KM1.34", b: "X22.4", color: "#16a34a" },
          { a: "P2_X22.4", b: "H1.X1", color: "#16a34a" },
          // Neutres
          { a: "KM1.A2", b: "Q1.4", color: "#2563eb" },
          { a: "H1.X2", b: "P2_X22.5", color: "#2563eb" },
          { a: "X22.5", b: "Q1.4", color: "#2563eb" },
        ],
      }),
    },
    {
      id: "lab07-tempo-kt1",
      title: "Test 2 · Temporisation ON-DELAY KT1 (3 s) → H1",
      desc: "Auto-maintien KM1 avec bobine KT1 en parallèle ; le voyant vert H1 s'allume 3 s après via le contact NO 67-68.",
      testHint: "Cliquez S1 → KM1 colle, KT1 décompte 3 s (molette réglable !) puis H1 s'allume.",
      build: () => ({
        comps: [
          indusComp("diff", "Q0", 432, 117),
          indusComp("mcb", "Q1", 604, 117),
          indusComp("contactor", "KM1", 432, 327),
          indusComp("timer", "KT1", 604, 327, { delay: 3.0 }),
          indusComp("btn_nc", "S0", 56, 100),
          indusComp("btn_no", "S1", 176, 100),
          indusComp("led_g", "H1", 56, 184),
        ],
        borniers: {},
        wires: [
          { a: "X21.1", b: "Q0.1", color: "#d92626" },
          { a: "X21.4", b: "Q0.3", color: "#2563eb" },
          { a: "Q0.2", b: "Q1.1", color: "#d92626" },
          { a: "Q0.4", b: "Q1.3", color: "#2563eb" },
          { a: "Q1.2", b: "X22.1", color: "#d92626" },
          { a: "P2_X22.1", b: "S0.11", color: "#d92626" },
          { a: "S0.12", b: "S1.13", color: "#d92626" },
          { a: "S1.14", b: "P2_X22.2", color: "#f59e0b" },
          { a: "X22.2", b: "KM1.A1", color: "#f59e0b" },
          { a: "S0.12", b: "P2_X22.3", color: "#d92626" },
          { a: "X22.3", b: "KM1.13", color: "#d92626" },
          { a: "KM1.14", b: "KM1.A1", color: "#f59e0b" },
          // Bobine KT1 en parallèle de KM1
          { a: "KM1.A1", b: "KT1.A1", color: "#f59e0b" },
          { a: "KT1.A2", b: "KM1.A2", color: "#2563eb" },
          // H1 commandé par contact temporisé NO 67-68
          { a: "Q1.2", b: "KT1.67", color: "#d92626" },
          { a: "KT1.68", b: "X22.4", color: "#16a34a" },
          { a: "P2_X22.4", b: "H1.X1", color: "#16a34a" },
          // Neutres
          { a: "KM1.A2", b: "Q1.4", color: "#2563eb" },
          { a: "H1.X2", b: "P2_X22.5", color: "#2563eb" },
          { a: "X22.5", b: "Q1.4", color: "#2563eb" },
        ],
      }),
    },
  ],

  tp2: [
    {
      id: "lab08-2sens-complet",
      title: "Test 1 · Moteur 2 sens complet + Verrouillage + F1",
      desc: "Inversion KM1/KM2 avec auto-maintien 13-14, verrouillage électrique croisé 21-22, relais thermique F1 (95-96 / 97-98) et voyants H1/H2.",
      testHint: "S1 → Antihoraire (↺) + H1 ; S0 arrête ; S2 → Horaire (↻) ; STOP sur F1 → Défaut + H2 rouge !",
      build: () => ({
        comps: [
          indusComp("diff", "Q0", 432, 117),
          indusComp("mcb", "Q1", 604, 117),
          indusComp("contactor", "KM1", 420, 327),
          indusComp("contactor", "KM2", 584, 327),
          indusComp("thermal", "F1", 752, 331),
          indusComp("btn_nc", "S0", 56, 94),
          indusComp("btn_no", "S1", 176, 94),
          indusComp("btn_no", "S2", 56, 168),
          indusComp("led_g", "H1", 176, 168),
          indusComp("led_r", "H2", 56, 242),
        ],
        borniers: {},
        wires: [
          { a: "X21.1", b: "Q0.1", color: "#d92626" },
          { a: "X21.4", b: "Q0.3", color: "#2563eb" },
          { a: "Q0.2", b: "Q1.1", color: "#d92626" },
          { a: "Q0.4", b: "Q1.3", color: "#2563eb" },
          // Sécurité thermique 95-96 -> S0
          { a: "Q1.2", b: "F1.95", color: "#d92626" },
          { a: "F1.96", b: "X22.1", color: "#d92626" },
          { a: "P2_X22.1", b: "S0.11", color: "#d92626" },
          { a: "S0.12", b: "S1.13", color: "#d92626" },
          { a: "S0.12", b: "S2.13", color: "#d92626" },
          // Commun après S0 vers X22:3 (auto-maintiens KM1/KM2)
          { a: "S0.12", b: "P2_X22.3", color: "#d92626" },
          // Sens 1 (KM1) verrouillé par KM2.21-22
          { a: "S1.14", b: "P2_X22.2", color: "#f59e0b" },
          { a: "X22.2", b: "KM2.21", color: "#f59e0b" },
          { a: "KM2.22", b: "KM1.A1", color: "#f59e0b" },
          { a: "X22.3", b: "KM1.13", color: "#d92626" },
          { a: "KM1.14", b: "KM2.21", color: "#f59e0b" },
          // Sens 2 (KM2) verrouillé par KM1.21-22
          { a: "S2.14", b: "P2_X22.4", color: "#16a34a" },
          { a: "X22.4", b: "KM1.21", color: "#16a34a" },
          { a: "KM1.22", b: "KM2.A1", color: "#16a34a" },
          { a: "X22.3", b: "KM2.13", color: "#d92626" },
          { a: "KM2.14", b: "KM1.21", color: "#16a34a" },
          // Voyant marche H1 (KM1.33-34 ou KM2.33-34)
          { a: "Q1.2", b: "KM1.33", color: "#d92626" },
          { a: "Q1.2", b: "KM2.33", color: "#d92626" },
          { a: "KM1.34", b: "X22.5", color: "#16a34a" },
          { a: "KM2.34", b: "X22.5", color: "#16a34a" },
          { a: "P2_X22.5", b: "H1.X1", color: "#16a34a" },
          // Voyant défaut H2 via F1.97-98
          { a: "Q1.2", b: "F1.97", color: "#d92626" },
          { a: "F1.98", b: "X22.6", color: "#ea580c" },
          { a: "P2_X22.6", b: "H2.X1", color: "#ea580c" },
          // Neutres
          { a: "KM1.A2", b: "Q1.4", color: "#2563eb" },
          { a: "KM2.A2", b: "Q1.4", color: "#2563eb" },
          { a: "H1.X2", b: "P2_X22.7", color: "#2563eb" },
          { a: "H2.X2", b: "P2_X22.7", color: "#2563eb" },
          { a: "X22.7", b: "Q1.4", color: "#2563eb" },
        ],
      }),
    },
    {
      id: "lab08-defaut-verrouillage",
      title: "Test 2 · Défaut sans verrouillage 21-22 (Test Q1)",
      desc: "Variante volontairement câblée SANS verrouillage électrique 21-22 pour tester la détection de court-circuit puissance.",
      testHint: "Cliquez S1 puis S2 → KM1 et KM2 collent ensemble, déclenchant la protection court-circuit Q1 !",
      build: () => ({
        comps: [
          indusComp("diff", "Q0", 432, 117),
          indusComp("mcb", "Q1", 604, 117),
          indusComp("contactor", "KM1", 420, 327),
          indusComp("contactor", "KM2", 584, 327),
          indusComp("thermal", "F1", 752, 331),
          indusComp("btn_nc", "S0", 56, 94),
          indusComp("btn_no", "S1", 176, 94),
          indusComp("btn_no", "S2", 56, 168),
          indusComp("led_g", "H1", 176, 168),
          indusComp("led_r", "H2", 56, 242),
        ],
        borniers: {},
        wires: [
          { a: "X21.1", b: "Q0.1", color: "#d92626" },
          { a: "X21.4", b: "Q0.3", color: "#2563eb" },
          { a: "Q0.2", b: "Q1.1", color: "#d92626" },
          { a: "Q0.4", b: "Q1.3", color: "#2563eb" },
          { a: "Q1.2", b: "F1.95", color: "#d92626" },
          { a: "F1.96", b: "X22.1", color: "#d92626" },
          { a: "P2_X22.1", b: "S0.11", color: "#d92626" },
          { a: "S0.12", b: "S1.13", color: "#d92626" },
          { a: "S0.12", b: "S2.13", color: "#d92626" },
          { a: "S0.12", b: "P2_X22.3", color: "#d92626" },
          // Sans verrouillage 21-22
          { a: "S1.14", b: "P2_X22.2", color: "#f59e0b" },
          { a: "X22.2", b: "KM1.A1", color: "#f59e0b" },
          { a: "X22.3", b: "KM1.13", color: "#d92626" },
          { a: "KM1.14", b: "KM1.A1", color: "#f59e0b" },
          { a: "S2.14", b: "P2_X22.4", color: "#16a34a" },
          { a: "X22.4", b: "KM2.A1", color: "#16a34a" },
          { a: "X22.3", b: "KM2.13", color: "#d92626" },
          { a: "KM2.14", b: "KM2.A1", color: "#16a34a" },
          { a: "KM1.A2", b: "Q1.4", color: "#2563eb" },
          { a: "KM2.A2", b: "Q1.4", color: "#2563eb" },
        ],
      }),
    },
  ],

  tp3: [
    {
      id: "lab09-yd-complet",
      title: "Test 1 · Démarrage Étoile-Triangle complet (3 s)",
      desc: "KM1 (Ligne) + KT1 (3 s) + KM2 (Étoile Y via 55-56) + KM3 (Triangle Δ via 67-68) avec verrouillage croisé KM2/KM3 et F1.",
      testHint: "Cliquez S1 → ÉTOILE (Y, pic ~14 A), puis bascule auto en TRIANGLE (Δ, 7,2 A) après 3 s !",
      build: () => ({
        comps: [
          indusComp("diff", "Q0", 432, 117),
          indusComp("mcb", "Q1", 604, 117),
          indusComp("contactor", "KM1", 404, 327),
          indusComp("contactor", "KM2", 556, 327),
          indusComp("contactor", "KM3", 708, 327),
          indusComp("timer", "KT1", 858, 327, { delay: 3.0 }),
          indusComp("thermal", "F1", 966, 121),
          indusComp("btn_nc", "S0", 56, 96),
          indusComp("btn_no", "S1", 176, 96),
          indusComp("led_g", "H1", 56, 180),
          indusComp("led_r", "H2", 176, 180),
        ],
        borniers: {},
        wires: [
          { a: "X21.1", b: "Q0.1", color: "#d92626" },
          { a: "X21.4", b: "Q0.3", color: "#2563eb" },
          { a: "Q0.2", b: "Q1.1", color: "#d92626" },
          { a: "Q0.4", b: "Q1.3", color: "#2563eb" },
          { a: "Q1.2", b: "F1.95", color: "#d92626" },
          { a: "F1.96", b: "X22.1", color: "#d92626" },
          { a: "P2_X22.1", b: "S0.11", color: "#d92626" },
          { a: "S0.12", b: "S1.13", color: "#d92626" },
          // KM1 (Ligne) + auto-maintien + KT1 en parallèle
          { a: "S1.14", b: "P2_X22.2", color: "#f59e0b" },
          { a: "X22.2", b: "KM1.A1", color: "#f59e0b" },
          { a: "S0.12", b: "P2_X22.3", color: "#d92626" },
          { a: "X22.3", b: "KM1.13", color: "#d92626" },
          { a: "KM1.14", b: "KM1.A1", color: "#f59e0b" },
          { a: "KM1.A1", b: "KT1.A1", color: "#f59e0b" },
          // KM2 (Étoile Y) : KT1.55-56 (NF) -> KM3.21-22 -> KM2.A1
          { a: "KM1.A1", b: "KT1.55", color: "#f59e0b" },
          { a: "KT1.56", b: "KM3.21", color: "#16a34a" },
          { a: "KM3.22", b: "KM2.A1", color: "#16a34a" },
          // KM3 (Triangle Δ) : KT1.67-68 (NO) -> KM2.21-22 -> KM3.A1
          { a: "KM1.A1", b: "KT1.67", color: "#f59e0b" },
          { a: "KT1.68", b: "KM2.21", color: "#ea580c" },
          { a: "KM2.22", b: "KM3.A1", color: "#ea580c" },
          // Voyants H1 (Marche) & H2 (Défaut F1)
          { a: "Q1.2", b: "KM1.33", color: "#d92626" },
          { a: "KM1.34", b: "X22.4", color: "#16a34a" },
          { a: "P2_X22.4", b: "H1.X1", color: "#16a34a" },
          { a: "Q1.2", b: "F1.97", color: "#d92626" },
          { a: "F1.98", b: "X22.5", color: "#ea580c" },
          { a: "P2_X22.5", b: "H2.X1", color: "#ea580c" },
          // Neutres
          { a: "KM1.A2", b: "Q1.4", color: "#2563eb" },
          { a: "KM2.A2", b: "Q1.4", color: "#2563eb" },
          { a: "KM3.A2", b: "Q1.4", color: "#2563eb" },
          { a: "KT1.A2", b: "Q1.4", color: "#2563eb" },
          { a: "H1.X2", b: "P2_X22.6", color: "#2563eb" },
          { a: "H2.X2", b: "P2_X22.6", color: "#2563eb" },
          { a: "X22.6", b: "Q1.4", color: "#2563eb" },
        ],
      }),
    },
    {
      id: "lab09-yd-rapide-pontage",
      title: "Test 2 · Y → Δ rapide (1,5 s) + Pontage X21 & F1 Auto",
      desc: "Même démarrage Y → Δ réglé sur 1,5 s avec peigne de pontage Wago X21:1–2 et relais thermique F1 en mode Auto (A).",
      testHint: "Testez la transition rapide 1,5 s, ouvrez un sectionneur X22 ou déclenchez F1 (réarmement auto 3 s) !",
      build: () => {
        const base = INDUS_ADMIN_PRESETS.tp3[0].build();
        const kt = base.comps.find((c) => c.id === "KT1");
        if (kt) kt.delay = 1.5;
        const f1 = base.comps.find((c) => c.id === "F1");
        if (f1) {
          f1.resetMode = "A";
          f1.irSetting = 3.5;
        }
        base.borniers = { X21: { bridges: { 1: true } } };
        return base;
      },
    },
  ],
};
