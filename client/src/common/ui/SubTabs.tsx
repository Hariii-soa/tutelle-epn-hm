import type { LucideIcon } from "lucide-react";
import { panelId, tabId } from "./subtabs.ids";

type Item<K extends string> = { key: K; label: string; icon: LucideIcon };
type Props<K extends string> = {
  /** Nom accessible de la barre (aria-label). */
  label: string;
  /** Préfixe des id ARIA : `${id}-tab-${key}` / `${id}-panel-${key}`. */
  id: string;
  items: readonly Item<K>[];
  value: K;
  /** NoInfer : K se déduit de `items` et `value`, pas du setter (sinon K retombe sur `string`). */
  onChange: (key: NoInfer<K>) => void;
};

const COLS: Record<number, string> = { 2: "grid-cols-2", 3: "grid-cols-3" };

/** Barre de sous-onglets commune au BA et au CA : une seule définition de taille et de style. */
export function SubTabs<K extends string>({ label, id, items, value, onChange }: Props<K>) {
  return (
    <div role="tablist" aria-label={label} className={`grid ${COLS[items.length] ?? "grid-cols-3"} gap-3 border-b border-brand/10 bg-brand-50/60 p-3`}>
      {items.map((s) => {
        const on = value === s.key;
        return (
          <button
            key={s.key}
            type="button"
            role="tab"
            id={tabId(id, s.key)}
            aria-selected={on}
            aria-controls={panelId(id, s.key)}
            onClick={() => onChange(s.key)}
            className={`flex h-16 items-center justify-center gap-3 rounded-xl text-lg font-semibold transition ${
              on ? "bg-white text-brand shadow-sm" : "text-neutral-600 hover:bg-white/60 hover:text-brand"
            }`}
          >
            <s.icon aria-hidden className="size-5" /> {s.label}
          </button>
        );
      })}
    </div>
  );
}