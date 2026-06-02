# Backend — Strapi

CMS et API REST du site **Saveurs d'Afrique**. Expose les recettes et taxonomies consommées par le frontend Next.js (`web/`).

**Stack :** Strapi 5, TypeScript, PostgreSQL (recommandé) / SQLite (secours sans Docker)

## Prérequis

- Node.js 20+
- PostgreSQL via `infra/` (base **`recettes`**) ou SQLite

## Installation

```bash
cp .env.example .env
npm install
```

Configurer `.env` : secrets Strapi et connexion DB :

```env
DATABASE_CLIENT=postgres
DATABASE_HOST=127.0.0.1
DATABASE_PORT=5432
DATABASE_NAME=recettes
DATABASE_USERNAME=recettes
DATABASE_PASSWORD=recettes
```

## Commandes

| Commande | Description |
|----------|-------------|
| `npm run develop` | Développement avec rechargement |
| `npm run start` | Production |
| `npm run build` | Build admin |

Admin : [http://localhost:1337/admin](http://localhost:1337/admin)

## Périmètre MVP (niveau 1)

Types utilisés au quotidien :

- **`recipe`** — cœur du site
- **`category`** — pays / régions (seed au bootstrap)
- **`tag`** — niveau, facilité (seed au bootstrap)
- **`home`** — page d'accueil
- **`page`** — ex. slug `about`
- **`contact-message`** — formulaire contact

Autres types (`book`, `product`, `video`, `post`, `event`, `collection`) : conservés dans le code, hors navigation publique.

## Bootstrap

Au démarrage, le script `src/bootstrap/seed-taxonomies.ts` ajoute les catégories pays et tags « facile à apprendre » (idempotent).

## Ressources

- [Documentation Strapi](https://docs.strapi.io)
