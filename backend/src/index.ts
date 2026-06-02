import type { Core } from '@strapi/strapi';
import { seedTaxonomies } from './bootstrap/seed-taxonomies';

/**
 * Accès lecture publique (sans compte) pour le site Next.js.
 * Évite de dépendre uniquement de l’écran Roles → Public (souvent difficile à repérer en v5).
 */
const PUBLIC_READ_ACTIONS = [
  'api::recipe.recipe.find',
  'api::recipe.recipe.findOne',
  'api::book.book.find',
  'api::book.book.findOne',
  'api::product.product.find',
  'api::product.product.findOne',
  'api::video.video.find',
  'api::video.video.findOne',
  'api::post.post.find',
  'api::post.post.findOne',
  'api::event.event.find',
  'api::event.event.findOne',
  'api::page.page.find',
  'api::page.page.findOne',
  'api::home.home.find',
  'api::category.category.find',
  'api::category.category.findOne',
  'api::tag.tag.find',
  'api::tag.tag.findOne',
  'api::collection.collection.find',
  'api::collection.collection.findOne',
];

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const publicRole = await strapi.db
      .query('plugin::users-permissions.role')
      .findOne({ where: { type: 'public' } });

    if (!publicRole) {
      strapi.log.warn('bootstrap: rôle Public introuvable.');
      return;
    }

    const existing = await strapi.db
      .query('plugin::users-permissions.permission')
      .findMany({ where: { role: publicRole.id } });

    const existingSet = new Set(
      existing.map((p: { action: string }) => p.action)
    );

    for (const action of PUBLIC_READ_ACTIONS) {
      if (existingSet.has(action)) continue;
      try {
        await strapi.db.query('plugin::users-permissions.permission').create({
          data: { action, role: publicRole.id },
        });
        strapi.log.info(`Permission publique ajoutée : ${action}`);
      } catch (e) {
        strapi.log.warn(`Permission ignorée (${action}) : ${e}`);
      }
    }

    try {
      await seedTaxonomies(strapi);
    } catch (e) {
      strapi.log.warn(`Seed des taxonomies ignoré : ${e}`);
    }
  },
};
