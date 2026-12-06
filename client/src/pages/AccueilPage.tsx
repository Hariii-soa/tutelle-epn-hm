import { Check, User } from "lucide-react";
import { AgentShell } from "../common/ui/AgentShell";
import { Reveal } from "../common/ui/Reveal";
import { useAuth } from "../features/auth/AuthContext";

const POINTS = ["Suivi des dépenses", "Contrôle des recettes", "Synthèses annuelles"];

export default function AccueilPage() {
  const { user } = useAuth();
  return (
    <AgentShell>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <Reveal delay={200} className="h-full">
          <section className="relative flex h-full min-h-170 flex-col justify-center overflow-hidden rounded-4xl border border-brand/10 bg-white p-16 shadow-sm">
            <div aria-hidden className="absolute -bottom-28 right-8 size-85 rounded-full border-48 border-brand/5" />
            <p className="eyebrow text-[13px]">Service Regional du Budget Haute Matsiatra</p>
            <h1 className="mt-7 text-[clamp(3rem,5.6vw,5.5rem)] font-medium leading-[1.02] tracking-tight">
              Bienvenue dans votre espace de tutelle<span className="text-brand">.</span>
            </h1>
            <p className="mt-9 max-w-2xl text-[21px] leading-9 text-neutral-700">
              Sélectionnez un établissement dans le menu supérieur pour renseigner ses données dans le budget programme,
              générer son état de synthèse ou consulter ses archives.
            </p>
            <div className="mt-10 flex w-fit items-center gap-4 rounded-2xl border border-brand/15 bg-brand-50/60 px-5 py-4">
              <span className="grid size-14 place-items-center rounded-xl bg-brand text-white shadow-md shadow-brand/25">
                <User aria-hidden className="size-7" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-600">Session active</p>
                <p className="text-xl font-semibold">{user?.prenoms} {user?.nom}</p>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal delay={350} className="h-full">
           <aside className="relative flex h-full min-h-170 flex-col justify-center overflow-hidden rounded-4xl bg-linear-to-br from-brand via-brand-700 to-brand-900 p-11 text-white shadow-xl shadow-brand/20">
            <div aria-hidden className="absolute -right-24 -top-24 size-90 animate-float rounded-full bg-white/10 blur-3xl motion-reduce:animate-none" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Votre mission</p>
            <h2 className="mt-4 text-[44px] font-medium leading-[1.05] tracking-tight">Superviser avec clarté</h2>
            <ul className="mt-8 space-y-4 border-t border-white/20 pt-7">
              {POINTS.map((p, i) => (
                <li key={p} className="flex animate-rise items-center gap-3 text-base font-medium motion-reduce:animate-none" style={{ animationDelay: `${600 + i * 120}ms` }}>
                  <Check aria-hidden className="size-5 text-white/80" /> {p}
                </li>
              ))}
            </ul>
          </aside>
        </Reveal>
      </div>
    </AgentShell>
  );
}