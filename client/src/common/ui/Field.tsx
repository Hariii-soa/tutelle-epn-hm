import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
  action?: ReactNode;
  /** Badge d'unité à droite de l'input (ex. « Ar »). */
  suffix?: ReactNode;
  /** "lg" : tailles de l'espace admin / utilisateur (text-base, h-14). Défaut "md". */
  scale?: "md" | "lg";
};

export function Field({ label, icon: Icon, error, hint, action, suffix, scale = "md", type = "text", className = "", ...rest }: Props) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPwd = type === "password";
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  const lg = scale === "lg";

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className={`${lg ? "text-base" : "text-[13px]"} font-semibold text-neutral-900`}>
          {label}
        </label>
        {action}
      </div>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-neutral-500 ${lg ? "left-4 size-5" : "left-3.5 size-4"}`}
          />
        )}
        <input
          id={id}
          type={isPwd && shown ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`w-full rounded-xl border bg-white text-neutral-900 shadow-xs transition placeholder:text-neutral-400 hover:border-neutral-400 focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none read-only:cursor-default read-only:bg-neutral-50 read-only:text-neutral-700 disabled:cursor-not-allowed disabled:opacity-60 ${
            lg ? "h-14 text-base" : "h-12 text-sm"
          } ${Icon ? (lg ? "pl-12" : "pl-10") : "pl-3.5"} ${isPwd ? "pr-11" : suffix ? "pr-14" : "pr-3.5"} ${error ? "border-red-500" : "border-neutral-200"}`}
          {...rest}
        />
        {suffix && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-brand-50 px-2 py-1 text-xs font-bold text-brand-700"
          >
            {suffix}
          </span>
        )}
        {isPwd && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-500 hover:text-brand"
          >
            {shown ? <EyeOff className={lg ? "size-5" : "size-4"} /> : <Eye className={lg ? "size-5" : "size-4"} />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-err`} role="alert" className={`mt-1.5 font-medium text-red-600 ${lg ? "text-sm" : "text-xs"}`}>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={`mt-1.5 text-neutral-500 ${lg ? "text-sm" : "text-xs"}`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}