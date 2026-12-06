import { useCallback, useEffect, useRef, useState } from "react";
import { Download, FileText, Loader2, Printer } from "lucide-react";
import { AlertDialog } from "../../common/ui/AlertDialog";
import { Button } from "../../common/ui/Button";
import { ConfirmDialog } from "../../common/ui/ConfirmDialog";
import { Enter } from "../../common/ui/Enter";
import type { EtablissementDetail } from "../etablissements/etablissements.api";
import { consulter, listArchives, pdfUrl, type Archive, type CaView } from "./ca.api";
import { EtatSynthese } from "./EtatSynthese";
import { errMsg, fmtDate } from "./utils";

type Dialog = { kind: "print" | "pdf"; id: string; titre: string } | null;
type AlertState = { message: string; retry?: boolean } | null;

export default function Archives({ etab }: { etab: EtablissementDetail }) {
  const [rows, setRows] = useState<Archive[] | null>(null);
  const [sel, setSel] = useState<CaView | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [alert, setAlert] = useState<AlertState>(null);
  const preview = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    listArchives(etab.id)
      .then(setRows)
      .catch((e) => {
        setRows([]);
        setAlert({ message: errMsg(e), retry: true });
      });
  }, [etab.id]);
  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (sel) preview.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [sel]);

  function consult(id: string) {
    setBusyId(id);
    consulter(id)
      .then(setSel)
      .catch((e) => setAlert({ message: errMsg(e) }))
      .finally(() => setBusyId(null));
  }

  function onConfirm() {
    if (!dialog) return;
    if (dialog.kind === "print") window.open(pdfUrl(dialog.id, "impression"), "_blank", "noopener");
    else window.location.assign(pdfUrl(dialog.id, "pdf")); // Content-Disposition: attachment
    setDialog(null);
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow text-[13px]!">Archives · Compte administratif · {etab.nom}</p>
          <h2 className="mt-3 text-4xl font-medium leading-tight tracking-tight">États de synthèse précédents</h2>
        </div>
        <p className="max-w-md text-[21px] leading-9 text-neutral-700">Retrouvez les documents budgétaires générés lors des exercices antérieurs.</p>
      </div>

      {!rows && (
        <div className="grid place-items-center py-16" role="status" aria-label="Chargement">
          <Loader2 className="size-8 animate-spin text-brand" />
        </div>
      )}
      {rows?.length === 0 && !alert && <p className="py-10 text-center text-xl text-neutral-500">Aucun état de synthèse enregistré pour cet établissement.</p>}

      <ul className="space-y-4">
        {rows?.map((a, i) => (
          <li
            key={a.id}
            style={{ animationDelay: `${i * 80}ms` }}
            className={`bulge animate-rise flex flex-wrap items-center gap-5 rounded-2xl border bg-brand-50/50 px-6 py-5 motion-reduce:animate-none ${sel?.document.id === a.id ? "border-brand" : "border-brand/10"}`}
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
              <FileText aria-hidden className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-2xl font-semibold text-neutral-900">{a.titre}</p>
              <p className="mt-1 text-lg text-neutral-500">{etab.nom} · Enregistré le {fmtDate(a.archivedAt)}</p>
            </div>
            <span className="rounded-full bg-brand-100 px-4 py-2 text-base font-semibold text-brand-700">
              {a.statut === "VALIDE" ? "Validé" : "Archivé"}
            </span>
            <Button variant="outline" className="h-14 px-6 text-lg"loading={busyId === a.id} onClick={() => consult(a.id)}>
              Consulter
            </Button>
            <Button variant="outline" className="h-14 px-6 text-lg" onClick={() => setDialog({ kind: "pdf", id: a.id, titre: a.titre })}>
              <Download aria-hidden className="size-5" /> Générer PDF
            </Button>
          </li>
        ))}
      </ul>

      {sel && (
        <Enter from="up">
          <section ref={preview} className="scroll-mt-6 space-y-6 pt-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-[13px]!">Document archivé</p>
                <h3 className="mt-2 text-4xl font-medium tracking-tight">Compte administratif {sel.document.exercice} · {sel.etablissement.nom}</h3>
              </div>
              <Button variant="outline" className="h-14 px-6 text-lg" onClick={() => setDialog({ kind: "print", id: sel.document.id, titre: sel.document.titre })}>
                <Printer aria-hidden className="size-5" /> Imprimer cet état
              </Button>
            </div>
            <EtatSynthese
              etablissement={sel.etablissement.nom}
              exercice={sel.document.exercice}
              section={sel.document.section}
              etat={sel.etat}
              footer={`Archive de l'exercice ${sel.document.exercice}`}
            />
          </section>
        </Enter>
      )}

      {dialog && (
        <ConfirmDialog
          title={dialog.kind === "print" ? "Imprimer cet état ?" : "Générer le PDF ?"}
          icon={dialog.kind === "print" ? Printer : Download}
          confirmLabel={dialog.kind === "print" ? "Imprimer" : "Télécharger"}
          cancelLabel="Annuler"
          onConfirm={onConfirm}
          onClose={() => setDialog(null)}
        >
          {dialog.titre}
        </ConfirmDialog>
      )}
      {alert && (
        <AlertDialog onClose={() => setAlert(null)} onRetry={alert.retry ? () => { setAlert(null); setRows(null); load(); } : undefined}>
          {alert.message}
        </AlertDialog>
      )}
    </div>
  );
}