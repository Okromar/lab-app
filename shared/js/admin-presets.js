/**
 * shared/js/admin-presets.js — Catalogue complet et détaillé des schémas de test validés
 * pour le Mode Admin (Labo 1 EREA : TP 01–03 et Labo 3 Indus : TP 07–09).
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
      badge: "Fonctionnel",
      badgeTone: "ok",
      title: "Auto-maintien KA1 + Voyant H1",
      desc: "Montage marche/arrêt prioritaire sur S0 avec auto-maintien électrique de la bobine KA1 par son contact NO 11-14 et signalisation par le voyant vert H1 sur 21-24.",
      tags: ["24 V DC", "S0 (NF 11-12)", "S1 (NO 13-14)", "KA1 (11-14 / 21-24)", "Voyant H1"],
      steps: [
        "Cliquez une impulsion sur le bouton vert S1 (Marche).",
        "Observez le maintien de la bobine KA1 et l'état du voyant H1 après relâchement de S1.",
        "Cliquez sur le bouton rouge S0 (Arrêt) pour ouvrir la boucle d'auto-maintien.",
      ],
      expected: "KA1 reste collé après relâchement de S1 et H1 reste allumé en vert ; un clic sur S0 retombe immédiatement KA1 et éteint H1.",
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
      badge: "Sécurité / Pont en H",
      badgeTone: "info",
      title: "Moteur CC 2 sens + Verrouillage croisé NF",
      desc: "Inversion de polarité sur le moteur M1 par pont en H câblé sur les relais KD (KA1) et KG (KA2), sécurisé par verrouillage électrique croisé (11-12).",
      tags: ["Pont en H", "KA1 (KD)", "KA2 (KG)", "Verrouillage 11-12", "Moteur M1"],
      steps: [
        "Maintenez S1 (vert) pour faire tourner le moteur M1 dans le sens horaire.",
        "Relâchez S1 puis maintenez S2 (bleu) pour inverser le sens de rotation.",
        "Verrouillez S1 avec Maj+clic puis cliquez S2 pour vérifier le verrouillage croisé.",
      ],
      expected: "M1 tourne dans les deux sens selon S1/S2 ; grâce aux contacts NF 11-12 croisés, KA1 et KA2 ne peuvent jamais coller en même temps (aucun court-circuit).",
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
      badge: "Fonctionnel",
      badgeTone: "ok",
      title: "Vérin Double Effet A sur distributeur 5/2 (m1/m2)",
      desc: "Alimentation pneumatique 6 bar distribuée via la nourrice N1 vers le distributeur bistable 5/2 D1 et deux boutons poussoirs 3/2 (m1 pour sortie, m2 pour rentrée).",
      tags: ["Air 6 bar", "Nourrice N1", "Distributeur 5/2 D1", "Poussoirs m1/m2", "Vérin A"],
      steps: [
        "Cliquez brièvement sur m1 (pilotage 14) pour basculer D1 et sortir la tige du vérin A.",
        "Constatez que la tige reste sortie après relâchement (mémoire bistable du 5/2).",
        "Cliquez sur m2 (pilotage 12) pour inverser D1 et faire rentrer la tige.",
      ],
      expected: "Le vérin A sort complètement sur m1, reste en position grâce au distributeur bistable 5/2, puis rentre sur m2.",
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
      badge: "Logique ET + Cycle",
      badgeTone: "info",
      title: "Commande bimanuelle (Cellule ET) + Retour auto a1",
      desc: "Sécurité bimanuelle : la sortie du vérin A exige m1 ET m2 simultanés (cellule ET1). En fin de course sortie, le galet a1 pilote 12 et déclenche la rentrée automatique.",
      tags: ["Cellule ET1", "Raccord T1", "Galet fin de course a1", "Cycle A+ / A−"],
      steps: [
        "Cliquez seul sur m1 ou seul sur m2 : vérifiez que le vérin ne bouge pas.",
        "Maintenez m1 verrouillé (Maj+clic sur m1), puis cliquez sur m2.",
        "Relâchez m1 (Maj+clic) et observez la fin de course sur le galet a1.",
      ],
      expected: "Le vérin A ne sort qu'avec m1 ET m2 ensemble ; dès qu'il atteint a1, le galet déclenche D1.12 et la tige rentre automatiquement.",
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
      badge: "Cycle auto",
      badgeTone: "ok",
      title: "Aller-retour automatique A+ / A− (EV 5/2 + Galet a1)",
      desc: "Commande électrique 24 V DC pilotant l'électrovanne bistable 5/2 V1 : S1 excite Y1 (sortie), le capteur fin de course électrique a1 excite Y2 (retour) et allume H1.",
      tags: ["24 V + Air 6 bar", "EV 5/2 V1 (Y1/Y2)", "Capteur a1", "Voyant H1"],
      steps: [
        "Cliquez une impulsion sur le bouton vert S1 pour exciter la bobine Y1.",
        "Suivez la sortie du vérin A jusqu'au déclenchement automatique du capteur a1.",
        "Observez l'impulsion sur le voyant H1 et le retour automatique de la tige.",
      ],
      expected: "Un seul clic sur S1 réalise le cycle complet A+ puis A− automatiquement avec allumage bref de H1 en fin de course a1.",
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
      badge: "Sécurité AU/S0",
      badgeTone: "info",
      title: "EV 3/2 monostable + Maintien KA1 + Arrêt d'urgence AU1",
      desc: "Maintien électrique d'un vérin simple effet (rappel ressort) via l'auto-maintien du relais KA1 (11-14) protégé en amont par la chaîne d'arrêt AU1 + S0.",
      tags: ["Arrêt d'urgence AU1", "Relais KA1", "EV 3/2 YV1", "Vérin simple effet A"],
      steps: [
        "Cliquez sur S1 : KA1 s'auto-maintient, alimente YV1 + H1 et maintient le vérin A sorti.",
        "Cliquez sur l'arrêt d'urgence AU1 (coup de poing) ou sur S0 pour couper KA1.",
        "Réarmez AU1 si enclenché, puis relancez S1 pour confirmer le redémarrage.",
      ],
      expected: "Le vérin simple effet reste sorti tant que KA1 est maintenu ; dès qu'AU1 ou S0 s'ouvre, YV1 retombe et le ressort ramène immédiatement la tige.",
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
      badge: "Fonctionnel",
      badgeTone: "ok",
      title: "Auto-maintien KM1 + Voyant H1 via Bornier X22",
      desc: "Câblage industriel complet depuis le bornier d'arrivée X21 → différentiel Q0 → disjoncteur Q1 → bornier X22 ↔ Poste 2 (S0/S1/H1) avec auto-maintien KM1 (13-14) et signalisation H1 (33-34).",
      tags: ["X21 → Q0 → Q1", "Bornier X22 (1..5)", "KM1 (13-14 / 33-34)", "Poste 2 (S0/S1/H1)"],
      steps: [
        "Cliquez sur le bouton vert S1 dans le boîtier Poste 2 pour enclencher KM1.",
        "Vérifiez que KM1 reste collé (plongeur enfoncé) et que le voyant vert H1 s'allume.",
        "Cliquez sur S0 pour arrêter, ou testez le bouton bleu « T » sur Q0 pour simuler un déclenchement différentiel.",
      ],
      expected: "KM1 s'auto-maintient et H1 s'allume en vert ; S0 coupe proprement la commande ; ouvrir Q0, Q1 ou un sectionneur orange X22:1 coupe immédiatement le circuit.",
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
      badge: "Temporisation",
      badgeTone: "info",
      title: "Temporisation ON-DELAY KT1 (3 s) → Voyant H1",
      desc: "Bobine du bloc temporisé LADT0 (KT1) câblée en parallèle de KM1. Le voyant H1 est alimenté par le contact NO temporisé 67-68 après expiration du délai réglé sur la molette.",
      tags: ["LADT0 KT1 (3,0 s)", "Contact NO 67-68", "Molette réglable", "KM1 + H1"],
      steps: [
        "Cliquez sur S1 : KM1 colle immédiatement et la temporisation KT1 démarre son décompte.",
        "Attendez 3 secondes et observez la bascule du contact 67-68 allumant le voyant vert H1.",
        "Essayez de tourner la molette de KT1 (glisser ou molette souris) puis relancez S0 → S1 pour tester un autre délai.",
      ],
      expected: "KM1 colle dès l'appui sur S1, KT1 décompte exactement la durée affichée (3,0 s par défaut) puis ferme 67-68 pour allumer H1.",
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
    {
      id: "lab07-bornier-sectionneur",
      badge: "Diagnostic Bornier",
      badgeTone: "warn",
      title: "Test Bornier Wago · Sectionneur X22:1 ouvert + Pontage X21",
      desc: "Montage auto-maintien identique au Test 1 mais avec le sectionneur orange Wago X22:1 volontairement ouvert et un peigne de pontage posé entre X21:1 et X21:2.",
      tags: ["Sectionneur X22:1 OUVERT", "Pontage Wago X21:1-2", "LEDs X22 ↔ P2_X22"],
      steps: [
        "Cliquez sur S1 : rien ne démarre car le couteau orange X22:1 isole le Poste 2 (LED éteinte sur P2_X22:1).",
        "Repérez le sectionneur orange levé sur la borne 1 du bornier X22 (en bas à droite) et cliquez dessus pour le refermer.",
        "Cliquez à nouveau sur S1 : KM1 colle et H1 s'allume ! Observez aussi le pontage actif entre X21:1 et X21:2.",
      ],
      expected: "Tant que le sectionneur orange X22:1 est ouvert, le Poste 2 est isolé en sécurité ; dès qu'il est refermé, l'auto-maintien KM1 + H1 fonctionne normalement.",
      build: () => {
        const base = INDUS_ADMIN_PRESETS.tp1[0].build();
        base.borniers = {
          X21: { bridges: { 1: true } },
          X22: { openKnives: { 1: true } },
        };
        return base;
      },
    },
  ],

  tp2: [
    {
      id: "lab08-2sens-complet",
      badge: "Fonctionnel",
      badgeTone: "ok",
      title: "Moteur 2 sens complet + Verrouillage 21-22 + Thermique F1",
      desc: "Inversion de sens triphasée KM1 (↺) / KM2 (↻) avec auto-maintiens 13-14, verrouillage électrique croisé 21-22, protection thermique LRD08 F1 (95-96 en série, 97-98 sur H2 rouge) et voyant marche H1.",
      tags: ["KM1 / KM2", "Verrouillage 21-22", "Relais F1 (95-96 / 97-98)", "Moteur M1 3~", "H1 / H2"],
      steps: [
        "Cliquez sur S1 → KM1 colle, H1 s'allume et le moteur M1 tourne en sens antihoraire (↺). Cliquez S2 en marche : le verrouillage 21-22 bloque KM2.",
        "Cliquez sur S0 (arrêt), puis sur S2 → KM2 colle et M1 inverse son sens en horaire (↻).",
        "Cliquez sur le bouton rouge STOP du relais thermique F1 (LRD08) pour simuler une surcharge, puis réarmez avec le bouton bleu RESET.",
      ],
      expected: "Les deux sens fonctionnent avec passage obligatoire par S0 ; un déclenchement de F1 coupe immédiatement le moteur et allume le voyant défaut rouge H2.",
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
      badge: "Défaut / Sécurité",
      badgeTone: "warn",
      title: "Défaut sans verrouillage 21-22 (Test disjonction Q1)",
      desc: "Variante volontairement câblée SANS contacts NF de verrouillage croisé 21-22 entre KM1 et KM2 afin de démontrer le risque de court-circuit entre phases L1 et L3.",
      tags: ["SANS verrouillage 21-22", "Court-circuit 400 V", "Déclenchement Q1"],
      steps: [
        "Cliquez sur S1 pour enclencher KM1 (moteur démarre en sens 1).",
        "Sans appuyer sur S0, cliquez directement sur S2 pour enclencher KM2 en même temps.",
        "Observez l'alerte de court-circuit et le déclenchement immédiat de la protection.",
      ],
      expected: "KM1 et KM2 collent simultanément → le simulateur détecte le court-circuit triphasé L1-L3 et fait disjoncter l'installation en sécurité.",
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
      badge: "Fonctionnel",
      badgeTone: "ok",
      title: "Démarrage Étoile-Triangle complet (Y → Δ · 3,0 s)",
      desc: "Séquence complète 3 contacteurs : KM1 (Ligne) + KT1 (3 s) + KM2 (Étoile Y via KT1.55-56) puis bascule automatique sur KM3 (Triangle Δ via KT1.67-68) avec verrouillage croisé KM2/KM3 et protection thermique F1.",
      tags: ["KM1 Ligne", "KM2 Étoile (55-56)", "KM3 Triangle (67-68)", "KT1 (3,0 s)", "F1 + H1/H2"],
      steps: [
        "Cliquez sur S1 : observez KM1 + KM2 coller ensemble (mode ÉTOILE Y) et le courant réduit (~14 A).",
        "Attendez 3 secondes : KT1 ouvre 55-56 (KM2 retombe) puis ferme 67-68 (KM3 colle → mode TRIANGLE Δ à 7,2 A).",
        "Ouvrez l'onglet « Puissance 3~ » dans le panneau droit pour visualiser la commutation Y → Δ en direct, puis testez S0 ou F1.",
      ],
      expected: "Le moteur démarre en douceur en Étoile (Y, courant divisé par 3) pendant 3 s puis bascule proprement en Triangle (Δ) sans court-circuit grâce au verrouillage 21-22.",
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
      badge: "Tempo rapide + F1 Auto",
      badgeTone: "info",
      title: "Y → Δ rapide (1,5 s) + Pontage X21 + F1 en mode Auto (A)",
      desc: "Même démarrage Étoile-Triangle réglé à 1,5 s avec peigne de pontage Wago X21:1–2 actif et sélecteur H/A du relais thermique F1 basculé sur Auto (A) pour tester le réarmement automatique.",
      tags: ["KT1 = 1,5 s", "Pontage X21:1-2", "F1 sélecteur A (Auto)", "Test sectionneur X22"],
      steps: [
        "Cliquez sur S1 pour vérifier la transition rapide Y → Δ en 1,5 s.",
        "Cliquez sur STOP de F1 (LRD08) : le moteur s'arrête, H2 s'allume, puis F1 se réarme automatiquement après ~3 s (mode A).",
        "Testez aussi l'ouverture d'un couteau orange sur X22 (ex. X22:1 ou X22:4) pour observer l'isolation en direct.",
      ],
      expected: "Passage Y → Δ en 1,5 s, réarmement automatique du relais thermique F1 en mode A, et coupure instantanée sur ouverture des sectionneurs X22.",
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
