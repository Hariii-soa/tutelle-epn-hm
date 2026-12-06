import { Trash2 } from "lucide-react";
import type { CalculCote, EtatSection, Ligne, Montants, Section } from "./ca.api";
import { fmtN } from "./utils";

const ZERO: Montants = { credits: 0, realisations: 0 };
const NONE: Montants = { credits: null, realisations: null };
const EMPTY_COTE: CalculCote = { sousTotal: ZERO, resultatR1: NONE, total: ZERO };
const COLS = [7, 20, 11.5, 11.5, 7, 20, 11.5, 11.5];

const TD = "border border-neutral-500 px-3 py-3 align-top";
const TH = "border border-neutral-500 bg-brand-50 px-3 py-3.5 text-center font-semibold";

type Props = {
  etablissement: string;
  exercice: number | null;
  section: Section | null;
  etat: EtatSection | null;
  footer: string;
  onRemove?: (l: Ligne) => void;
};

function Cells({ l, onRemove }: { l?: Ligne; onRemove?: (l: Ligne) => void }) {
  return (
    <>
      <td className={TD}>{l?.numero}</td>
      <td className={TD}>
        <div className="flex items-start justify-between gap-1">
          <span>{l?.intitule}</span>
          {l && onRemove && (
            <button
              type="button"
              onClick={() => onRemove(l)}
              aria-label={`Supprimer la ligne ${l.numero}`}
              className="shrink-0 rounded p-0.5 text-neutral-500 opacity-0 transition hover:text-[#FC3D32] focus-visible:opacity-100 group-hover:opacity-100"
            >
              <Trash2 className="size-4" />
            </button>
          )}
        </div>
      </td>
      <td className={`${TD} text-right tabular-nums`}>{l && fmtN(l.creditsOuvertsN1)}</td>
      <td className={`${TD} text-right tabular-nums`}>{l && fmtN(l.realisation)}</td>
    </>
  );
}

export function EtatSynthese({ etablissement, exercice, section, etat, footer, onRemove }: Props) {
  const n = etat?.numeroTotal ?? (section === "INVESTISSEMENT" ? 2 : 1);
  const rows = Math.max(etat?.depenses.length ?? 0, etat?.recettes.length ?? 0);
  const calc = etat?.calcul ?? { depenses: EMPTY_COTE, recettes: EMPTY_COTE };
  const credits = `Crédits ouverts définitifs ${exercice ? exercice - 1 : "N-1"}`;
  const calculs = [
    ["sousTotal", "SOUS-TOTAL", "SOUS-TOTAL", true],
    ["resultatR1", "RÉSULTAT BÉNÉFICIAIRE R1", "RÉSULTAT DÉFICITAIRE R1", false],
    ["total", `TOTAL ${n}`, `TOTAL ${n}`, true],
  ] as const;
  const heads = (r: string) => ["N° compte", "Intitulés", credits, `Réalisations : ${r}`];

  return (
    <div className="border border-neutral-300 bg-white px-9 py-8 text-neutral-900">
      <div className="space-y-2 text-center text-base">
        <p className="font-semibold">RÉPUBLIQUE DE MADAGASCAR</p>
        <p className="text-xl">ÉTAT DE SYNTHÈSE DU COMPTE ADMINISTRATIF DE {etablissement}</p>
        <p className="font-semibold">AU TITRE DE LA GESTION {exercice ?? "____"}</p>
        <p className="font-semibold">{section ? `SECTION ${section}` : "SECTION À SÉLECTIONNER"}</p>
      </div>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-250 table-fixed border-collapse text-lg">
          <colgroup>
            {COLS.map((w, i) => (
              <col key={i} style={{ width: `${w}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th colSpan={4} className={TH}>DÉPENSES</th>
              <th colSpan={4} className={TH}>RECETTES</th>
            </tr>
            <tr>
              {[...heads("Mandatements"), ...heads("Recouvrement")].map((h, i) => (
                <th key={i} className={TH}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows === 0 ? (
              <tr>
                <td colSpan={4} className={`${TD} h-16 text-center align-middle italic text-neutral-500`}>Aucune dépense ajoutée</td>
                <td colSpan={4} className={`${TD} h-16 text-center align-middle italic text-neutral-500`}>Aucune recette ajoutée</td>
              </tr>
            ) : (
              Array.from({ length: rows }, (_, k) => (
                <tr key={k} className="group bulge-row hover:bg-brand-50">
                  <Cells l={etat?.depenses[k]} onRemove={onRemove} />
                  <Cells l={etat?.recettes[k]} onRemove={onRemove} />
                </tr>
              ))
            )}
            {calculs.map(([key, gauche, droite, strong]) => (
              <tr key={key} className={strong ? "bg-brand-50 font-semibold" : ""}>
                <td colSpan={2} className={TD}>{gauche}</td>
                <td className={`${TD} tabular-nums`}>{fmtN(calc.depenses[key].credits)}</td>
                <td className={`${TD} tabular-nums`}>{fmtN(calc.depenses[key].realisations)}</td>
                <td colSpan={2} className={TD}>{droite}</td>
                <td className={`${TD} tabular-nums`}>{fmtN(calc.recettes[key].credits)}</td>
                <td className={`${TD} tabular-nums`}>{fmtN(calc.recettes[key].realisations)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex justify-between text-base text-neutral-600">
        <span>Montants exprimés en Ariary</span>
        <span>{footer}</span>
      </div>
    </div>
  );
}