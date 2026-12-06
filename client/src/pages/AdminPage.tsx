import { useEffect, useState } from "react";
import { AppHeader } from "../common/ui/AppHeader";
import { Enter } from "../common/ui/Enter";
import { getStats, type AdminStats } from "../features/audit/audit.api";
import AuditTab from "../features/audit/AuditTab";
import UsersTab from "../features/users/UsersTab";

const TABS = [
  { key: "users", label: "Gestion des utilisateurs" },
  { key: "audit", label: "Journal d'audit" },
] as const;
type Tab = (typeof TABS)[number]["key"];

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("users");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [rev, setRev] = useState(0);

  useEffect(() => {
    getStats().then(setStats).catch(() => setStats(null));
  }, [rev]);

  const tiles = [
    { label: "Utilisateurs", value: stats?.utilisateurs },
    { label: "Comptes actifs", value: stats?.comptesActifs },
    { label: "Connexions aujourd'hui", value: stats?.connexionsAujourdhui },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-grid">
      <div className="relative mx-auto flex min-h-screen max-w-375 flex-col gap-6 px-6 py-6">
        {/* Carte du logo : arrive de la gauche */}
        <Enter from="left">
          <AppHeader eyebrow="Administration" title="Gestion du bureau de tutelle" />
        </Enter>

        {/* Carte de l'espace administrateur : arrive de la droite */}
        <Enter from="right" delay={150}>
           <section className="relative overflow-hidden rounded-4xl bg-linear-to-br from-brand via-brand-700 to-brand-900 px-10 py-9 text-white shadow-xl shadow-brand/20">
            <div aria-hidden className="pointer-events-none absolute -right-24 -top-32 size-105 animate-float rounded-full bg-white/10 blur-3xl motion-reduce:animate-none" />
            <div className="relative flex flex-col items-center gap-7 text-center">
              <div className="max-w-190">
                <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-white/70">Espace administrateur</p>
                <h2 className="mt-3 text-[clamp(2.25rem,4vw,3.5rem)] font-medium leading-none tracking-tight">
                  Pilotez les accès en toute simplicité.
                </h2>
                <p className="mt-4 text-base leading-7 text-white/80">
                  Créez les comptes, contrôlez leur statut et consultez les connexions du jour.
                </p>
              </div>
              <dl className="grid grid-cols-3 gap-4">
                {tiles.map((t) => (
                  <div key={t.label} className="min-w-44 rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur">
                    <dd className="text-4xl font-semibold tabular-nums">{t.value ?? "–"}</dd>
                    <dt className="mt-2 text-base text-white/80">{t.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </Enter>

        <Enter from="up" delay={300}>
          <div
            role="tablist"
            aria-label="Sections d'administration"
            className="grid grid-cols-2 gap-3 rounded-4xl border border-brand/10 bg-white/90 p-3 shadow-sm backdrop-blur"
          >
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                id={`tab-${t.key}`}
                aria-selected={tab === t.key}
                aria-controls={`panel-${t.key}`}
                onClick={() => setTab(t.key)}
                className={`h-14 rounded-2xl text-base font-semibold transition ${
                  tab === t.key ? "bg-brand text-white shadow-lg shadow-brand/25" : "text-neutral-600 hover:bg-brand-50 hover:text-brand"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </Enter>

        {/* Les cartes de chaque onglet arrivent du bas (rejoué à chaque changement d'onglet) */}
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="flex-1">
          {tab === "users" ? <UsersTab onChange={() => setRev((r) => r + 1)} /> : <AuditTab refreshKey={rev} />}
        </div>
      </div>
    </div>
  );
}
