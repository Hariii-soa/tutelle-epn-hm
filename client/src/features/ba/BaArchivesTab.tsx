import { useCallback, useEffect, useState } from "react";
import { Download, FileText, Loader2, Pencil, Save } from "lucide-react";
import { Alert } from "../../common/ui/Alert";
import { Button } from "../../common/ui/Button";
import { ConfirmDialog } from "../../common/ui/ConfirmDialog";
import { Enter } from "../../common/ui/Enter";
import { downloadFile } from "../../common/download";
import { fmtDate } from "../../common/format";
import type { EtablissementDetail } from "../etablissements/etablissements.api";
import { archiverBa, consulterBa, listArchivesBa, modifierBa, reouvrirBa, type BaArchive, type BaView } from "./ba.api";
import { RUBRIQUE_META, errMsg } from "./ba.rules";
import { BaDocument, type EditRow } from "./BaDocument";

type Props = { etab: EtablissementDetail; refreshKey: number; onChanged: () => void };

const titre = (a: Pick<BaArchive, "rubrique" | "exercice">) => `${RUBRIQUE_META[a.rubrique].label} ${a.exercice}`;

export default function BaArchivesTab({ etab, refreshKey, onChanged }: Props) {
  const [list, setList] = useState<BaArchive[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<BaView | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [pdfId, setPdfId] = useState<string | null>(null);
  const [pdfAsk, setPdfAsk] = useState<BaArchive | null>(null); // dialogue « Générer PDF »
  const [askEdit, setAskEdit] = useState(false); // dialogue « Modifier »
  const [edit, setEdit] = useState<Record<string, EditRow> | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [confirmSave, setConfirmSave] = useState(false); // dialogue « Enregistrer les modifications »
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // setState uniquement dans les callbacks asynchrones
  const load = useCallback(() => {
    listArchivesBa(etab.id)
      .then((r) => {
        setList(r);
        setError(null);
      })
      .catch((e) => setError(errMsg(e)));
  }, [etab.id]);
  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const dirty = Boolean(
    edit && detail && detail.lignes.some((l) => edit[l.id]?.budgetPrimitif !== String(l.budgetPrimitif) || edit[l.id]?.excedent !== String(l.excedent)),
  );

  async function consult(id: string) {
    setSelected(id);
    setLoadingId(id);
    setBanner(null);
    setNotice(null);
    setEdit(null);
    try {
      setDetail(await consulterBa(id));
    } catch (e) {
      setDetail(null);
      setBanner(errMsg(e));
    } finally {
      setLoadingId(null);
    }
  }
  const request = (id: string) => (dirty ? setPending(id) : void consult(id));

  async function doPdf() {
    if (!pdfAsk) return;
    const a = pdfAsk;
    setPdfId(a.id);
    setBanner(null);
    try {
      await downloadFile(`/ba/${a.id}/pdf`, `budget-additionnel-${etab.code}-${a.exercice}-${a.rubrique.toLowerCase()}.pdf`);
    } catch (e) {
      setBanner(errMsg(e));
    } finally {
      setPdfId(null);
      setPdfAsk(null);
    }
  }

  function startEdit() {
    if (!detail) return;
    setNotice(null);
    setEdit(Object.fromEntries(detail.lignes.map((l) => [l.id, { budgetPrimitif: String(l.budgetPrimitif), excedent: String(l.excedent) }])));
  }

  function askSave() {
    if (!detail || !edit) return;
    if (detail.lignes.some((l) => !edit[l.id]?.budgetPrimitif || !edit[l.id]?.excedent)) {
      setBanner("Renseignez tous les montants (0 si nul) avant d'enregistrer.");
      return;
    }
    setBanner(null);
    setConfirmSave(true);
  }

  async function doSave() {
    if (!detail || !edit) return;
    setSaving(true);
    try {
      const lignes = detail.lignes.map((l) => {
        const p = Number(edit[l.id].budgetPrimitif);
        const e = Number(edit[l.id].excedent);
        return { id: l.id, budgetPrimitif: p, excedent: e, budgetAdditionnel: p + e };
      });
      // Le serveur n'accepte les montants que sur un brouillon : réouverture → modification → ré-archivage (PDF régénéré)
      const id = detail.document.id;
      await reouvrirBa(id);
      try {
        await modifierBa(id, lignes);
      } catch (e) {
        await archiverBa(id).catch(() => {}); // restaure l'état archivé précédent
        throw e;
      }
      setDetail(await archiverBa(id));
      setEdit(null);
      setNotice("Modifications enregistrées.");
      onChanged();
    } catch (e) {
      setBanner(errMsg(e));
    } finally {
      setConfirmSave(false);
      setSaving(false);
    }
  }

  return (
    <div>
      <Enter from="left">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-sm!">Archives · {etab.nom}</p>
            <h2 className="mt-3 text-4xl font-medium tracking-tight">Budgets additionnels enregistrés</h2>
          </div>
          <p className="max-w-sm text-base leading-7 text-neutral-500">
            Sélectionnez une section et un exercice pour consulter ou modifier le document.
          </p>
        </div>
      </Enter>

      {error && (
        <div className="mt-6 space-y-3">
          <Alert kind="error" large>{error}</Alert>
          <Button variant="outline" className="h-12 text-base" onClick={() => { setError(null); load(); }}>Réessayer</Button>
        </div>
      )}
      {!list && !error && (
        <div className="grid place-items-center py-16" role="status" aria-label="Chargement">
          <Loader2 className="size-8 animate-spin text-brand" />
        </div>
      )}
      {list?.length === 0 && <p className="mt-8 text-lg text-neutral-500">Aucun budget additionnel enregistré pour cet établissement.</p>}

      {list && list.length > 0 && (
        <ul className="mt-8 space-y-4">
          {list.map((a, i) => {
            const on = a.id === selected;
            return (
              <li
                key={a.id}
                aria-current={on}
                style={{ animationDelay: `${i * 80}ms` }}
                className={`animate-rise flex flex-wrap items-center gap-5 rounded-2xl border px-6 py-5 transition motion-reduce:animate-none ${on ? "border-brand bg-brand-50/70" : "border-brand/10 bg-brand-50/30"}`}
              >
                <span aria-hidden className="grid size-12 place-items-center rounded-xl bg-brand-100 text-brand-700">
                  <FileText className="size-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xl font-semibold text-neutral-900">{titre(a)}</p>
                  <p className="mt-1 text-base text-neutral-500">{etab.nom} · Enregistré le {fmtDate(a.archivedAt)}</p>
                </div>
                <span className="rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-700">Archivé</span>
                <Button variant="outline" className="h-12 px-5 text-base" loading={loadingId === a.id} onClick={() => request(a.id)} aria-label={`Consulter ${titre(a)}`}>
                  Consulter
                </Button>
                <Button variant="outline" className="h-12 px-5 text-base" onClick={() => setPdfAsk(a)} aria-label={`Générer le PDF de ${titre(a)}`}>
                  <Download className="size-5" /> Générer PDF
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      {banner && <div className="mt-6"><Alert kind="error" large>{banner}</Alert></div>}
      {notice && <div className="mt-6"><Alert kind="success" large>{notice}</Alert></div>}

      {detail && (
        <Enter key={detail.document.id} from="up" className="mt-12">
          <section aria-label="Document sélectionné">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-sm!">{edit ? "Modification en cours" : "Document archivé"}</p>
                <h3 className="mt-2 text-3xl font-medium tracking-tight">{titre(detail.document)} · {etab.nom}</h3>
              </div>
              {edit ? (
                <div className="flex gap-3">
                  <Button variant="outline" className="h-12 px-6 text-base" onClick={() => setEdit(null)} disabled={saving}>Annuler</Button>
                  <Button variant="outline" className="h-12 px-6 text-base" onClick={askSave} disabled={!dirty || saving}>
                    <Save className="size-5" /> Enregistrer les modifications
                  </Button>
                </div>
              ) : (
                <Button variant="outline" className="h-12 px-6 text-base" onClick={() => setAskEdit(true)}>
                  <Pencil className="size-5" /> Modifier
                </Button>
              )}
            </div>
            <div className="mt-5">
              <BaDocument
                etablissement={detail.etablissement.nom}
                exercice={detail.document.exercice}
                rubrique={detail.document.rubrique}
                mission={detail.document.mission}
                programme={detail.document.programme}
                lignes={detail.lignes}
                footerRight={detail.document.archivedAt ? `Enregistré le ${fmtDate(detail.document.archivedAt)}` : ""}
                edit={
                  edit
                    ? { values: edit, onChange: (id, k, v) => setEdit((e) => e && { ...e, [id]: { ...e[id], [k]: v } }) }
                    : undefined
                }
              />
            </div>
          </section>
        </Enter>
      )}

      {pdfAsk && (
        <ConfirmDialog
          icon={Download}
          title="Générer le PDF ?"
          confirmLabel="Télécharger"
          cancelLabel="Annuler"
          loading={pdfId !== null}
          onConfirm={doPdf}
          onClose={() => !pdfId && setPdfAsk(null)}
        >
          <p>Le PDF de « {titre(pdfAsk)} » ({etab.nom}) sera téléchargé.</p>
        </ConfirmDialog>
      )}
      {askEdit && detail && (
        <ConfirmDialog
          tone="warning"
          icon={Pencil}
          title="Modifier ce document ?"
          confirmLabel="Modifier"
          cancelLabel="Annuler"
          onConfirm={() => {
            setAskEdit(false);
            startEdit();
          }}
          onClose={() => setAskEdit(false)}
        >
          <p>
            Les montants de « {titre(detail.document)} » deviendront modifiables. Les changements ne sont appliqués qu'à
            l'enregistrement, qui régénère le PDF.
          </p>
        </ConfirmDialog>
      )}
      {confirmSave && (
        <ConfirmDialog
          icon={Save}
          title="Enregistrer les modifications ?"
          confirmLabel="Enregistrer"
          cancelLabel="Retour"
          loading={saving}
          onConfirm={doSave}
          onClose={() => !saving && setConfirmSave(false)}
        >
          <p>Les montants du document archivé seront remplacés et son PDF régénéré. Le tableau d'équilibre de l'exercice sera recalculé.</p>
        </ConfirmDialog>
      )}
      {pending && (
        <ConfirmDialog
          tone="warning"
          title="Abandonner les modifications ?"
          confirmLabel="Abandonner"
          cancelLabel="Continuer la saisie"
          onConfirm={() => {
            const id = pending;
            setPending(null);
            void consult(id);
          }}
          onClose={() => setPending(null)}
        >
          <p>Les modifications non enregistrées seront perdues.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}