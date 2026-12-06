import { api } from "../../common/api";

export type EtablissementDetail = { id: string; code: string; nom: string; plan: "PCOP" | "PCG" };

export const getEtablissement = (id: string) =>
  api<{ etablissement: EtablissementDetail }>(`/etablissements/${id}`).then((r) => r.etablissement);

export type Compte = { id: number; numero: number; intitule: string; niveau: 1 | 2 | 3 };

export const getComptes = (id: string) =>
  api<{ comptes: Compte[] }>(`/etablissements/${id}/comptes`).then((r) => r.comptes);