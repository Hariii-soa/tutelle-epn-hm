import { useState, type KeyboardEvent } from "react";
import { Compass, FileText, Landmark, LayoutDashboard, Lightbulb, Scale, type LucideIcon } from "lucide-react";
import { Button } from "../../common/ui/Button";
import { Modal } from "../../common/ui/Modal";
import { TOPICS, type TopicKey } from "./help.content";

const ICONS: Record<TopicKey, LucideIcon> = {
  start: Compass,
  ba: FileText,
  equilibre: Scale,
  ca: Landmark,
  dashboard: LayoutDashboard,
  tips: Lightbulb,
};

export function HelpGuide({ initial, onClose }: { initial: TopicKey; onClose: () => void }) {
  const [key, setKey] = useState<TopicKey>(initial);
  const topic = TOPICS.find((t) => t.key === key) ?? TOPICS[0];

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = TOPICS.findIndex((t) => t.key === key);
    const next = TOPICS[(i + (e.key === "ArrowDown" ? 1 : -1) + TOPICS.length) % TOPICS.length];
    setKey(next.key);
    document.getElementById(`help-tab-${next.key}`)?.focus();
  }

  return (
    <Modal title="Guide d'utilisation" size="xl" onClose={onClose}>
      <div className="grid gap-6 md:grid-cols-[230px_minmax(0,1fr)]">
        <div role="tablist" aria-label="Rubriques du guide" aria-orientation="vertical" onKeyDown={onKeyDown} className="flex flex-col gap-1.5">
          {TOPICS.map((t) => {
            const on = t.key === key;
            const Icon = ICONS[t.key];
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`help-tab-${t.key}`}
                aria-selected={on}
                aria-controls="help-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setKey(t.key)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] font-semibold transition ${
                  on ? "bg-brand text-white shadow-md shadow-brand/25" : "text-neutral-700 hover:bg-brand-50 hover:text-brand"
                }`}
              >
                <Icon aria-hidden className="size-5 shrink-0" /> {t.label}
              </button>
            );
          })}
        </div>

        <div
          key={topic.key}
          role="tabpanel"
          id="help-panel"
          aria-labelledby={`help-tab-${topic.key}`}
          tabIndex={0}
          className="max-h-[60vh] animate-rise overflow-y-auto pr-2 motion-reduce:animate-none"
        >
          <p className="eyebrow">{topic.eyebrow}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900">{topic.title}</h3>
          <p className="mt-2 text-[15px] leading-6 text-neutral-600">{topic.intro}</p>

          <ol className="mt-6 space-y-4">
            {topic.steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-neutral-900">{s.title}</p>
                  <p className="mt-0.5 text-[15px] leading-6 text-neutral-600">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          {topic.tips && (
            <div className="mt-6 rounded-xl border border-brand/15 bg-brand-50/60 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-700">À savoir</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-6 text-neutral-700">
                {topic.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={onClose} autoFocus>Compris</Button>
      </div>
    </Modal>
  );
}