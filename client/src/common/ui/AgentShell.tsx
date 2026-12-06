import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation, useMatch, useNavigate } from "react-router-dom";
import { HelpCircle } from "lucide-react";
import logoMinistere from "../../assets/logo.png";
import sceau from "../../assets/logo DGBF.png";
import { getEtablissements, type Etablissement } from "../../features/accueil/accueil.api";
import { topicFor } from "../../features/help/help.content";
import { HelpGuide } from "../../features/help/HelpGuide";
import { Enter } from "./Enter";
import { EtabCombobox } from "./EtabCombobox";
import { LogoutButton } from "./LogoutButton";
import { Reveal } from "./Reveal";

const MENUS = [
  { label: "Accueil", to: "/accueil" },
  { label: "Tableau de bord", to: "/tableau-de-bord" },
];

/** Page d'accueil : entrée directionnelle (comme l'espace admin). Autres pages : Reveal habituel. */
function Intro({ slide, from, delay = 0, className = "", children }: { slide: boolean; from: "left" | "right"; delay?: number; className?: string; children: ReactNode }) {
  return slide ? (
    <Enter from={from} delay={delay} className={className}>{children}</Enter>
  ) : (
    <Reveal delay={delay} className={className}>{children}</Reveal>
  );
}

export function AgentShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const match = useMatch("/etablissements/:id/*");
  const slide = Boolean(useMatch("/accueil"));
  const [etabs, setEtabs] = useState<Etablissement[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    getEtablissements().then(setEtabs).catch(() => setFailed(true));
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-grid">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-160 animate-float rounded-full bg-brand/10 blur-2xl motion-reduce:animate-none" />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 -left-40 size-140 animate-float rounded-full bg-brand/10 blur-2xl motion-reduce:animate-none" />

      <LogoutButton className="absolute right-6 top-5 z-20 bg-white" />

      <div className="relative mx-auto flex min-h-screen max-w-375 flex-col gap-6 px-6 py-6">
        {/* Logos : arrivent de la gauche */}
        <Intro slide={slide} from="left">
          <header className="flex items-center justify-between rounded-4xl border border-brand/10 bg-white/90 px-14 py-6 shadow-sm backdrop-blur">
            <img src={logoMinistere} alt="Ministère de l'Économie et des Finances — République de Madagascar" className="h-44 object-contain" />
            <img src={sceau} alt="Sceau du ministère de l'Économie et des Finances" className="h-40 object-contain" />
          </header>
        </Intro>

        {/* Menu : arrive de la droite */}
        <Intro slide={slide} from="right" delay={100} className="relative z-20">
          <nav aria-label="Navigation principale" className="flex flex-wrap items-center justify-center gap-5 rounded-4xl border border-brand/10 bg-white/90 p-4 shadow-sm backdrop-blur">
            {MENUS.map((m) => (
              <NavLink
                key={m.to}
                to={m.to}
                className={({ isActive }) =>
                  `inline-flex h-14 items-center rounded-2xl px-9 text-base font-semibold transition ${
                    isActive ? "bg-brand text-white shadow-lg shadow-brand/25" : "text-neutral-600 hover:bg-brand-50 hover:text-brand"
                  }`
                }
              >
                {m.label}
              </NavLink>
            ))}
            <div className="rounded-2xl bg-brand-50/70 px-4 pb-3 pt-3">
              <label htmlFor="etab" className="eyebrow block pb-2 text-[11px]">Établissements</label>
              <EtabCombobox
                id="etab"
                options={etabs ?? []}
                value={match?.params.id ?? ""}
                disabled={!etabs}
                placeholder={failed ? "Liste indisponible" : etabs ? "Sélectionner un établissement" : "Chargement…"}
                onChange={(id) => navigate(`/etablissements/${id}`)}
              />
            </div>
          </nav>
        </Intro>

        <main className="flex-1">{children}</main>

        <footer className="pb-2 text-center text-sm text-neutral-500">
          Ministère de l'Économie et des Finances · République de Madagascar
        </footer>
      </div>

      <button
        onClick={() => setHelp(true)}
        aria-label="Aide"
        className="fixed bottom-6 right-6 z-30 grid size-16 place-items-center rounded-full bg-brand text-white shadow-xl shadow-brand/30 transition hover:scale-105 hover:bg-brand-700"
      >
        <HelpCircle className="size-7" />
      </button>

      {help && <HelpGuide initial={topicFor(pathname, search)} onClose={() => setHelp(false)} />}
    </div>
  );
}