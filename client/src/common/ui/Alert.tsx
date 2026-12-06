import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export function Alert({ kind, large = false, children }: { kind: "error" | "success"; large?: boolean; children: ReactNode }) {
  const err = kind === "error";
  const Icon = err ? AlertCircle : CheckCircle2;
  return (
    <div
      role={err ? "alert" : "status"}
      className={`flex items-start rounded-xl border ${large ? "gap-3 px-4 py-3.5 text-base" : "gap-2.5 px-3.5 py-3 text-sm"} ${
        err ? "border-red-200 bg-red-50 text-red-800" : "border-brand/20 bg-brand-50 text-brand-900"
      }`}
    >
      <Icon aria-hidden className={`shrink-0 ${large ? "mt-1 size-5" : "mt-0.5 size-4"}`} />
      <span>{children}</span>
    </div>
  );
}
