# Frontend — Next.js

Site public **Saveurs d'Afrique** : recettes d'Afrique de l'Ouest et centrale, faciles à apprendre. Consomme l'API Strapi (`backend/`).

**Stack :** Next.js 16, React 19, TypeScript, Tailwind CSS 4

## Prérequis

- Node.js 20+
- Strapi en cours d'exécution

## Installation

```bash
npm install
```


## Commandes

| Commande | Description |
|----------|-------------|
| `npm run dev` | Développement |
| `npm run build` | Build production |
| `npm run start` | Serveur production |

Site : port **3000** en local.

## Routes actives (MVP)

| Route | Rôle |
|-------|------|
| `/` | Accueil |
| `/recipes` | Liste, recherche, filtres pays/tags |
| `/recipes/[slug]` | Fiche recette |
| `/recipes/category/[slug]` | Recettes par pays |
| `/recipes/tag/[slug]` | Recettes par tag |
| `/about`, `/contact` | Pages statiques |

Routes conservées mais hors menu : livres, produits, TV, news, agenda, collections.

## Ressources

- [Documentation Next.js](https://nextjs.org/docs)
