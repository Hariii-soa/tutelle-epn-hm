import { useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Calendar, FileText, Scale } from "lucide-react";
import { SubTabs } from "../../common/ui/SubTabs";
import { panelId, tabId } from "../../common/ui/subtabs.ids";
import type { EtablissementDetail } from "../etablissements/etablissements.api";
import BaAnneeTab from "./BaAnneeTab";
import BaArchivesTab from "./BaArchivesTab";
import BaEquilibreTab from "./BaEquilibreTab";

const SUBS = [
  { key: "annee", label: "Budget additionnel de l'année", icon: FileText },
  { key: "equilibre", label: "Tableau d'équilibre", icon: Scale },
  { key: "archives", label: "Archives", icon: Calendar },
] as const;
type SubKey = (typeof SUBS)[number]["key"];

/** Panneau monté en permanence : la saisie en cours survit au changement de sous-onglet. */
function Panel({ id, active, children }: { id: SubKey; active: boolean; children: ReactNode }) {
  return (
    <div role="tabpanel" id={panelId("ba", id)} aria-labelledby={tabId("ba", id)} hidden={!active} className="p-10">
      {children}
    </div>
  );
}

export default function BaTab({ etab }: { etab: EtablissementDetail }) {
  const [params, setParams] = useSearchParams();
  const p = params.get("sub");
  const sub: SubKey = SUBS.some((s) => s.key === p) ? (p as SubKey) : "annee";
  const [rev, setRev] = useState(0); // rafraîchit archives + équilibre après enregistrement / modification
  const bump = () => setRev((r) => r + 1);

  const go = (key: SubKey) =>
    setParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        n.set("sub", key);
        return n;
      },
      { replace: true },
    );

  return (
    <div>
      <SubTabs label="Budget additionnel" id="ba" items={SUBS} value={sub} onChange={go} />

      <Panel id="annee" active={sub === "annee"}>
        <BaAnneeTab etab={etab} onArchived={bump} onGoArchives={() => go("archives")} />
      </Panel>
      <Panel id="equilibre" active={sub === "equilibre"}>
        <BaEquilibreTab etab={etab} refreshKey={rev} />
      </Panel>
      <Panel id="archives" active={sub === "archives"}>
        <BaArchivesTab etab={etab} refreshKey={rev} onChanged={bump} />
      </Panel>
    </div>
  );
}