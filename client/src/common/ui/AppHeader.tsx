import logo from "../../assets/logo.png";
import { LogoutButton } from "./LogoutButton";

export function AppHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="flex items-center gap-6 rounded-4xl border border-brand/10 bg-white/90 p-4 shadow-sm backdrop-blur">
      <div className="grid h-30 w-46.5 shrink-0 place-items-center rounded-2xl border border-brand/10 bg-white p-3">
        <img src={logo} alt="Ministère de l'Économie et des Finances — République de Madagascar" className="max-h-full object-contain" />
      </div>
      <div className="flex-1">
        <p className="eyebrow text-[13px]!">{eyebrow}</p>
        <h1 className="mt-1.5 text-2xl font-semibold">{title}</h1>
      </div>
      <LogoutButton className="mr-2" />
    </header>
  );
}