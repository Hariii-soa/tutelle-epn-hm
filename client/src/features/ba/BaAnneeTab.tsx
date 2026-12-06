import { useEffect, useMemo, useState } from "react";
import { Info, Plus, Save } from "lucide-react";
import { ApiError } from "../../common/api";
import { fmtAr } from "../../common/format";
import { Alert } from "../../common/ui/Alert";
import { AmountField } from "../../common/ui/AmountField";
import { Button } from "../../common/ui/Button";
import { ConfirmDialog } from "../../common/ui/ConfirmDialog";
import { Enter } from "../../common/ui/Enter";
import { Field } from "../../common/ui/Field";
import { Select } from "../../common/ui/Select";
import { getComptes, type Compte, type EtablissementDetail } from "../etablissements/etablissements.api";
import { addLigneBa, archiverBa, ouvrirBa, removeLigneBa, updateEntete, type BaLigne, type BaView } from "./ba.api";
import { RUBRIQUE_META, RUBRIQUE_OPTIONS, errMsg, parseExercice, type BaRubrique } from "./ba.rules";
import { BaDocument } from "./BaDocument";
import { ExerciceField } from "./ExerciceField";

type Props = { etab: EtablissementDetail; onArchived: () => void; onGoArchives: () => void };

const NO_LIGNES: BaLigne[] = [];
const EMPTY = { budgetPrimitif: "", excedent: "" };

export default function BaAnneeTab({ etab, onArchived, onGoArchives }: Props) {
  const [annee, setAnnee] = useState("");
  const [rubrique, setRubrique] = useState<BaRubrique | "">("");
  const [mission, setMission] = useState("");
  const [programme, setProgramme] = useState("");
  const [compteId, setCompteId] = useState("");
  const [amounts, setAmounts] = useState(EMPTY);
  const [doc, setDoc] = useState<BaView | null>(null);
  const [comptes, setComptes] = useState<Compte[] | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [adding, setAdding] = useState(false); // dialogue « Ajouter »
  const [confirm, setConfirm] = useState(false); // dialogue « Enregistrer »
  const [saving, setSaving] = useState(false);

  const exercice = parseExercice(annee);

  // setState uniquement dans les callbacks asynchrones
  useEffect(() => {
    getComptes(etab.id)
      .then((c) => setComptes(c.filter((x) => x.niveau >= 2)))
      .catch((e) => setBanner(errMsg(e)));
  }, [etab.id]);

  // Ouvre (ou reprend) le brouillon dès que l'exercice et la section sont valides
  useEffect(() => {
    if (!exercice || !rubrique) return;
    let off = false;
    ouvrirBa({ etablissementId: etab.id, exercice, rubrique })
      .then((v) => {
        if (off) return;
        setDoc(v);
        setBanner(null);
        if (v.document.mission) setMission(v.document.mission);
        if (v.document.programme) setProgramme(v.document.programme);
      })
      .catch((e) => !off && setBanner(errMsg(e)));
    return () => {
      off = true;
    };
  }, [etab.id, exercice, rubrique]);

  const current = doc && doc.document.exercice === exercice && doc.document.rubrique === rubrique ? doc : null;
  const locked = current?.document.statut === "ARCHIVE";
  const lignes = current?.lignes ?? NO_LIGNES;
  const max = current?.maxLignes ?? 100;

  const options = useMemo(() => {
    const used = new Set(lignes.map((l) => l.compteId));
    return (comptes ?? []).filter((c) => !used.has(c.id)).map((c) => ({ value: String(c.id), label: `${c.numero} — ${c.intitule}` }));
  }, [comptes, lignes]);

  const complet = amounts.budgetPrimitif !== "" && amounts.excedent !== "";
  const somme = complet ? String(Number(amounts.budgetPrimitif) + Number(amounts.excedent)) : "";
  const incomplet = !exercice || !rubrique || !mission.trim() || !programme.trim() || !compteId || !complet;
  const full = lignes.length >= max;
  const canAdd = !incomplet && Boolean(current) && !locked && !full && !busy;

  const touch = (k: string) =>
    setErrors((e) => {
      if (!e[k]) return e;
      const n = { ...e };
      delete n[k];
      return n;
    });

  async function onAdd() {
    if (!current || !canAdd) return;
    setBusy(true);
    setBanner(null);
    setNotice(null);
    setErrors({});
    try {
      let v = current;
      if (v.document.mission !== mission.trim() || v.document.programme !== programme.trim())
        v = await updateEntete(v.document.id, { mission: mission.trim(), programme: programme.trim() });
      v = await addLigneBa(v.document.id, {
        compteId: Number(compteId),
        budgetPrimitif: Number(amounts.budgetPrimitif),
        excedent: Number(amounts.excedent),
        budgetAdditionnel: Number(somme),
      });
      setDoc(v);
      setCompteId("");
      setAmounts(EMPTY);
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      else setBanner(errMsg(err));
    } finally {
      setBusy(false);
      setAdding(false);
    }
  }

  async function onRemove(l: BaLigne) {
    if (!current) return;
    setRemoving(l.id);
    try {
      setDoc(await removeLigneBa(current.document.id, l.id));
    } catch (e) {
      setBanner(errMsg(e));
    } finally {
      setRemoving(null);
    }
  }

  async function doArchive() {
    if (!current || !rubrique) return;
    setSaving(true);
    try {
      await archiverBa(current.document.id);
      setNotice(`Budget additionnel « ${RUBRIQUE_META[rubrique].label} ${current.document.exercice} » enregistré dans les archives.`);
      setConfirm(false);
      setRubrique("");
      setMission("");
      setProgramme("");
      setCompteId("");
      setAmounts(EMPTY);
      setDoc(null);
      onArchived();
    } catch (e) {
      setConfirm(false);
      setBanner(errMsg(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <Enter from="left">
        <ExerciceField label="Budget additionnel de l'année :" value={annee} onChange={(v) => { setAnnee(v); setNotice(null); }} />
        <h2 className="mt-5 text-4xl font-medium tracking-tight">Renseigner le budget additionnel</h2>
      </Enter>

      {notice && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex-1"><Alert kind="success" large>{notice}</Alert></div>
          <Button variant="outline" className="h-12 text-base" onClick={onGoArchives}>Voir les archives</Button>
        </div>
      )}
      {banner && <div className="mt-6"><Alert kind="error" large>{banner}</Alert></div>}

      {/* relative z-10 : la liste déroulante passe au-dessus du bloc suivant */}
      <Enter from="right" delay={120} className="relative z-10">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (canAdd) setAdding(true);
          }}
          className="mt-7 rounded-3xl border border-brand/10 bg-brand-50/30 p-8 shadow-sm"
        >
          <Select
            scale="lg"
            label="Section du budget additionnel"
            placeholder="Sélectionner une section"
            options={RUBRIQUE_OPTIONS}
            value={rubrique}
            onChange={(v) => {
              setRubrique(v as BaRubrique);
              setNotice(null);
              setErrors({});
            }}
          />

          {locked && (
            <div role="status" className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-brand/20 bg-brand-50 px-4 py-3.5 text-base text-brand-900">
              <Info aria-hidden className="size-5 shrink-0" />
              <span className="flex-1">Cette section est déjà enregistrée pour {exercice}. Consultez-la ou modifiez-la depuis les archives.</span>
              <Button type="button" variant="outline" className="h-10" onClick={onGoArchives}>Ouvrir les archives</Button>
            </div>
          )}

          <fieldset disabled={locked} className="mt-6 min-w-0 space-y-6 border-0 p-0">
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                scale="lg"
                label="Numéro de mission"
                placeholder="Ex. MISSION 120"
                maxLength={100}
                value={mission}
                onChange={(e) => { setMission(e.target.value); touch("mission"); }}
                error={errors.mission}
              />
              <Field
                scale="lg"
                label="Numéro de programme"
                placeholder="Ex. PROGRAMME 003"
                maxLength={100}
                value={programme}
                onChange={(e) => { setProgramme(e.target.value); touch("programme"); }}
                error={errors.programme}
              />
            </div>

            <Select
              scale="lg"
              label="Numéro de compte et intitulé"
              placeholder="Sélectionner un numéro de compte et son intitulé"
              searchable
              options={options}
              value={compteId}
              onChange={(v) => { setCompteId(v); touch("compteId"); }}
              disabled={!comptes}
              error={errors.compteId}
            />

            <div className="grid items-start gap-5 md:grid-cols-3">
              <AmountField
                scale="lg"
                label="Budget primitif de l'année en cours"
                placeholder="Budget primitif"
                value={amounts.budgetPrimitif}
                onChange={(v) => { setAmounts((a) => ({ ...a, budgetPrimitif: v })); touch("budgetPrimitif"); touch("budgetAdditionnel"); }}
                error={errors.budgetPrimitif}
              />
              <AmountField
                scale="lg"
                label="Excédent"
                placeholder="Excédent"
                value={amounts.excedent}
                onChange={(v) => { setAmounts((a) => ({ ...a, excedent: v })); touch("excedent"); touch("budgetAdditionnel"); }}
                error={errors.excedent}
              />
              <AmountField
                scale="lg"
                label="Budget additionnel"
                placeholder="Budget additionnel"
                readOnly
                tabIndex={-1}
                value={somme}
                hint="Budget primitif + excédent"
                error={errors.budgetAdditionnel}
              />
            </div>

            <div>
              <Button type="submit" disabled={!canAdd} loading={busy} className="h-14 w-full text-base" aria-describedby="ba-add-hint">
                {!busy && <Plus className="size-5" />} Ajouter
              </Button>
              <p id="ba-add-hint" className="mt-2.5 text-sm text-neutral-500" aria-live="polite">
                {full
                  ? `Limite de ${max} lignes atteinte : enregistrez ce tableau.`
                  : incomplet
                    ? "Renseignez l'année, la section, la mission, le programme, le compte et les montants pour ajouter la ligne."
                    : ""}
              </p>
            </div>
          </fieldset>
        </form>
      </Enter>

      <Enter from="up" delay={260}>
        <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-sm!" aria-live="polite">{lignes.length} / {max} lignes</p>
            <h3 className="mt-2 text-3xl font-medium tracking-tight">Budget additionnel · {etab.nom}</h3>
          </div>
          <Button variant="outline" className="h-12 px-6 text-base" disabled={!current || locked || !lignes.length} onClick={() => setConfirm(true)}>
            <Save className="size-5" /> Enregistrer
          </Button>
        </div>

        <div className="mt-5">
          <BaDocument
            etablissement={etab.nom}
            exercice={exercice}
            rubrique={rubrique || null}
            mission={mission.trim() || null}
            programme={programme.trim() || null}
            lignes={lignes}
            footerRight={`${lignes.length} / ${max} lignes`}
            onRemove={locked ? undefined : onRemove}
            removingId={removing}
          />
        </div>
      </Enter>

      {adding && rubrique && (
        <ConfirmDialog
          icon={Plus}
          title="Ajouter cette ligne ?"
          confirmLabel="Ajouter"
          cancelLabel="Annuler"
          loading={busy}
          onConfirm={onAdd}
          onClose={() => !busy && setAdding(false)}
        >
          <p>Vérifiez avant validation :</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            <dt className="text-neutral-500">Section</dt>
            <dd className="font-medium text-neutral-900">{RUBRIQUE_META[rubrique].label} {exercice}</dd>
            <dt className="text-neutral-500">Compte</dt>
            <dd className="font-medium text-neutral-900">{options.find((o) => o.value === compteId)?.label}</dd>
            <dt className="text-neutral-500">Primitif</dt>
            <dd className="font-medium tabular-nums text-neutral-900">{fmtAr(Number(amounts.budgetPrimitif))} Ar</dd>
            <dt className="text-neutral-500">Excédent</dt>
            <dd className="font-medium tabular-nums text-neutral-900">{fmtAr(Number(amounts.excedent))} Ar</dd>
            <dt className="text-neutral-500">Additionnel</dt>
            <dd className="font-medium tabular-nums text-neutral-900">{fmtAr(Number(somme))} Ar</dd>
          </dl>
        </ConfirmDialog>
      )}

      {confirm && current && rubrique && (
        <ConfirmDialog
          icon={Save}
          title="Enregistrer ce budget additionnel ?"
          confirmLabel="Enregistrer"
          cancelLabel="Annuler"
          loading={saving}
          onConfirm={doArchive}
          onClose={() => !saving && setConfirm(false)}
        >
          <p>
            « {RUBRIQUE_META[rubrique].label} {current.document.exercice} » sera archivée. Vous pourrez la consulter, la modifier
            ou générer son PDF depuis l'onglet Archives.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}