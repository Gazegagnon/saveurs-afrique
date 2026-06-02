import type { Core } from '@strapi/strapi';

/**
 * Préremplissage idempotent (MVP recettes Afrique Ouest / Centre) :
 * - categories : pays / cuisines ciblées
 * - tags       : niveau et facilité d'apprentissage
 *
 * Les collections ne sont plus seedées (hors périmètre niveau 1).
 */

type CategorySeed = { name: string; slug: string; description?: string };
type TagSeed = { name: string; slug: string };

const CATEGORIES: CategorySeed[] = [
  {
    name: "Côte d'Ivoire",
    slug: 'cote-divoire',
    description: 'Attiéké, kedjenou, sauce graine, alloco et autres classiques ivoiriens.',
  },
  {
    name: 'Burkina Faso',
    slug: 'burkina-faso',
    description: 'Plats burkinabè : tô, riz sauce, brochettes et sauces locales.',
  },
  {
    name: 'Sénégal',
    slug: 'senegal',
    description: 'Thiéboudienne, yassa, mafé et autres incontournables sénégalais.',
  },
  {
    name: 'Bénin',
    slug: 'benin',
    description: 'Cuisine béninoise : sauces, féculents et plats de rue.',
  },
  {
    name: 'Togo',
    slug: 'togo',
    description: 'Recettes togolaises accessibles pour le quotidien.',
  },
  {
    name: 'Mali',
    slug: 'mali',
    description: 'Couscous, riz au gras, plats mijotés et sauces maliennes.',
  },
  {
    name: 'Cameroun',
    slug: 'cameroun',
    description: 'Ndolé, eru, koki et spécialités camerounaises.',
  },
  {
    name: 'Gabon',
    slug: 'gabon',
    description: 'Cuisine gabonaise : poissons, sauces et accompagnements.',
  },
  {
    name: 'Congo',
    slug: 'congo',
    description: 'Plats congolais (RDC / Congo-Brazzaville) à découvrir pas à pas.',
  },
];

const TAGS: TagSeed[] = [
  { name: 'Débutant', slug: 'debutant' },
  { name: 'Facile', slug: 'facile' },
  { name: 'Rapide', slug: 'rapide' },
  { name: 'Peu d’ingrédients', slug: 'peu-ingredients' },
  { name: 'Économique', slug: 'economique' },
  { name: 'Famille', slug: 'famille' },
  { name: 'Un seul plat', slug: 'un-seul-plat' },
  { name: 'Peu d’épices', slug: 'peu-epices' },
  { name: 'Épicé', slug: 'epice' },
];

async function ensureDocument(
  strapi: Core.Strapi,
  uid: 'api::category.category' | 'api::tag.tag',
  data: Record<string, unknown>,
  label: string
) {
  const existing = await strapi.db.query(uid).findOne({
    where: { slug: data.slug as string },
  });
  if (existing) return;

  const created = await strapi.documents(uid).create({ data: data as any });
  await strapi.documents(uid).publish({ documentId: created.documentId });
  strapi.log.info(`Taxonomie ajoutée : ${label} "${data.slug}"`);
}

export async function seedTaxonomies(strapi: Core.Strapi): Promise<void> {
  for (const cat of CATEGORIES) {
    await ensureDocument(strapi, 'api::category.category', cat, 'category');
  }
  for (const tag of TAGS) {
    await ensureDocument(strapi, 'api::tag.tag', tag, 'tag');
  }
}
