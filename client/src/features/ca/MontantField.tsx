import { useId } from "react";
import { fmt } from "./utils";

type Props = { label: string; value: string; onChange: (digits: string) => void; placeholder: string };

export function MontantField({ label, value, onChange, placeholder }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-lg font-semibold text-neutral-900">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={fmt(value)}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 13))}
          className="h-14 w-full rounded-xl border border-neutral-200 bg-white pl-3.5 pr-14 … text-lg tabular-nums text-neutral-900 shadow-xs transition placeholder:text-neutral-400 hover:border-neutral-400 focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        <span aria-hidden className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md bg-brand-100  px-2 py-1 text-base font-bold text-brand-700">
          Ar
        </span>
      </div>
    </div>
  );
}