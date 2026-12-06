import { ApiError } from "../../common/api";
import { currentYearMg } from "../../common/format";

export const BA_RUBRIQUES = [
  "RECETTE_FONCTIONNEMENT",
  "RECETTE_INVESTISSEMENT",
  "DEPENSE_FONCTIONNEMENT",
  "DEPENSE_INVESTISSEMENT",
] as const;
export type BaRubrique = (typeof BA_RUBRIQUES)[number];

export const RUBRIQUE_META: Record<
  BaRubrique,
  { label: string; nature: "RECETTE" | "DEPENSE"; section: "FONCTIONNEMENT" | "INVESTISSEMENT" }
> = {
  RECETTE_FONCTIONNEMENT: { label: "Recette de fonctionnement", nature: "RECETTE", section: "FONCTIONNEMENT" },
  RECETTE_INVESTISSEMENT: { label: "Recette d'investissement", nature: "RECETTE", section: "INVESTISSEMENT" },
  DEPENSE_FONCTIONNEMENT: { label: "Dépense de fonctionnement", nature: "DEPENSE", section: "FONCTIONNEMENT" },
  DEPENSE_INVESTISSEMENT: { label: "Dépense d'investissement", nature: "DEPENSE", section: "INVESTISSEMENT" },
};

export const RUBRIQUE_OPTIONS = BA_RUBRIQUES.map((value) => ({ value, label: RUBRIQUE_META[value].label }));

export const parseExercice = (s: string): number | null =>
  /^\d{4}$/.test(s) && Number(s) >= 2000 && Number(s) <= currentYearMg() ? Number(s) : null;

export const exerciceError = (s: string): string | null => {
  if (s.length !== 4) return null;
  if (Number(s) < 2000) return "Année invalide";
  if (Number(s) > currentYearMg()) return "L'exercice ne peut pas être dans le futur";
  return null;
};

type Montants = { budgetPrimitif: number; excedent: number; budgetAdditionnel: number };
export const totaux = (ls: Montants[]): Montants =>
  ls.reduce(
    (t, l) => ({
      budgetPrimitif: t.budgetPrimitif + l.budgetPrimitif,
      excedent: t.excedent + l.excedent,
      budgetAdditionnel: t.budgetAdditionnel + l.budgetAdditionnel,
    }),
    { budgetPrimitif: 0, excedent: 0, budgetAdditionnel: 0 },
  );

export const errMsg = (e: unknown) => (e instanceof ApiError ? e.message : "Une erreur est survenue");