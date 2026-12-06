import type { Section } from "../../generated/prisma/client.js";

export const SECTION_LABEL: Record<Section, string> = { FONCTIONNEMENT: "Fonctionnement", INVESTISSEMENT: "Investissement" };
export const titre = (s: Section, exercice: number) => `Compte administratif — ${SECTION_LABEL[s]} — Exercice ${exercice}`;