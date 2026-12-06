import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { ApiError } from "../common/api";
import { Alert } from "../common/ui/Alert";
import { AgentShell } from "../common/ui/AgentShell";
import { Button } from "../common/ui/Button";
import { Reveal } from "../common/ui/Reveal";
import { useCountUp } from "../common/useCountUp";
import { getDashboard, type Dashboard } from "../features/dashboard/dashboard.api";
import { SuiviTable } from "../features/dashboard/SuiviTable";

function Progression({ termines, total, pourcentage }: Dashboard["progression"]) {
  const shown = useCountUp(pourcentage);
  return (
    <div className="min-w-[320px] rounded-3xl border border-white/20 bg-white/10 p-7 backdrop-blur">
      <p className="text-5xl font-semibold tabular-nums">{shown} %</p>
      <p className="mt-3 text-base text-white/80">
        {termines} document{termines > 1 ? "s" : ""} sur {total}
      </p>
      <div
        role="progressbar"
        aria-label="Avancement global"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pourcentage}
        className="mt-5 h-2 overflow-hidden rounded-full bg-white/20"
      >
        <div className="h-full rounded-full bg-white" style={{ width: `${shown}%` }} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    getDashboard()
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Une erreur est survenue"));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  return (
    <AgentShell>
      <Reveal delay={200}>
        <section className="overflow-hidden rounded-4xl border border-brand/10 bg-white shadow-sm">
          <div className="relative overflow-hidden bg-linear-to-br from-brand via-brand-700 to-brand-900 px-14 py-14 text-white">
            <div aria-hidden className="absolute -right-24 -top-32 size-105 animate-float rounded-full bg-white/10 blur-3xl motion-reduce:animate-none" />
            <div className="relative flex flex-wrap items-center justify-between gap-10">
              <div className="max-w-190">
                <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-white/70">
                  Suivi en temps réel · Exercice {data?.exercice ?? "…"}
                </p>
                <h1 className="mt-5 text-[clamp(3rem,5vw,4.75rem)] font-medium leading-none tracking-tight">Tableau de bord.</h1>
                <p className="mt-6 text-lg leading-8 text-white/80">
                  Les cases sont cochées automatiquement dès qu'un document est enregistré dans les archives de l'établissement.
                </p>
              </div>
              {data && <Progression {...data.progression} />}
            </div>
          </div>

          {error && (
            <div className="space-y-3 p-8">
              <Alert kind="error">{error}</Alert>
              <Button variant="outline" onClick={() => { setError(null); load(); }}>Réessayer</Button>
            </div>
          )}
          {!data && !error && (
            <div className="grid place-items-center py-24" role="status" aria-label="Chargement">
              <Loader2 className="size-8 animate-spin text-brand" />
            </div>
          )}
          {data && <SuiviTable rows={data.etablissements} />}
        </section>
      </Reveal>
    </AgentShell>
  );
}