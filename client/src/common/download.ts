import { ApiError, AUTH_EXPIRED } from "./api";

export async function downloadFile(path: string, fallbackName: string) {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, { credentials: "include" });
  } catch {
    throw new ApiError(0, "NETWORK", "Serveur injoignable. Vérifiez votre connexion.");
  }
  if (!res.ok) {
    const e = (await res.json().catch(() => null))?.error;
    if (e?.code === "UNAUTHENTICATED") window.dispatchEvent(new Event(AUTH_EXPIRED));
    throw new ApiError(res.status, e?.code ?? "ERROR", e?.message ?? "Une erreur est survenue", e?.fields);
  }
  const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? fallbackName;
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}