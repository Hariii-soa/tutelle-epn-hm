import { useCallback, useEffect, useMemo, useState } from "react";
import { Landmark, Plus, Printer, Receipt, Save, Trash2 } from "lucide-react";
import { Alert } from "../../common/ui/Alert";
import { AlertDialog } from "../../common/ui/AlertDialog";
import { Button } from "../../common/ui/Button";
import { Combobox } from "../../common/ui/Combobox";
import { ConfirmDialog } from "../../common/ui/ConfirmDialog";
import { Enter } from "../../common/ui/Enter";
import { Reveal } from "../../common/ui/Reveal";
import { getComptes, type Compte, type EtablissementDetail } from "../etablissements/etablissements.api";
import { addLignes, archiver, ouvrir, pdfUrl, removeLigne, SECTION_LABEL, type CaView, type Ligne, type Section } from "./ca.api";
import { EtatSynthese } from "./EtatSynthese";
import { MontantField } from "./MontantField";
import { errMsg, fmt, fmtDate } from "./utils";

const EMPTY = { dCompte: "", dCredits: "", dReal: "", rCompte: "", rCredits: "", rReal: "" };
const SECTIONS = (Object.keys(SECTION_LABEL) as Section[]).map((s) => ({ value: s, label: SECTION_LABEL[s] }));

type Dialog = { kind: "save" | "add" | "print" } | { kind: "remove"; ligne: Ligne } | null;
type AlertState = { message: string; retryComptes?: boolean } | null;

export default function NouvelEtat({ etab }: { etab: EtablissementDetail }) {
  const [exercice, setExercice] = useState("");
  const [section, setSection] = useState<"" | Section>("");
  const [comptes, setComptes] = useState<Compte[] | null>(null);
  const [doc, setDoc] = useState<CaView | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState<AlertState>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);

  const loadComptes = useCallback(() => {
    getComptes(etab.id)
      .then(setComptes)
      .catch((e) => setAlert({ message: errMsg(e), retryComptes: true }));
  }, [etab.id]);
  useEffect(() => {
    loadComptes();
  }, [loadComptes]);

  const maxYear = new Date().getFullYear();
  const y = Number(exercice);
  const yearOk = exercice.length === 4 && y >= 2000 && y <= maxYear;
  const yearError = exercice.length === 4 && !yearOk ? (y > maxYear ? "L'exercice ne peut pas être dans le futur" : "Année invalide") : undefined;
  const key = yearOk && section ? `${exercice}:${section}` : null;

  useEffect(() => {
    if (!key) return;
    let off = false;
    const [ex, sec] = key.split(":");
    ouvrir(etab.id, Number(ex), sec as Section)
      .then((v) => {
        if (off) return;
        setDoc(v);
        setDocError(null);
      })
      .catch((e) => {
        if (off) return;
        setDocError(key);
        setAlert({ message: errMsg(e) });
      });
    return () => {
      off = true;
    };
  }, [key, etab.id]);

  const view = key && doc && `${doc.document.exercice}:${doc.document.section}` === key ? doc : null;
  const loading = !!key && !view && docError !== key;
  const locked = !!view && view.document.statut !== "BROUILLON";

  const options = useMemo(
    () => (comptes ?? []).filter((c) => c.niveau >= 2).map((c) => ({ value: String(c.id), label: `${c.numero} — ${c.intitule}` })),
    [comptes],
  );
  const free = useCallback(
    (ls: Ligne[] | undefined) => {
      const used = new Set(ls?.map((l) => String(l.compteId)));
      return options.filter((o) => !used.has(o.value));
    },
    [options],
  );
  const optsD = useMemo(() => free(view?.etat.depenses), [free, view]);
  const optsR = useMemo(() => free(view?.etat.recettes), [free, view]);
  const labelOf = (id: string) => options.find((o) => o.value === id)?.label ?? id;

  const complete = !!view && !locked && Object.values(f).every(Boolean);
  const set = (k: keyof typeof EMPTY) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  async function onConfirm() {
    if (!dialog) return;
    if (dialog.kind === "print") {
      if (view) window.open(pdfUrl(view.document.id, "impression"), "_blank", "noopener");
      setDialog(null);
      return;
    }
    if (!view) return;
    setBusy(true);
    try {
      if (dialog.kind === "add") {
        setDoc(
          await addLignes(view.document.id, [
            { nature: "DEPENSE", compteId: Number(f.dCompte), creditsOuvertsN1: Number(f.dCredits), realisation: Number(f.dReal) },
            { nature: "RECETTE", compteId: Number(f.rCompte), creditsOuvertsN1: Number(f.rCredits), realisation: Number(f.rReal) },
          ]),
        );
        setF(EMPTY); // année et section conservées
        setNotice(null);
      } else if (dialog.kind === "save") {
        setDoc(await archiver(view.document.id));
        setNotice("État de synthèse enregistré. Il figure désormais dans la liste des états précédents.");
      } 
      else if (dialog.kind === "remove") {
        setDoc(await removeLigne(view.document.id, dialog.ligne.id));
      }
      setDialog(null);
    } catch (e) {
      setDialog(null);
      setAlert({ message: errMsg(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-10">
      <Reveal>
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div>
            <div className="flex items-center gap-3">
              <label htmlFor="exercice" className="eyebrow text-[13px]!">Compte administratif de l'année :</label>
              <input
                id="exercice"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                value={exercice}
                placeholder="Ex. 2026"
                aria-invalid={!!yearError}
                aria-describedby={yearError ? "exercice-err" : undefined}
                onChange={(e) => {
                  setExercice(e.target.value.replace(/\D/g, "").slice(0, 4));
                  setNotice(null);
                }}
                className={`h-14 w-36 rounded-xl border bg-white px-3.5 text-lg tabular-nums shadow-xs transition placeholder:text-neutral-400 hover:border-neutral-400 focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none ${
                  yearError ? "border-red-500" : "border-neutral-200"
                }`}
              />
            </div>
            {yearError && <p id="exercice-err" role="alert" className="mt-1.5 text-base font-medium text-red-600">{yearError}</p>}
            <h2 className="mt-5 text-4xl font-medium leading-tight tracking-tight">Renseigner l'exécution budgétaire</h2>
          </div>
          <p className="max-w-md pt-2 text-[21px] leading-9 text-neutral-700">
            Ajoutez les dépenses et recettes pour constituer l'état de synthèse de {etab.nom}.
          </p>
        </div>
      </Reveal>

      {locked && (
        <Alert kind="success" large>
          L'état {SECTION_LABEL[view.document.section].toLowerCase()} {view.document.exercice} est déjà enregistré : il est consultable dans la liste des états précédents.
        </Alert>
      )}

      <Reveal delay={100}>
        <div className="max-w-xl rounded-2xl border border-brand/10 bg-brand-50/60 p-6">
          <Combobox
            scale="lg"
            label="Section de l'état de synthèse"
            placeholder="Sélectionner une section"
            options={SECTIONS}
            value={section}
            onChange={(v) => {
              setSection(v as Section);
              setNotice(null);
            }}
          />
        </div>
      </Reveal>

      <fieldset disabled={locked} className="grid min-w-0 grid-cols-2 gap-6 border-0 p-0">
        {(
          [
            { n: "01", from: "left", titre: "Dépenses", icon: Receipt, tone: "bg-amber-100 text-amber-700", compte: "dCompte", credits: "dCredits", real: "dReal", realLabel: "Réalisation des mandatements", opts: optsD, ex: ["Ex. 15 000 000", "Ex. 12 450 000"] },
            { n: "02", from: "right", titre: "Recettes", icon: Landmark, tone: "bg-brand-100 text-brand-700", compte: "rCompte", credits: "rCredits", real: "rReal", realLabel: "Réalisation du recouvrement", opts: optsR, ex: ["Ex. 18 000 000", "Ex. 16 800 000"] },
          ] as const
        ).map((c) => (
          <Enter key={c.n} from={c.from} delay={250} className="h-full">
            <div className="relative mt-5 h-full space-y-6 rounded-3xl border border-brand/15 bg-brand-50/40 p-8 pt-14">
              <div className="absolute -top-6 left-6 flex items-center gap-3 bg-white pr-4">
                <span className={`grid size-12 place-items-center rounded-xl ${c.tone}`}>
                  <c.icon aria-hidden className="size-6" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-neutral-600">Formulaire {c.n}</p>
                  <h3 className="text-3xl font-semibold leading-tight">{c.titre}</h3>
                </div>
              </div>
              <Combobox scale="lg" label="Numéro de compte et intitulé" placeholder="Sélectionner un compte" searchable options={c.opts} value={f[c.compte]} onChange={set(c.compte)} />
              <MontantField label={`Crédits ouverts définitifs de N-1 (${yearOk ? y - 1 : "N-1"})`} value={f[c.credits]} onChange={set(c.credits)} placeholder={c.ex[0]} />
              <MontantField label={c.realLabel} value={f[c.real]} onChange={set(c.real)} placeholder={c.ex[1]} />
            </div>
          </Enter>
        ))}
      </fieldset>

      <Reveal delay={400}>
        <div className="flex justify-center">
          <Button className="h-16 w-full max-w-sm text-xl" disabled={!complete} onClick={() => setDialog({ kind: "add" })}>
            <Plus aria-hidden className="size-6" /> Ajouter
          </Button>
        </div>
      </Reveal>

      <Enter from="up" delay={500}>
        <section className="space-y-6 pt-2" aria-live="polite">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-[13px]!">{view?.nbLignes ?? 0} / {view?.maxLignes ?? 100} lignes</p>
              <h3 className="mt-2 text-4xl font-medium tracking-tight">État de synthèse · Compte administratif · {etab.nom}</h3>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="h-14 px-6 text-lg" disabled={!view || locked || !view.nbLignes} onClick={() => setDialog({ kind: "save" })}>
                <Save aria-hidden className="size-6" /> Enregistrer
              </Button>
              <Button
                variant="outline"
                className="h-14 px-6 text-lg"
                disabled={!locked}
                title={locked ? undefined : "Enregistrez l'état pour pouvoir l'imprimer"}
                onClick={() => setDialog({ kind: "print" })}
              >
                <Printer aria-hidden className="size-6" /> Imprimer
              </Button>
            </div>
          </div>
          {notice && <Alert kind="success" large>{notice}</Alert>}
          {loading && <p className="text-lg text-neutral-500" role="status">Chargement de l'état…</p>}
          <EtatSynthese
            etablissement={etab.nom}
            exercice={yearOk ? y : null}
            section={section || null}
            etat={view?.etat ?? null}
            footer={locked ? `Enregistré le ${fmtDate(view.document.archivedAt)}` : `En cours de saisie · ${fmtDate(new Date())}`}
            onRemove={view && !locked ? (ligne) => setDialog({ kind: "remove", ligne }) : undefined}
          />
        </section>
      </Enter>

      {dialog?.kind === "add" && (
        <ConfirmDialog title="Ajouter ces lignes ?" icon={Plus} confirmLabel="Ajouter" cancelLabel="Annuler" loading={busy} onConfirm={onConfirm} onClose={() => !busy && setDialog(null)}>
          <p>Vérifiez avant validation :</p>
          <dl className="mt-3 space-y-2">
            {([["Dépense", f.dCompte, f.dReal], ["Recette", f.rCompte, f.rReal]] as const).map(([t, c, r]) => (
              <div key={t}>
                <dt className="text-neutral-500">{t}</dt>
                <dd className="font-medium text-neutral-900">{labelOf(c)} · {fmt(r)} Ar</dd>
              </div>
            ))}
          </dl>
        </ConfirmDialog>
      )}
      {dialog?.kind === "save" && (
        <ConfirmDialog title="Enregistrer cet état ?" icon={Save} confirmLabel="Enregistrer" cancelLabel="Annuler" loading={busy} onConfirm={onConfirm} onClose={() => !busy && setDialog(null)}>
          L'état de synthèse sera archivé et ne pourra plus être modifié.
        </ConfirmDialog>
      )}
      {dialog?.kind === "print" && (
        <ConfirmDialog title="Imprimer cet état ?" icon={Printer} confirmLabel="Imprimer" cancelLabel="Annuler" onConfirm={onConfirm} onClose={() => setDialog(null)}>
          Le document s'ouvrira dans un nouvel onglet pour impression.
        </ConfirmDialog>
      )}
      {dialog?.kind === "remove" && (
        <ConfirmDialog tone="warning" icon={Trash2} title="Supprimer cette ligne ?" confirmLabel="Supprimer" cancelLabel="Annuler" loading={busy} onConfirm={onConfirm} onClose={() => !busy && setDialog(null)}>
          Le compte <strong className="text-neutral-900">{dialog.ligne.numero} — {dialog.ligne.intitule}</strong> sera retiré de l'état.
        </ConfirmDialog>
      )}
      {alert && (
        <AlertDialog
          onClose={() => setAlert(null)}
          onRetry={alert.retryComptes ? () => { setAlert(null); loadComptes(); } : undefined}
        >
          {alert.message}
        </AlertDialog>
      )}
    </div>
  );
}