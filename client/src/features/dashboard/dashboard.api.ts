import { api } from "../../common/api";

export type DashboardEtab = {
  id: string;
  code: string;
  nom: string;
  budgetAdditionnel: boolean;
  compteAdministratif: boolean;
  termines: number;
  total: number;
  derniereMiseAJour: string | null;
};
export type Dashboard = {
  exercice: number;
  progression: { termines: number; total: number; pourcentage: number };
  etablissements: DashboardEtab[];
};

export const getDashboard = () => api<Dashboard>("/dashboard");