# Saveurs d'Afrique — recettes faciles

Site de recettes **d'Afrique de l'Ouest et d'Afrique centrale**, pensé comme **portfolio** et support **d'apprentissage** : plats accessibles, pas trop complexes, pour découvrir les cuisines ivoirienne, sénégalaise, burkinabè, béninoise, togolaise, malienne, camerounaise, gabonaise, congolaise, etc.

## Objectif

- **Publier** des recettes claires (ingrédients, étapes, temps, difficulté).
- **Classer** par pays / région et par niveau (facile, rapide…).
- **Apprendre** en cuisinant : contenu pédagogique, pas une plateforme multi-rubriques lourde.
- **Montrer** un travail pro (Next.js + CMS) dans un cadre portfolio.

## Périmètre actuel

| Actif | Détail |
|-------|--------|
| **Recettes** | Cœur du site : liste, recherche, filtres, fiches détaillées |
| **Accueil** | Hero + sélection de recettes (Strapi → Home) |
| **À propos / Contact** | Pages statiques |
| **Taxonomies** | Catégories par pays/région + tags « facile à apprendre » |

Les autres types Strapi (livres, produits, vidéos, news, agenda, collections) restent dans le code pour une évolution future, mais **ne sont plus dans la navigation** du site public.

## Structure du dépôt

| Dossier | Rôle | Stack |
|---------|------|-------|
| `infra/` | PostgreSQL (Docker) | PostgreSQL 16 |
| `backend/` | CMS et API REST | Strapi 5 |
| `web/` | Site public | Next.js 16, React 19 |

## Prérequis

- Node.js 20+
- Docker (PostgreSQL en local)
- npm

## Démarrage rapide (local)

### 1) Base de données

Dans `infra/` :

```bash
docker compose --env-file .env up -d
```


### 2) Backend (Strapi)

Dans `backend/` :

```bash
cp .env.example .env
npm install
npm run develop
```


Panneau d'administration : port **1337** en local (URL affichée au démarrage de Strapi).

### 3) Frontend (Next.js)

Dans `web/` :

```bash
npm install
npm run dev
```


Site : port **3000** en local.

## Documentation par module

- [`backend/README.md`](backend/README.md)
- [`web/README.md`](web/README.md)

