import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import { Alert } from "../../common/ui/Alert";
import { Enter } from "../../common/ui/Enter";
import { currentYearMg, fmtAr } from "../../common/format";
import type { EtablissementDetail } from "../etablissements/etablissements.api";
import { getEquilibre, type Equilibre, type Resultat } from "./ba.api";
import { errMsg, parseExercice } from "./ba.rules";
import { ExerciceField } from "./ExerciceField";

type Props = { etab: EtablissementDetail; refreshKey: number };

const RESULTAT: Record<Resultat, { badge: string; badgeCls: string; amountCls: string; text: string }> = {
  EGAL: {
    badge: "Équilibre",
    badgeCls: "bg-neutral-700 text-white",
    amountCls: "text-neutral-900",
    text: "Les recettes et les dépenses sont égales : le budget est équilibré.",
  },
  RECETTES_SUPERIEURES: {
    badge: "Excédent",
    badgeCls: "bg-brand text-white",
    amountCls: "text-brand-700",
    text: "Les recettes sont supérieures aux dépenses : le budget présente un excédent.",
  },
  RECETTES_INFERIEURES: {
    badge: "Déficit",
    badgeCls: "bg-[#FC3D32] text-white",
    amountCls: "text-[#FC3D32]",
    text: "Les dépenses sont supérieures aux recettes : le budget présente un déficit.",
  },
};

const ar = (n: number) => `${fmtAr(n)} Ar`;
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${ar(Math.abs(n))}`;

function Carte({ title, total, lignes, tone }: { title: string; total: number; lignes: [string, number][]; tone: "recettes" | "depenses" }) {
  const rec = tone === "recettes";
  const Icon = rec ? ArrowUp : ArrowDown;
  return (
    <Enter from={rec ? "left" : "right"} delay={200} className="h-full">
      <section className="h-full overflow-hidden rounded-2xl border border-brand/10 bg-white shadow-sm">
        <div className={`flex items-center gap-5 px-7 py-7 ${rec ? "bg-brand-50" : "bg-amber-50"}`}>
          <span aria-hidden className={`grid size-14 place-items-center rounded-xl bg-white shadow-sm ${rec ? "text-brand" : "text-amber-700"}`}>
            <Icon className="size-6" />
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-neutral-600">{title}</p>
            <p className={`mt-1 text-4xl font-medium tabular-nums ${rec ? "text-brand-900" : "text-amber-900"}`}>{ar(total)}</p>
          </div>
        </div>
        <dl className="divide-y divide-neutral-200/80 px-7">
          {lignes.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-5 text-base">
              <dt className="text-neutral-600">{k}</dt>
              <dd className="font-semibold tabular-nums text-neutral-900">{ar(v)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </Enter>
  );
}

export default function BaEquilibreTab({ etab, refreshKey }: Props) {
  const [annee, setAnnee] = useState(String(currentYearMg()));
  const [res, setRes] = useState<{ key: number; data: Equilibre } | null>(null);
  const [err, setErr] = useState<{ key: number; message: string } | null>(null);
  const exercice = parseExercice(annee);

  // setState uniquement dans les callbacks asynchrones
  useEffect(() => {
    if (!exercice) return;
    let off = false;
    getEquilibre(etab.id, exercice)
      .then((data) => {
        if (off) return;
        setRes({ key: exercice, data });
        setErr(null);
      })
      .catch((e) => {
        if (off) return;
        setRes(null);
        setErr({ key: exercice, message: errMsg(e) });
      });
    return () => {
      off = true;
    };
  }, [etab.id, exercice, refreshKey]);

  const data = res && res.key === exercice ? res.data : null;
  const error = err && err.key === exercice ? err.message : null;
  const loading = exercice !== null && !data && !error;
  const complet = data ? data.sectionsArchivees === data.sectionsTotal : false;
  const r = data ? RESULTAT[data.resultat] : null;

  return (
    <div>
      <Enter from="left">
        <ExerciceField label="Année d'exercice :" value={annee} onChange={setAnnee} />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl font-medium tracking-tight">Tableau d'équilibre</h2>
          <p className="max-w-sm text-base leading-7 text-neutral-500">
            Comparaison des totaux de la colonne « Budget additionnel » des recettes et des dépenses de {etab.nom}.
          </p>
        </div>
      </Enter>

      {!exercice && <p className="mt-8 text-lg text-neutral-500">Saisissez une année d'exercice valide pour établir le tableau.</p>}
      {error && <div className="mt-8"><Alert kind="error" large>{error}</Alert></div>}
      {loading && (
        <div className="grid place-items-center py-16" role="status" aria-label="Chargement">
          <Loader2 className="size-8 animate-spin text-brand" />
        </div>
      )}

      {data && (
        <div className="mt-8 space-y-5">
          <Enter from="up" delay={100}>
            <p className="rounded-xl border border-brand/10 bg-brand-50/30 px-5 py-3.5 text-base text-neutral-600" aria-live="polite">
              {data.sectionsArchivees}/{data.sectionsTotal} sections archivées pour l'exercice {data.exercice}
            </p>
          </Enter>

          {!complet || !r ? (
            <Enter from="up" delay={200}>
              <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-base text-amber-900">
                Enregistrez les 4 sections du budget additionnel de {data.exercice} (recettes et dépenses, fonctionnement et investissement)
                pour établir le tableau d'équilibre.
              </div>
            </Enter>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                <Carte
                  tone="recettes"
                  title="Somme des recettes"
                  total={data.recettes.total}
                  lignes={[["Recettes de fonctionnement", data.recettes.fonctionnement], ["Recettes d'investissement", data.recettes.investissement]]}
                />
                <Carte
                  tone="depenses"
                  title="Somme des dépenses"
                  total={data.depenses.total}
                  lignes={[["Dépenses de fonctionnement", data.depenses.fonctionnement], ["Dépenses d'investissement", data.depenses.investissement]]}
                />
              </div>

              <Enter from="up" delay={400}>
                <section className="rounded-2xl border border-brand/20 bg-linear-to-br from-brand-50 to-white p-8" aria-live="polite">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-neutral-600">Recettes − dépenses</p>
                      <p className={`mt-3 text-6xl font-medium tabular-nums ${r.amountCls}`}>{signed(data.ecart)}</p>
                    </div>
                    <span className={`rounded-full px-6 py-2.5 text-base font-semibold ${r.badgeCls}`}>{r.badge}</span>
                  </div>
                  <p className="mt-5 text-base text-neutral-600">{r.text}</p>
                </section>
              </Enter>
            </>
          )}
        </div>
      )}
    </div>
  );
}