import { api } from "../../common/api";
import type { BaRubrique } from "./ba.rules";

export type BaStatut = "BROUILLON" | "ARCHIVE";
export type Resultat = "EGAL" | "RECETTES_SUPERIEURES" | "RECETTES_INFERIEURES";

export type BaLigne = {
  id: string;
  compteId: number;
  numero: number;
  intitule: string;
  budgetPrimitif: number;
  excedent: number;
  budgetAdditionnel: number;
};

export type BaView = {
  document: {
    id: string;
    exercice: number;
    rubrique: BaRubrique;
    statut: BaStatut;
    mission: string | null;
    programme: string | null;
    archivedAt: string | null;
    updatedAt: string;
  };
  etablissement: { id: string; code: string; nom: string };
  lignes: BaLigne[];
  nbLignes: number;
  maxLignes: number;
};

export type BaArchive = { id: string; exercice: number; rubrique: BaRubrique; statut: BaStatut; archivedAt: string };

export type LigneInput = { compteId: number; budgetPrimitif: number; excedent: number; budgetAdditionnel: number };
export type LigneModif = Omit<LigneInput, "compteId"> & { id: string };

type Totaux = { fonctionnement: number; investissement: number; total: number };
export type Equilibre = {
  exercice: number;
  sectionsArchivees: number; // 0..4
  sectionsTotal: number; // 4
  recettes: Totaux;
  depenses: Totaux;
  ecart: number; // recettes − dépenses
  resultat: Resultat;
};

const qs = (o: Record<string, string | number | undefined>) =>
  new URLSearchParams(Object.entries(o).flatMap(([k, v]) => (v === undefined ? [] : [[k, String(v)]]))).toString();

export const ouvrirBa = (body: { etablissementId: string; exercice: number; rubrique: BaRubrique }) =>
  api<BaView>("/ba/ouvrir", { method: "POST", body });
export const consulterBa = (id: string) => api<BaView>(`/ba/${id}`);
export const updateEntete = (id: string, body: { mission: string | null; programme: string | null }) =>
  api<BaView>(`/ba/${id}/entete`, { method: "PATCH", body });
export const addLigneBa = (id: string, body: LigneInput) => api<BaView>(`/ba/${id}/lignes`, { method: "POST", body });
export const modifierBa = (id: string, lignes: LigneModif[]) =>
  api<BaView>(`/ba/${id}/lignes`, { method: "PATCH", body: { lignes } });
export const removeLigneBa = (id: string, ligneId: string) =>
  api<BaView>(`/ba/${id}/lignes/${ligneId}`, { method: "DELETE" });
export const reouvrirBa = (id: string) => api<BaView>(`/ba/${id}/reouvrir`, { method: "POST" });
export const archiverBa = (id: string) => api<BaView>(`/ba/${id}/archive`, { method: "POST" });

export const listArchivesBa = (etablissementId: string, exercice?: number) =>
  api<{ archives: BaArchive[] }>(`/ba/archives?${qs({ etablissementId, exercice })}`).then((r) => r.archives);
export const getEquilibre = (etablissementId: string, exercice: number) =>
  api<Equilibre>(`/ba/equilibre?${qs({ etablissementId, exercice })}`);