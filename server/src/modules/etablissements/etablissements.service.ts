import { prisma } from "../../common/db/prisma.js";
import { HttpError } from "../../common/http/errors.js";

const select = { id: true, code: true, nom: true, plan: true } as const;

export const listEtablissements = () =>
  prisma.etablissement.findMany({ where: { actif: true }, orderBy: { ordre: "asc" }, select });

export async function getEtablissement(id: string) {
  const e = await prisma.etablissement.findFirst({ where: { id, actif: true }, select });
  if (!e) throw new HttpError(404, "Établissement introuvable", "NOT_FOUND");
  return e;
}

export async function listComptes(id: string) {
  const { plan } = await getEtablissement(id);
  const rows = await prisma.planCompte.findMany({
    where: { plan },
    select: { id: true, numero: true, intitule: true, niveau: true },
  });
  // ordre arborescent : 1, 10, 101, 105, 11, … 2, 20, …
  return rows.sort((a, b) => String(a.numero).localeCompare(String(b.numero)));
}