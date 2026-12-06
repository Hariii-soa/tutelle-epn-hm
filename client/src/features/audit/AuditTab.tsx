import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { ApiError } from "../../common/api";
import { Alert } from "../../common/ui/Alert";
import { Button } from "../../common/ui/Button";
import { Enter } from "../../common/ui/Enter";
import { getConnexions, type Connexion } from "./audit.api";

const heure = new Intl.DateTimeFormat("fr-FR", { timeStyle: "medium", timeZone: "Indian/Antananarivo" });
const jour = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "Indian/Antananarivo" });

const TH = "px-4 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-600";

export default function AuditTab({ refreshKey }: { refreshKey: number }) {
  const [rows, setRows] = useState<Connexion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);

  // setState uniquement dans les callbacks asynchrones
  const load = useCallback(() => {
    getConnexions()
      .then((r) => {
        setRows(r);
        setError(null);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Une erreur est survenue"))
      .finally(() => setBusy(false));
  }, []);
  useEffect(() => {
    load();
  }, [load, refreshKey]);

  return (
    <Enter from="up" delay={300}>
      <section className="rounded-4xl border border-brand/10 bg-white p-9 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-[13px]!">Journal d'audit</p>
            <h2 className="mt-3 text-3xl font-medium tracking-tight">Connexions du jour</h2>
            <p className="mt-3 text-base capitalize text-neutral-500">{jour.format(new Date())}</p>
          </div>
          <Button variant="outline" onClick={() => { setBusy(true); load(); }} loading={busy}>
            {!busy && <RefreshCw className="size-4" />} Actualiser
          </Button>
        </div>

        {error && <div className="mt-5"><Alert kind="error" large>{error}</Alert></div>}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-175 text-left">
            <thead>
              <tr className="bg-brand-50">
                <th scope="col" className={`${TH} rounded-l-xl`}>Heure</th>
                <th scope="col" className={TH}>Utilisateur</th>
                <th scope="col" className={TH}>Matricule</th>
                <th scope="col" className={`${TH} rounded-r-xl`}>Adresse IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/80">
              {!rows && !error && (
                <tr><td colSpan={4} className="py-12 text-center"><Loader2 className="mx-auto size-6 animate-spin text-brand" /></td></tr>
              )}
              {rows?.length === 0 && (
                <tr><td colSpan={4} className="py-12 text-center text-base text-neutral-500">Aucune connexion aujourd'hui.</td></tr>
              )}
              {rows?.map((r) => (
                <tr key={r.id} className="group bulge-row hover:bg-brand-50">
                  {/* Barre d'accentuation + glissement du nom au survol de la ligne */}
                  <td className="relative px-4 py-5 text-[17px] tabular-nums before:absolute before:inset-y-3 before:left-0 before:w-1 before:rounded-full before:bg-brand before:opacity-0 before:transition-opacity group-hover:before:opacity-100">
                    {heure.format(new Date(r.at))}
                  </td>
                  <td className="px-4 py-5">
                    <p className="text-xl font-medium text-neutral-900 transition duration-200 group-hover:translate-x-1.5 group-hover:text-brand">
                      {r.prenoms} {r.nom}
                    </p>
                  </td>
                  <td className="px-4 py-5 font-mono text-[17px]">{r.matricule}</td>
                  <td className="px-4 py-5 font-mono text-[17px] text-neutral-600">{r.ip ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Enter>
  );
}
