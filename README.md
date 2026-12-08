# Tutelle EPN

Application web de bureau pour la digitalisation du budget programme au sein d'un bureau de tutelle des Établissements Publics Nationaux (EPN) de la région Haute Matsiatra, Ministère de l'Économie et des Finances (Madagascar).

Projet réalisé dans le cadre d'un stage.

## Établissements pris en charge

| Établissement | Plan comptable |
|---|---|
| CHU Tambohobe | PCOP |
| CHU Andrainjato | PCOP |
| Universités de Fianarantsoa | PCOP |
| Chambre de Commerce et de l'Industrialisation | PCG |
| EFTA Iboaka | PCOP |
| CAFPA Iboaka | PCOP |

Seuls les comptes numérotés de 1 à 999 sont enregistrés.

## Fonctionnalités

### Chargé de tutelle

- **Compte administratif** : saisie des dépenses et recettes par section (fonctionnement, investissement), calcul automatique de l'état de synthèse, archivage définitif, impression et export PDF.
- **Budget additionnel** : saisie par rubrique (recettes et dépenses, fonctionnement et investissement), contrôle `budget additionnel = budget primitif + excédent`, archivage en PDF, réouverture et modification.
- **Tableau d'équilibre** : comparaison des recettes et des dépenses d'un exercice.
- **Tableau de bord** : avancement des documents de l'année en cours pour chaque EPN.

### Administrateur

- Création, activation, désactivation des comptes et réinitialisation des mots de passe.
- Journal des connexions du jour.

> La saisie du budget primitif en tant que module est hors périmètre.

## Stack

| Couche | Technologies |
|---|---|
| Client | React, Vite, TypeScript, Tailwind CSS, React Router |
| Serveur | Node.js, Express 5, TypeScript, Zod, PDFKit |
| Données | PostgreSQL, Prisma |
| Sécurité | Argon2id, JWT, AES-256-GCM, Helmet, rate limiting |

## Architecture

Monolithe modulaire client-serveur, découpé par fonctionnalité.

```
Page React → Route Express → Service → Prisma → PostgreSQL
```

```
.
├── client/
│   └── src/
│       ├── app/           # routage
│       ├── common/        # client HTTP, composants UI
│       ├── features/      # auth, users, audit, ca, ba, dashboard…
│       └── pages/
└── server/
    ├── prisma/            # schéma, migrations, seed (PCOP, PCG)
    └── src/
        ├── common/        # auth, crypto, middlewares, PDF, stockage
        ├── config/
        └── modules/       # auth, users, audit, ca, ba, dashboard…
```

## Installation

### Prérequis

- Node.js 22
- PostgreSQL

### 1. Dépendances

```bash
git clone <url-du-depot>
cd <dossier>
npm install
```

### 2. Base de données

```sql
CREATE ROLE tutelle WITH LOGIN CREATEDB PASSWORD 'votre_mot_de_passe';
CREATE DATABASE tutelle_epn OWNER tutelle;
```

`CREATEDB` est requis par `prisma migrate dev` (base temporaire).

### 3. Variables d'environnement

Créer `server/.env` :

```env
NODE_ENV=development
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://tutelle:votre_mot_de_passe@localhost:5432/tutelle_epn
JWT_SECRET=          # 32 caractères minimum
ENC_KEY=             # 64 caractères hexadécimaux
IDX_KEY=             # 64 caractères hexadécimaux, différente de ENC_KEY
SEED_ADMIN_PASSWORD= # mot de passe initial de l'administrateur
ARCHIVE_DIR=./storage/archives
```

Générer chaque secret :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> `ENC_KEY` et `IDX_KEY` doivent être conservées : les perdre ou les changer rend les données chiffrées et la connexion par e-mail inexploitables.

### 4. Initialisation

```bash
cd server
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

### 5. Lancement

```bash
# terminal 1
cd server && npx tsx watch src/server.ts

# terminal 2
cd client && npx vite
```

Application : <http://localhost:5173> (les appels `/api` sont relayés vers le port 4000).

## Première connexion

- Identifiant : `admin`
- Mot de passe : valeur de `SEED_ADMIN_PASSWORD`, à changer à la première connexion.

L'administrateur crée ensuite les comptes des chargés de tutelle (adresse Gmail requise).

## Sécurité

- Nom, prénoms et e-mail chiffrés (AES-256-GCM), recherche par index HMAC.
- Mots de passe hachés avec Argon2id.
- Session en cookie `httpOnly`, `SameSite=Strict`.
- Compte verrouillé 15 minutes après 5 échecs.
- Intégrité des PDF de budget additionnel vérifiée par SHA-256.
- Journalisation des connexions et des opérations sur les documents.

## Sauvegarde

Sauvegarder ensemble la base PostgreSQL, le dossier `ARCHIVE_DIR` et les clés `ENC_KEY` / `IDX_KEY`.

## Ergonomie

Interface conçue selon les heuristiques de Jakob Nielsen et les critères de Bastien et Scapin.
