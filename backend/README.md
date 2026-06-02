# Backend — Strapi

CMS et API REST du site **Saveurs d'Afrique**. Expose les recettes et taxonomies consommées par le frontend Next.js (`web/`).

**Stack :** Strapi 5, TypeScript, PostgreSQL (recommandé) / SQLite (secours sans Docker)

## Prérequis

- Node.js 20+
- PostgreSQL via `infra/`, ou SQLite pour un démarrage sans Docker

## Installation

```bash
cp .env.example .env
npm install
```

Configurer `.env` :

- **Secrets Strapi** : générer des valeurs uniques pour toutes les clés indiquées dans `.env.example`.
- **Base de données** : aligner les variables `DATABASE_*` sur la configuration PostgreSQL définie dans `infra/`.

> Ne commitez jamais le fichier `.env`. Les exemples du dépôt servent de modèle, pas de configuration de production.

## Commandes

| Commande | Description |
|----------|-------------|
| `npm run develop` | Développement avec rechargement |
| `npm run start` | Production |
| `npm run build` | Build admin |

Panneau d'administration : port **1337** en local.

## Périmètre MVP 

Types utilisés au quotidien :

- **`recipe`** — cœur du site
- **`category`** — pays / régions (seed au bootstrap)
- **`tag`** — niveau, facilité (seed au bootstrap)
- **`home`** — page d'accueil
- **`page`** — ex. slug `about`
- **`contact-message`** — formulaire contact

Autres types (`book`, `product`, `video`, `post`, `event`, `collection`) : conservés dans le code, hors navigation publique.

## Bootstrap

Au démarrage, le script de seed des taxonomies ajoute les catégories pays et tags « facile à apprendre » (idempotent).

## Ressources

- [Documentation Strapi](https://docs.strapi.io)
