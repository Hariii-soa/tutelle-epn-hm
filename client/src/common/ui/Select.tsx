import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

export type SelectOption = { value: string; label: string };

type Props = {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Champ de recherche (insensible aux accents) dans la liste. */
  searchable?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  /** "lg" : tailles de l'espace de saisie (text-base, h-14). Défaut "md". */
  scale?: "md" | "lg";
};

const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function Select({ label, options, value, onChange, placeholder, searchable, disabled, error, className = "", scale = "md" }: Props) {
  const lg = scale === "lg";
  const uid = useId();
  const listId = `${uid}-list`;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const selected = options.find((o) => o.value === value);

  const shown = useMemo(() => {
    const q = norm(query.trim());
    return q ? options.filter((o) => norm(o.label).includes(q)) : options;
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${uid}-o${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, uid]);

  const show = () => {
    setQuery("");
    setActive(Math.max(options.findIndex((o) => o.value === value), 0));
    setOpen(true);
  };
  const pick = (o: SelectOption) => {
    setOpen(false);
    onChange(o.value);
    trigger.current?.focus();
  };

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault();
        if (!open) return show();
        if (!shown.length) return;
        const d = e.key === "ArrowDown" ? 1 : -1;
        setActive((i) => (i + d + shown.length) % shown.length);
        break;
      }
      case "Enter":
        if (!open) return;
        e.preventDefault();
        if (shown[active]) pick(shown[active]);
        break;
      case "Escape":
        if (!open) return;
        e.preventDefault();
        setOpen(false);
        trigger.current?.focus();
        break;
      case "Tab":
        setOpen(false);
    }
  }

  const activeId = open && shown[active] ? `${uid}-o${active}` : undefined;

  return (
    <div ref={root} className={`relative ${className}`} onKeyDown={onKeyDown}>
      <label htmlFor={uid} className={`block font-semibold text-neutral-900 ${lg ? "mb-2 text-base" : "mb-1.5 text-[13px]"}`}>
        {label}
      </label>
      <button
        ref={trigger}
        id={uid}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={searchable ? undefined : activeId}
        aria-invalid={!!error}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border bg-white text-left shadow-xs transition ${lg ? "h-14 px-4 text-base" : "h-12 px-3.5 text-sm"} hover:border-neutral-400 focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
          error ? "border-red-500" : open ? "border-brand" : "border-neutral-200"
        }`}
      >
        <span className={`truncate ${selected ? "font-medium text-neutral-900" : "text-neutral-700"}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown aria-hidden className={`${lg ? "size-5" : "size-4"} shrink-0 text-neutral-500 transition-transform ${open ? "rotate-180 text-brand" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-2xl border border-brand/10 bg-white p-2 shadow-xl shadow-brand/15">
          {searchable && (
            <div className="relative mb-2">
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                role="searchbox"
                aria-label={`Rechercher : ${label}`}
                aria-controls={listId}
                aria-activedescendant={activeId}
                placeholder="Rechercher un numéro ou un intitulé"
                className={`w-full rounded-lg border border-neutral-200 pl-9 pr-3 focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none ${lg ? "h-12 text-base" : "h-10 text-sm"}`}
              />
            </div>
          )}
          <ul id={listId} role="listbox" aria-label={label} className="max-h-72 overflow-auto">
            {shown.map((o, i) => {
              const isSel = o.value === value;
              const isActive = i === active;
              return (
                <li
                  key={o.value}
                  id={`${uid}-o${i}`}
                  role="option"
                  aria-selected={isSel}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(o)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 font-medium transition-colors ${lg ? "py-3 text-base" : "py-2.5 text-sm"} ${
                    isSel ? (isActive ? "bg-brand-700 text-white" : "bg-brand text-white") : isActive ? "bg-brand-100 text-brand-700" : "text-neutral-800"
                  }`}
                >
                  <span>{o.label}</span>
                  {isSel && <Check aria-hidden className="size-4 shrink-0" />}
                </li>
              );
            })}
            {!shown.length && <li role="presentation" className={`px-3.5 py-3 text-neutral-500 ${lg ? "text-base" : "text-sm"}`}>Aucun résultat</li>}
          </ul>
        </div>
      )}
      {error && (
        <p role="alert" className={`mt-1.5 font-medium text-red-600 ${lg ? "text-sm" : "text-xs"}`}>
          {error}
        </p>
      )}
    </div>
  );
}