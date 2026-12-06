export type TopicKey = "start" | "ba" | "equilibre" | "ca" | "dashboard" | "tips";
export type Step = { title: string; text: string };
export type Topic = {
  key: TopicKey;
  label: string;
  eyebrow: string;
  title: string;
  intro: string;
  steps: Step[];
  tips?: string[];
};

export const TOPICS: Topic[] = [
  {
    key: "start",
    label: "Prise en main",
    eyebrow: "Démarrer",
    title: "Prendre en main l'application",
    intro: "L'application digitalise le budget programme des établissements publics nationaux suivis par le bureau de tutelle.",
    steps: [
      { title: "Choisir un établissement", text: "Dans le menu supérieur, ouvrez la liste « Établissements » et sélectionnez-en un : ses documents s'affichent." },
      { title: "Choisir le type de document", text: "Deux onglets : « Budget additionnel » (BA) et « Compte administratif » (CA). Chacun possède ses propres sous-onglets." },
      { title: "Suivre l'avancement", text: "Le « Tableau de bord » indique quels établissements ont terminé leurs documents de l'exercice en cours." },
      { title: "Se déconnecter", text: "Le bouton « Déconnexion » (en haut à droite) ferme votre session. Elle expire d'elle-même au bout de 8 heures, ou 7 jours si vous avez coché « Se souvenir de moi »." },
    ],
    tips: [
      "Le plan comptable est choisi automatiquement : PCOP pour cinq établissements, PCG pour la Chambre de Commerce et de l'Industrialisation.",
      "Tous les montants sont des nombres entiers exprimés en Ariary.",
    ],
  },
  {
    key: "ba",
    label: "Budget additionnel",
    eyebrow: "Budget additionnel · Saisie",
    title: "Renseigner un budget additionnel",
    intro: "Onglet « Budget additionnel de l'année ». Chaque section (recette ou dépense, fonctionnement ou investissement) forme un tableau distinct.",
    steps: [
      { title: "Saisir l'année d'exercice", text: "Quatre chiffres, de 2000 à l'année en cours (un exercice futur est refusé)." },
      { title: "Choisir la section", text: "Recette de fonctionnement, recette d'investissement, dépense de fonctionnement ou dépense d'investissement. Si un brouillon existe déjà pour cette section, il est repris." },
      { title: "Renseigner la mission et le programme", text: "Ils apparaissent en en-tête du tableau et du PDF, et restent en place pour les ajouts suivants." },
      { title: "Choisir le compte", text: "Tapez un numéro ou un mot de l'intitulé pour filtrer la liste. Un compte déjà ajouté n'est plus proposé." },
      { title: "Saisir les montants", text: "Renseignez le budget primitif et l'excédent : le budget additionnel est calculé automatiquement (primitif + excédent)." },
      { title: "Ajouter la ligne", text: "Le bouton « Ajouter » devient actif quand tout est rempli. Après confirmation, la ligne rejoint le tableau ; seuls le compte et les montants sont réinitialisés." },
      { title: "Enregistrer le tableau", text: "« Enregistrer » archive la section (confirmation demandée). Elle est ensuite consultable dans l'onglet « Archives »." },
    ],
    tips: [
      "Un tableau contient 100 lignes au maximum.",
      "Avant l'enregistrement, l'icône corbeille à droite d'une ligne permet de la supprimer.",
      "Une section déjà enregistrée pour un exercice ne se saisit plus ici : modifiez-la depuis les archives.",
    ],
  },
  {
    key: "equilibre",
    label: "Équilibre et archives",
    eyebrow: "Budget additionnel · Suivi",
    title: "Tableau d'équilibre et archives",
    intro: "Ces deux onglets exploitent les sections du budget additionnel déjà enregistrées.",
    steps: [
      { title: "Établir le tableau d'équilibre", text: "Indiquez l'année d'exercice. Le tableau n'est disponible que lorsque les 4 sections sont enregistrées ; l'écran indique combien sont déjà archivées." },
      { title: "Lire le résultat", text: "Les totaux de la colonne « Budget additionnel » sont comparés. Sommes égales : équilibre. Recettes supérieures : excédent. Dépenses supérieures : déficit." },
      { title: "Consulter une archive", text: "Dans « Archives », cliquez sur « Consulter » pour afficher le document enregistré." },
      { title: "Modifier une archive", text: "« Modifier » (après confirmation) rend le budget primitif et l'excédent éditables. « Enregistrer les modifications » remplace les montants et régénère le PDF." },
      { title: "Générer le PDF", text: "« Générer PDF » télécharge le document tel qu'il a été enregistré (confirmation demandée)." },
    ],
    tips: [
      "Une modification met à jour la date « Enregistré le » et recalcule automatiquement le tableau d'équilibre.",
      "Les archives sont classées de la plus récente à la plus ancienne.",
    ],
  },
  {
    key: "ca",
    label: "Compte administratif",
    eyebrow: "Compte administratif",
    title: "Constituer l'état de synthèse",
    intro: "Onglet « État de synthèse de l'année » : vous saisissez les dépenses et les recettes, l'état de synthèse se construit au fur et à mesure.",
    steps: [
      { title: "Saisir l'année et la section", text: "Année d'exercice (quatre chiffres), puis section de l'état : fonctionnement ou investissement." },
      { title: "Remplir les deux formulaires", text: "Dépenses et recettes : numéro de compte, crédits ouverts définitifs de l'année N-1, puis réalisation des mandatements (dépenses) ou du recouvrement (recettes)." },
      { title: "Ajouter", text: "« Ajouter » est actif quand les six champs sont remplis. Une dépense et une recette sont ajoutées ensemble après confirmation." },
      { title: "Vérifier l'état de synthèse", text: "Le sous-total, le résultat bénéficiaire ou déficitaire R1 et le total sont calculés automatiquement." },
      { title: "Enregistrer puis imprimer", text: "« Enregistrer » archive l'état : il ne pourra plus être modifié. « Imprimer » devient alors disponible." },
      { title: "Retrouver les états précédents", text: "L'onglet « Liste des états de synthèse précédents » permet de consulter, imprimer ou générer le PDF de chaque état." },
    ],
    tips: [
      "Un compte déjà utilisé pour une dépense (ou une recette) n'est plus proposé dans la liste correspondante.",
      "Pour corriger une ligne avant l'enregistrement, passez la souris dessus et utilisez l'icône corbeille.",
    ],
  },
  {
    key: "dashboard",
    label: "Tableau de bord",
    eyebrow: "Suivi",
    title: "Suivre l'avancement des établissements",
    intro: "Le tableau de bord présente, pour l'exercice en cours, les documents archivés de chaque établissement.",
    steps: [
      { title: "Lire la progression globale", text: "Le pourcentage et la barre en haut de page comptent les documents archivés sur le total attendu (budget additionnel et compte administratif par établissement)." },
      { title: "Repérer les établissements en retard", text: "Chaque ligne indique, avec une case, si le budget additionnel (4 sections archivées) et le compte administratif (2 sections archivées) sont terminés." },
      { title: "Voir la dernière mise à jour", text: "La date indique le dernier enregistrement effectué pour l'établissement." },
    ],
    tips: ["Les cases se cochent automatiquement dès qu'un document est enregistré dans les archives : aucune action n'est nécessaire."],
  },
  {
    key: "tips",
    label: "Astuces et dépannage",
    eyebrow: "Aide",
    title: "Astuces et dépannage",
    intro: "Quelques repères pour aller plus vite et résoudre les situations courantes.",
    steps: [
      { title: "Au clavier", text: "Dans une liste déroulante : flèches haut et bas pour naviguer, Entrée pour choisir, Échap pour fermer. Échap ferme aussi les boîtes de dialogue." },
      { title: "Saisie des montants", text: "Tapez les chiffres sans espace : les séparateurs de milliers sont ajoutés automatiquement." },
      { title: "Session expirée", text: "Si l'application vous renvoie à la connexion, reconnectez-vous : les lignes déjà ajoutées sont conservées." },
      { title: "Compte verrouillé", text: "Après 5 mots de passe incorrects, le compte est verrouillé 15 minutes. En cas d'oubli, demandez une réinitialisation à l'administrateur." },
      { title: "Une action échoue", text: "Lisez le message affiché puis utilisez « Réessayer ». Si le problème persiste, signalez-le à l'administrateur en précisant l'établissement et l'exercice." },
    ],
  },
];

/** Rubrique d'aide la plus pertinente pour la page affichée. */
export const topicFor = (pathname: string, search: string): TopicKey => {
  if (pathname.startsWith("/tableau-de-bord")) return "dashboard";
  if (pathname.startsWith("/etablissements/")) {
    const p = new URLSearchParams(search);
    if (p.get("onglet") === "ca") return "ca";
    return p.get("sub") === "equilibre" || p.get("sub") === "archives" ? "equilibre" : "ba";
  }
  return "start";
};