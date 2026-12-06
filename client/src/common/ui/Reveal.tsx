import type { ReactNode } from "react";

export function Reveal({ delay = 0, className = "", children }: { delay?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`animate-rise motion-reduce:animate-none ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}