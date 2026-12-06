import { api } from "../../common/api";

export type Etablissement = { id: string; code: string; nom: string; plan: "PCOP" | "PCG" };

export const getEtablissements = () =>
  api<{ etablissements: Etablissement[] }>("/etablissements").then((r) => r.etablissements);