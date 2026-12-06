import { useId } from "react";
import { exerciceError } from "./ba.rules";

type Props = { label: string; value: string; onChange: (v: string) => void };

export function ExerciceField({ label, value, onChange }: Props) {
  const id = useId();
  const err = exerciceError(value);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={id} className="eyebrow text-sm!">
          {label}
        </label>
        <input
          id={id}
          inputMode="numeric"
          maxLength={4}
          autoComplete="off"
          placeholder="Ex. 2026"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
          aria-invalid={!!err}
          aria-describedby={err ? `${id}-err` : undefined}
          className={`h-12 w-32 rounded-lg border bg-white px-3.5 text-base tabular-nums text-neutral-900 shadow-xs transition placeholder:text-neutral-400 hover:border-neutral-400 focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none ${
            err ? "border-red-500" : "border-neutral-200"
          }`}
        />
      </div>
      {err && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm font-medium text-red-600">
          {err}
        </p>
      )}
    </div>
  );
}