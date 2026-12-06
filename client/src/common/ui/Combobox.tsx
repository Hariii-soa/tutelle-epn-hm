import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, Check } from "lucide-react";

export type Opt = { value: string; label: string };

type Props = {
  label: string;
  options: Opt[];
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  searchable?: boolean;
  error?: string;
  scale?: "md" | "lg"
};

const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function Combobox({ label, options, value, onChange, placeholder, searchable = false, error, scale = "md" }: Props) {
  const lg = scale === "lg";
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const selected = options.find((o) => o.value === value);
  const shown = useMemo(() => {
    const q = norm(query.trim());
    return q ? options.filter((o) => norm(o.label).includes(q)) : options;
  }, [options, query]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };
  const show = () => {
    setQuery("");
    setActive(Math.max(options.findIndex((o) => o.value === value), 0));
    setOpen(true);
  };
  const pick = (o: Opt) => {
    close();
    onChange(o.value);
  };

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${uid}-o${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, uid]);

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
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
        e.preventDefault();
        if (open && shown[active]) pick(shown[active]);
        else if (!open) show();
        break;
      case " ":
        if (searchable) break;
        e.preventDefault();
        if (open && shown[active]) pick(shown[active]);
        else show();
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          close();
        }
        break;
      case "Tab":
        close();
    }
  }

  return (
    <div ref={root} className="relative">
      <label htmlFor={uid} className={`mb-2 block font-semibold text-neutral-900 ${lg ? "text-lg" : "text-[13px]"}`}>
        {label}
      </label>
      <div className="relative">
        <input
          id={uid}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${uid}-list`}
          aria-autocomplete={searchable ? "list" : "none"}
          aria-activedescendant={open && shown[active] ? `${uid}-o${active}` : undefined}
          aria-invalid={!!error}
          aria-describedby={error ? `${uid}-err` : undefined}
          autoComplete="off"
          readOnly={!searchable}
          value={open && searchable ? query : (selected?.label ?? "")}
          placeholder={open && searchable && selected ? selected.label : placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            if (!open) setOpen(true);
          }}
          onClick={() => {
            if (!open) show();
            else if (!searchable) close();
          }}
          onKeyDown={onKeyDown}
          className={`w-full truncate rounded-xl border bg-white pl-3.5 pr-11 text-neutral-900 shadow-xs transition placeholder:text-neutral-600 hover:border-neutral-400 focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
            lg ? "h-14 text-lg" : "h-12 text-sm"
          } ${searchable ? "" : "cursor-pointer"} ${
            error ? "border-red-500" : open || selected ? "border-brand/50" : "border-neutral-200"
          }`}
        />
        <ChevronDown
          aria-hidden
          className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 transition-transform ${lg ? "size-6" : "size-4"} ${open ? "rotate-180 text-brand" : ""}`}
        />
      </div>

      {open && (
        <ul
          id={`${uid}-list`}
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 top-full z-30 mt-2 max-h-72 overflow-auto rounded-2xl border border-brand/10 bg-white p-2 shadow-xl shadow-brand/15"
        >
          {!shown.length && (
            <li role="presentation" className="px-4 py-3 text-base text-neutral-500">
              Aucun résultat
            </li>
          )}
          {shown.map((o, i) => {
            const isSel = o.value === value;
            const isActive = i === active;
            return (
              <li
                key={o.value}
                id={`${uid}-o${i}`}
                role="option"
                aria-selected={isSel}
                data-active={isActive}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o)}
                className={`bulge flex cursor-pointer items-center justify-between gap-3 rounded-xl px-4 font-medium ${lg ? "py-3 text-lg" : "py-2.5 text-sm"}${
                isSel
                ? isActive ? "bg-brand-700 text-white" : "bg-brand text-white"
                : isActive ? "bg-brand-100 text-brand-700" : "text-neutral-800"
                }`}
             >
                <span>{o.label}</span>
                {isSel && <Check aria-hidden className="size-4 shrink-0" />}
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <p id={`${uid}-err`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}