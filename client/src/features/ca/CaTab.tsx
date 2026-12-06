import { useState } from "react";
import { CalendarDays, FileText } from "lucide-react";
import { Enter } from "../../common/ui/Enter";
import { SubTabs } from "../../common/ui/SubTabs";
import { panelId, tabId } from "../../common/ui/subtabs.ids";
import type { EtablissementDetail } from "../etablissements/etablissements.api";
import Archives from "./Archives";
import NouvelEtat from "./NouvelEtat";

const SUBS = [
  { key: "etat", label: "État de synthèse de l'année", icon: FileText },
  { key: "liste", label: "Liste des états de synthèse précédents", icon: CalendarDays },
] as const;
type SubKey = (typeof SUBS)[number]["key"];

export default function CaTab({ etab }: { etab: EtablissementDetail }) {
  const [sub, setSub] = useState<SubKey>("etat");
  return (
    <div>
      <SubTabs label="Compte administratif" id="ca" items={SUBS} value={sub} onChange={setSub} />

      <div role="tabpanel" id={panelId("ca", "etat")} aria-labelledby={tabId("ca", "etat")} hidden={sub !== "etat"} className="p-10">
        <NouvelEtat etab={etab} />
      </div>
      {sub === "liste" && (
        <div role="tabpanel" id={panelId("ca", "liste")} aria-labelledby={tabId("ca", "liste")} className="p-10">
          <Enter from="up" delay={100}>
            <Archives etab={etab} />
          </Enter>
        </div>
      )}
    </div>
  );
}