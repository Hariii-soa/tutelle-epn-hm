import { useState, type CSSProperties, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail, UserX } from "lucide-react";
import logo from "../../assets/logo.png";
import logoDgbf from "../../assets/logo DGBF.png";
import { ApiError } from "../../common/api";
import { Alert } from "../../common/ui/Alert";
import { Button } from "../../common/ui/Button";
import { Field } from "../../common/ui/Field";
import { useAuth } from "./AuthContext";
import { homeOf } from "./guards";

type Banner = { seq: number; code: string; message: string };

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

/** Compte désactivé : entrée + secousse + halo pulsé sur l'icône. Les autres erreurs : simple entrée. */
function ErrorBanner({ banner }: { banner: Banner }) {
  if (banner.code !== "ACCOUNT_DISABLED")
    return (
      <div className="animate-alert-in">
        <Alert kind="error">{banner.message}</Alert>
      </div>
    );

  return (
    <div
      role="alert"
      className="animate-account-disabled flex items-start gap-3 rounded-xl border border-[#FC3D32]/30 bg-[#FC3D32]/10 px-4 py-3.5 text-sm text-[#8f1a12]"
    >
      <span className="relative mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[#FC3D32] text-white">
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#FC3D32]/50" />
        <UserX aria-hidden className="relative size-4" />
      </span>
      <span>
        <strong className="block font-semibold">Compte désactivé</strong>
        {banner.message}
      </span>
    </div>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifiant, setIdentifiant] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (!identifiant.trim()) local.identifiant = "Saisissez votre adresse e-mail ou identifiant";
    if (!password) local.password = "Saisissez votre mot de passe";
    setErrors(local);
    setBanner(null);
    if (Object.keys(local).length) return;

    setBusy(true);
    try {
      const user = await login({ identifiant: identifiant.trim(), password, remember });
      navigate(homeOf(user), { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      else
        setBanner({
          seq: Date.now(), // nouvelle clé = l'animation rejoue à chaque échec
          code: err instanceof ApiError ? err.code : "ERROR",
          message: err instanceof ApiError ? err.message : "Une erreur est survenue",
        });
      setBusy(false);
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      {/* Fond : logo en filigrane, teinte mate (flou léger + grain + vignette) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 animate-bg-in bg-[#f1f5f2]">
        <img
          src={logo}
          alt=""
          className="absolute left-1/2 top-1/2 w-[min(125vw,1400px)] max-w-none -translate-x-1/2 -translate-y-1/2 select-none opacity-[0.09] blur-[2px] grayscale-40"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(0_122_61/0.12)_100%)]" />
        <div className="absolute inset-0 bg-noise opacity-[0.07]" />
      </div>

      {/* Carte : panneau vert + formulaire */}
      <div
        style={delay(0.15)}
        className="animate-card-in relative grid w-full max-w-265 overflow-hidden rounded-[28px] shadow-2xl shadow-brand-900/25 lg:min-h-155 lg:grid-cols-[5fr_6fr]"
      >
        {/* Panneau institutionnel */}
        <section className="relative flex flex-col overflow-hidden bg-linear-to-br from-brand via-brand-700 to-brand-900 p-8 text-white sm:p-12">
          <div aria-hidden className="pointer-events-none absolute -bottom-40 -right-40 size-120 rounded-full border border-white/10" />
          <div aria-hidden className="pointer-events-none absolute -bottom-20 -right-20 size-85 rounded-full border border-white/10" />
          <div aria-hidden className="pointer-events-none absolute -top-28 right-0 size-80 rounded-full bg-white/5 blur-3xl" />

          {/* Logos directement sur le vert, sans cadre : animation propre, après la carte */}
          <div className="relative flex items-center gap-5">
            <img
              src={logo}
              alt="Ministère de l'Économie et des Finances — République de Madagascar"
              style={delay(0.9)}
              className="animate-logo-left h-24 w-auto brightness-[1.35] saturate-[1.1] sm:h-28"
            />
            <span aria-hidden style={delay(1.2)} className="animate-fade-in h-16 w-px bg-white/25" />
            <img
              src={logoDgbf}
              alt="Direction Générale du Budget et des Finances"
              style={delay(1.05)}
              className="animate-logo-right h-20 w-auto brightness-[1.15] sm:h-24"
            />
          </div>

          <div className="relative my-auto hidden pt-12 lg:block">
            <p style={delay(1.2)} className="animate-rise text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
              Portail officiel
            </p>
            <h2 style={delay(1.3)} className="animate-rise mt-4 text-4xl font-medium leading-[1.08] tracking-tight xl:text-[46px]">
              Une gestion publique plus simple, plus proche.
            </h2>
            <p style={delay(1.45)} className="animate-rise mt-6 max-w-sm text-[15px] leading-7 text-white/75">
              Accédez à votre espace administratif sécurisé et retrouvez les outils essentiels du bureau de tutelle.
            </p>
          </div>
        </section>

        {/* Formulaire */}
        <section className="relative flex items-center bg-white/90 p-8 backdrop-blur-xl sm:p-12">
          <div className="mx-auto w-full max-w-105">
            <p style={delay(0.9)} className="animate-rise eyebrow">Bureau de tutelle</p>
            <h1 style={delay(1.0)} className="animate-rise mt-3 text-[34px] font-medium leading-tight tracking-tight">
              Heureux de vous revoir
            </h1>
            <p style={delay(1.1)} className="animate-rise mt-2 text-[15px] text-neutral-500">
              Renseignez vos identifiants pour accéder à votre espace.
            </p>

            <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
              {banner && <ErrorBanner key={banner.seq} banner={banner} />}
              <div style={delay(1.2)} className="animate-rise">
                <Field
                  label="Adresse e-mail ou identifiant administrateur"
                  icon={Mail}
                  value={identifiant}
                  onChange={(e) => setIdentifiant(e.target.value)}
                  placeholder="nom@exemple.mg"
                  autoComplete="username"
                  autoFocus
                  error={errors.identifiant}
                />
              </div>
              <div style={delay(1.3)} className="animate-rise">
                <Field
                  label="Mot de passe"
                  type="password"
                  icon={Lock}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Saisissez votre mot de passe"
                  autoComplete="current-password"
                  error={errors.password}
                />
              </div>
              <label style={delay(1.4)} className="animate-rise flex w-fit cursor-pointer items-center gap-2 text-[13px] text-neutral-700">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="size-4 rounded border-neutral-300 accent-brand"
                />
                Se souvenir de moi
              </label>
              <div style={delay(1.5)} className="animate-rise">
                <Button type="submit" loading={busy} className="h-12.5 w-full text-[15px]">
                  {busy ? "Connexion…" : "Se connecter"}
                  {!busy && <ArrowRight className="size-4" />}
                </Button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
