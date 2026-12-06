import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { ApiError } from "../common/api";
import { Alert } from "../common/ui/Alert";
import { AgentShell } from "../common/ui/AgentShell";
import { Button } from "../common/ui/Button";
import { Reveal } from "../common/ui/Reveal";
import { useAuth } from "../features/auth/AuthContext";
import BaTab from "../features/ba/BaTab";
import CaTab from "../features/ca/CaTab";
import { getEtablissement, type EtablissementDetail } from "../features/etablissements/etablissements.api";

const TABS = [
  { key: "ba", code: "BA", label: "Budget additionnel" },
  { key: "ca", code: "CA", label: "Compte administratif" },
] as const;

function Vue({ id }: { id: string }) {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get("onglet") === "ca" ? "ca" : "ba";
  const [etab, setEtab] = useState<EtablissementDetail | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const load = useCallback(() => {
    getEtablissement(id)
      .then((e) => {
        setEtab(e);
        setError(null);
      })
      .catch((e) => setError(e instanceof ApiError ? e : new ApiError(0, "ERROR", "Une erreur est survenue")));
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);

  if (error)
    return (
      <div className="space-y-3 rounded-4xl border border-brand/10 bg-white p-8 shadow-sm">
        <Alert kind="error">{error.message}</Alert>
        {error.status !== 400 && error.status !== 404 && (
          <Button variant="outline" onClick={() => { setError(null); load(); }}>Réessayer</Button>
        )}
      </div>
    );

  if (!etab)
    return (
      <div className="grid place-items-center rounded-4xl border border-brand/10 bg-white py-24 shadow-sm" role="status" aria-label="Chargement">
        <Loader2 className="size-8 animate-spin text-brand" />
      </div>
    );

  return (
    <div className="space-y-6">
      <Reveal delay={150}>
        <section className="relative overflow-hidden rounded-4xl bg-linear-to-br from-brand via-brand-700 to-brand-900 px-12 py-9 text-white shadow-xl shadow-brand/20">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-32 size-105 animate-float rounded-full bg-white/10 blur-3xl motion-reduce:animate-none" />
          <div className="relative flex items-center gap-10">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-white/70">Espace administratif · {etab.nom}</p>
              <h1 className="mt-3 text-5xl font-medium tracking-tight">Bienvenue, {user?.prenoms}.</h1>
            </div>
            <span aria-hidden className="h-16 w-px shrink-0 bg-white/25" />
            <p className="text-lg leading-8 text-white/80">
              Bureau de tutelle des établissements publics nationaux de la région Haute Matsiatra.
            </p>
          </div>
        </section>
      </Reveal>

      <Reveal delay={300}>
        <section className="overflow-hidden rounded-4xl border border-brand/10 bg-white shadow-sm">
          <div role="tablist" aria-label="Documents de l'établissement" className="grid grid-cols-2 gap-3 p-4">
            {TABS.map((t) => {
              const on = tab === t.key;
              return (
                <button
                  key={t.key}
                  role="tab"
                  id={`tab-${t.key}`}
                  aria-selected={on}
                  aria-controls={`panel-${t.key}`}
                  onClick={() => setParams({ onglet: t.key }, { replace: true })}
                  className={`flex h-14 items-center justify-center gap-3 rounded-2xl border text-base font-semibold transition ${
                    on
                      ? "border-brand bg-brand text-white shadow-lg shadow-brand/25"
                      : "border-neutral-200 bg-white text-neutral-700 hover:border-brand/40 hover:bg-brand-50 hover:text-brand"
                  }`}
                >
                  <span className={`grid h-7 min-w-9 place-items-center rounded-md px-1.5 text-[11px] font-bold ${on ? "bg-white text-brand" : "bg-brand-100 text-brand-700"}`}>
                    {t.code}
                  </span>
                  {t.label}
                </button>
              );
            })}
          </div>
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="border-t border-brand/10">
            {tab === "ba" ? <BaTab etab={etab} /> : <CaTab etab={etab} />}
          </div>
        </section>
      </Reveal>
    </div>
  );
}

export default function EtablissementPage() {
  const { id = "" } = useParams();
  return (
    <AgentShell>
      <Vue key={id} id={id} />
    </AgentShell>
  );
}