import { api } from "../../common/api";

export type Section = "FONCTIONNEMENT" | "INVESTISSEMENT";
export type Nature = "DEPENSE" | "RECETTE";
export const SECTION_LABEL: Record<Section, string> = { FONCTIONNEMENT: "Fonctionnement", INVESTISSEMENT: "Investissement" };

export type Ligne = {
  id: string;
  nature: Nature;
  section: Section;
  compteId: number;
  numero: number;
  intitule: string;
  creditsOuvertsN1: number;
  realisation: number;
};
export type Montants = { credits: number | null; realisations: number | null };
export type CalculCote = Record<"sousTotal" | "resultatR1" | "total", Montants>;
export type EtatSection = {
  section: Section;
  numeroTotal: 1 | 2;
  depenses: Ligne[];
  recettes: Ligne[];
  calcul: { depenses: CalculCote; recettes: CalculCote };
};
export type CaView = {
  document: {
    id: string;
    exercice: number;
    exerciceN1: number;
    section: Section;
    titre: string;
    statut: "BROUILLON" | "ARCHIVE" | "VALIDE";
    archivedAt: string | null;
    updatedAt: string;
  };
  etablissement: { id: string; code: string; nom: string };
  etat: EtatSection;
  nbLignes: number;
  maxLignes: number;
};
export type Archive = { id: string; exercice: number; section: Section; titre: string; statut: "ARCHIVE" | "VALIDE"; archivedAt: string };
export type NewLigne = { nature: Nature; compteId: number; creditsOuvertsN1: number; realisation: number };

export const ouvrir = (etablissementId: string, exercice: number, section: Section) =>
  api<CaView>("/ca/ouvrir", { method: "POST", body: { etablissementId, exercice, section } });
export const consulter = (id: string) => api<CaView>(`/ca/${id}`);
export const addLignes = (id: string, lignes: NewLigne[]) => api<CaView>(`/ca/${id}/lignes`, { method: "POST", body: { lignes } });
export const removeLigne = (id: string, ligneId: string) => api<CaView>(`/ca/${id}/lignes/${ligneId}`, { method: "DELETE" });
export const archiver = (id: string) => api<CaView>(`/ca/${id}/etat-synthese/archive`, { method: "POST" });
export const listArchives = (etablissementId: string) =>
  api<{ archives: Archive[] }>(`/ca/archives?etablissementId=${etablissementId}`).then((r) => r.archives);
export const pdfUrl = (id: string, mode: "pdf" | "impression") => `/api/ca/${id}/${mode}`;