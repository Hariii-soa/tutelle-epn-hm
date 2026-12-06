import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

type Option = { id: string; nom: string };

type Props = {
  id?: string;
  options: Option[];
  value: string;
  placeholder: string;
  disabled?: boolean;
  onChange: (id: string) => void;
};

export function EtabCombobox({ id, options, value, placeholder, disabled, onChange }: Props) {
  const uid = useId();
  const listId = `${uid}-list`;
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const selected = options.find((o) => o.id === value);

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);

  const show = () => {
    setActive(Math.max(options.findIndex((o) => o.id === value), 0));
    setOpen(true);
  };
  const pick = (o: Option) => {
    setOpen(false);
    if (o.id !== value) onChange(o.id);
  };

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (!options.length) return;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault();
        if (!open) return show();
        const d = e.key === "ArrowDown" ? 1 : -1;
        setActive((i) => (i + d + options.length) % options.length);
        break;
      }
      case "Home":
      case "End":
        if (!open) return;
        e.preventDefault();
        setActive(e.key === "Home" ? 0 : options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (open && active >= 0) pick(options[active]);
        else show();
        break;
      case "Escape":
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
    }
  }

  return (
    <div ref={root} className="relative w-110 max-w-full">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${uid}-o${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`flex h-14 w-full items-center justify-between gap-3 rounded-xl border bg-white pl-4 pr-4 text-left text-base font-semibold text-neutral-900 transition hover:border-brand/40 hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand/10 disabled:cursor-not-allowed disabled:opacity-60 ${
          open || selected ? "border-brand" : "border-neutral-200"
        }`}
      >
        <span className="truncate">{selected?.nom ?? placeholder}</span>
        <ChevronDown aria-hidden className={`size-5 shrink-0 text-neutral-600 transition-transform ${open ? "rotate-180 text-brand" : ""}`} />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Établissements"
          className="absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-auto rounded-2xl border border-brand/10 bg-white p-2 shadow-xl shadow-brand/15"
        >
          {options.map((o, i) => {
            const isSel = o.id === value;
            const isActive = i === active;
            return (
              <li
                key={o.id}
                id={`${uid}-o${i}`}
                role="option"
                aria-selected={isSel}
                data-active={isActive}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o)}
                className={`bulge flex cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3 text-base font-medium ${
                isSel
                ? isActive ? "bg-brand-700 text-white" : "bg-brand text-white"
                : isActive ? "bg-brand-100 text-brand-700" : "text-neutral-800"
                }`}
              >
                <span>{o.nom}</span>
                {isSel && <Check aria-hidden className="size-4 shrink-0" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}