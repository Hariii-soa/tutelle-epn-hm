import type { ReactNode } from "react";

const FROM = {
  left: "animate-enter-left",
  right: "animate-enter-right",
  up: "animate-enter-up",
} as const;

/** Apparition directionnelle (même principe que Reveal, mais avec une direction). */
export function Enter({
  from,
  delay = 0,
  className = "",
  children,
}: {
  from: keyof typeof FROM;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`${FROM[from]} motion-reduce:animate-none ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
