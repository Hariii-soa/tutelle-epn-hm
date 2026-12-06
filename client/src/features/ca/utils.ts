import { ApiError } from "../../common/api";

export const fmt = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
export const fmtN = (n: number | null) => (n === null ? "—" : fmt(String(n)));
export const errMsg = (e: unknown) => (e instanceof ApiError ? e.message : "Une erreur est survenue");

const jour = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeZone: "Indian/Antananarivo" });
export const fmtDate = (d: string | Date | null) => (d ? jour.format(new Date(d)) : "—");