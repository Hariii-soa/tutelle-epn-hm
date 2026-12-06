import { Check } from "lucide-react";
import type { DashboardEtab } from "./dashboard.api";

const TZ = "Indian/Antananarivo";
const jour = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeZone: TZ });
const heure = new Intl.DateTimeFormat("fr-FR", { timeStyle: "short", timeZone: TZ });
const maj = (iso: string) => `${jour.format(new Date(iso))} ${heure.format(new Date(iso))}`;

function Etat({ done }: { done: boolean }) {
  return (
    <span className="inline-flex items-center gap-3 text-[17px] font-semibold">
      <span
        aria-hidden
        className={`grid size-7 place-items-center rounded-md border-2 transition ${
          done ? "border-brand bg-brand text-white" : "border-neutral-400 bg-white"
        }`}
      >
        {done && <Check className="size-5" strokeWidth={3} />}
      </span>
      <span className={done ? "text-brand-700" : "text-neutral-600"}>{done ? "Enregistré" : "À compléter"}</span>
    </span>
  );
}

const TH = "px-4 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-600";

export function SuiviTable({ rows }: { rows: DashboardEtab[] }) {
  return (
    <div className="overflow-x-auto px-6 pb-8 pt-6">
      <table className="w-full min-w-225 text-left">
        <thead>
          <tr className="bg-brand-50">
            <th scope="col" className={`${TH} rounded-l-xl`}>Établissement</th>
            <th scope="col" className={TH}>Budget additionnel</th>
            <th scope="col" className={TH}>Compte administratif</th>
            <th scope="col" className={`${TH} rounded-r-xl`}>Avancement</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200/80">
          {rows.map((e, i) => (
            <tr
              key={e.id}
              className="animate-rise bulge-row hover:bg-brand-50/50 motion-reduce:animate-none"
              style={{ animationDelay: `${450 + i * 90}ms` }}
            >
              <th scope="row" className="px-4 py-6 font-normal">
                <p className="text-xl font-medium text-neutral-900">{e.nom}</p>
                <p className="mt-1.5 text-sm text-neutral-500">
                  {e.derniereMiseAJour ? `Dernière mise à jour le ${maj(e.derniereMiseAJour)}` : "Aucun document enregistré"}
                </p>
              </th>
              <td className="px-4 py-6"><Etat done={e.budgetAdditionnel} /></td>
              <td className="px-4 py-6"><Etat done={e.compteAdministratif} /></td>
              <td className="px-4 py-6">
                <span
                  className={`inline-block rounded-full px-4 py-2 text-sm font-semibold tabular-nums ${
                    e.termines === e.total ? "bg-brand-100 text-brand-700" : "bg-neutral-100 text-neutral-700"
                  }`}
                >
                  {e.termines} / {e.total}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}