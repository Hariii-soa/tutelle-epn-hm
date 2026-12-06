import { Loader2, Trash2 } from "lucide-react";
import { fmtAr, groupDigits, onlyDigits } from "../../common/format";
import type { BaLigne } from "./ba.api";
import { RUBRIQUE_META, totaux, type BaRubrique } from "./ba.rules";

export type EditRow = { budgetPrimitif: string; excedent: string };

type Props = {
  etablissement: string;
  exercice: number | null;
  rubrique: BaRubrique | null;
  mission: string | null;
  programme: string | null;
  lignes: BaLigne[];
  footerRight: string;
  /** Brouillon : colonne de suppression. */
  onRemove?: (l: BaLigne) => void;
  removingId?: string | null;
  /** Modification d'un document archivé : montants éditables, budget additionnel recalculé. */
  edit?: { values: Record<string, EditRow>; onChange: (id: string, k: keyof EditRow, v: string) => void };
};

const TD = "border border-neutral-900 px-3.5 py-3";
const NUM = `${TD} text-right tabular-nums`;
const INPUT =
  "h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-right text-base tabular-nums focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none";

export function BaDocument({ etablissement, exercice, rubrique, mission, programme, lignes, footerRight, onRemove, removingId, edit }: Props) {
  const rows = edit
    ? lignes.map((l) => {
        const p = Number(edit.values[l.id]?.budgetPrimitif || 0);
        const e = Number(edit.values[l.id]?.excedent || 0);
        return { ...l, budgetPrimitif: p, excedent: e, budgetAdditionnel: p + e };
      })
    : lignes;
  const t = totaux(rows);
  const section = rubrique ? RUBRIQUE_META[rubrique].section : "FONCTIONNEMENT";
  const yr = exercice ?? "____";
  const actions = Boolean(onRemove);

  const amountInput = (l: BaLigne, k: keyof EditRow, label: string) => (
    <input
      inputMode="numeric"
      autoComplete="off"
      aria-label={`${label}, compte ${l.numero}`}
      value={groupDigits(edit!.values[l.id]?.[k] ?? "")}
      onChange={(e) => edit!.onChange(l.id, k, onlyDigits(e.target.value))}
      className={INPUT}
    />
  );

  return (
    <article aria-label="Aperçu du budget additionnel" className="rounded-sm border border-neutral-300 bg-white p-10 text-neutral-900 shadow-md shadow-brand/5">
      <header className="text-center">
        <h4 className="text-xl font-normal">BUDGET ADDITIONNEL DE L'ANNÉE : {yr}</h4>
        <p className="mt-2 text-sm font-bold uppercase">{etablissement}</p>
        <p className="mt-3 text-xs font-bold uppercase text-brand-900">Mission :</p>
        <p className="text-sm font-bold">{mission || "Non renseignée"}</p>
        <p className="mt-3 text-xs font-bold uppercase text-brand-900">Programme :</p>
        <p className="text-sm font-bold">{programme || "Non renseigné"}</p>
        <p className="mt-2 text-sm font-bold">(Unité monétaire : ARIARY)</p>
      </header>

      <p className="mb-2 mt-8 text-base font-bold uppercase underline underline-offset-2">
        {rubrique ? RUBRIQUE_META[rubrique].label : "Section à sélectionner"}
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-170 table-fixed border-collapse text-base">
          <colgroup>
            <col className="w-[11%]" />
            <col className="w-[27%]" />
            <col className="w-[20%]" />
            <col className="w-[20%]" />
            <col className="w-[22%]" />
            {actions && <col className="w-11" />}
          </colgroup>
          <thead>
            <tr className="font-bold">
              <th scope="col" className={`${TD} text-center`}>Comptes</th>
              <th scope="col" className={`${TD} text-center`}>Intitulés de compte</th>
              <th scope="col" className={`${TD} text-center`}>Budget primitif {yr}</th>
              <th scope="col" className={`${TD} text-center`}>Excédent</th>
              <th scope="col" className={`${TD} text-center`}>Budget additionnel {yr}</th>
              {actions && <th scope="col"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {!rows.length && (
              <tr>
                <td colSpan={5} className={`${TD} py-8 text-center text-base italic text-neutral-500`}>
                  Aucune ligne budgétaire ajoutée
                </td>
                {actions && <td />}
              </tr>
            )}
            {rows.map((l) => (
              <tr key={l.id}>
                <td className={`${TD} text-center`}>{l.numero}</td>
                <td className={TD}>{l.intitule}</td>
                {edit ? (
                  <>
                    <td className={`${TD} p-1.5`}>{amountInput(l, "budgetPrimitif", "Budget primitif")}</td>
                    <td className={`${TD} p-1.5`}>{amountInput(l, "excedent", "Excédent")}</td>
                    <td className={`${TD} p-1.5`}>
                      <input
                        readOnly
                        tabIndex={-1}
                        aria-label={`Budget additionnel (calculé), compte ${l.numero}`}
                        value={groupDigits(String(l.budgetAdditionnel))}
                        className={`${INPUT} cursor-default bg-neutral-50`}
                      />
                    </td>
                  </>
                ) : (
                  <>
                    <td className={NUM}>{fmtAr(l.budgetPrimitif)}</td>
                    <td className={NUM}>{fmtAr(l.excedent)}</td>
                    <td className={NUM}>{fmtAr(l.budgetAdditionnel)}</td>
                  </>
                )}
                {actions && (
                  <td className="text-center">
                    <button
                      type="button"
                      onClick={() => onRemove!(l)}
                      disabled={removingId === l.id}
                      aria-label={`Supprimer la ligne du compte ${l.numero}`}
                      className="rounded-md p-1.5 text-neutral-500 transition hover:bg-[#FC3D32]/10 hover:text-[#FC3D32] disabled:opacity-60"
                    >
                      {removingId === l.id ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                    </button>
                  </td>
                )}
              </tr>
            ))}
            <tr className="bg-[#E8EEEA] font-bold">
              <td colSpan={2} className={`${TD} text-center`}>
                {section === "FONCTIONNEMENT" ? "TOTAL DE FONCTIONNEMENT" : "TOTAL D'INVESTISSEMENT"}
              </td>
              <td className={NUM}>{fmtAr(t.budgetPrimitif)}</td>
              <td className={NUM}>{fmtAr(t.excedent)}</td>
              <td className={NUM}>{fmtAr(t.budgetAdditionnel)}</td>
              {actions && <td className="bg-white" />}
            </tr>
          </tbody>
        </table>
      </div>

      <footer className="mt-3 flex justify-between text-sm text-neutral-600">
        <span>Montants exprimés en Ariary</span>
        <span>{footerRight}</span>
      </footer>
    </article>
  );
}