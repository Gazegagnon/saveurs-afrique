export default {
  /**
   * Tous les jours à 03:15.
   * - purge des messages de contact trop anciens
   * - purge du rate-limit table
   */
  '15 3 * * *': async ({ strapi }: { strapi: any }) => {
    const retentionDays = Number(process.env.CONTACT_RETENTION_DAYS ?? 180);
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000).toISOString();

    await strapi.db.query('api::contact-message.contact-message').deleteMany({
      where: {
        submittedAt: { $lt: cutoff },
      },
    });

    const contactService = strapi.service('api::contact-message.contact-message');
    await contactService.purgeRateLimits(2 * 24 * 60 * 60 * 1000);
  },
};

