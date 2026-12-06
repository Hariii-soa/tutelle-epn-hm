const TZ = "Indian/Antananarivo";
const MAX_DIGITS = 13; // MAX_MONTANT côté serveur : 9 999 999 999 999 Ar

const nf = new Intl.NumberFormat("fr-FR");
const df = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeZone: TZ });
const yf = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: TZ });

export const fmtAr = (n: number) => nf.format(n);
export const fmtDate = (iso: string) => df.format(new Date(iso));
export const currentYearMg = () => Number(yf.format(new Date()));

/** Saisie de montants : chiffres seuls, sans zéros de tête. */
export const onlyDigits = (s: string) => s.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, MAX_DIGITS);
export const groupDigits = (d: string) => d.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");