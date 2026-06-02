import crypto from 'node:crypto';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

type RateRow = {
  ip_hash: string;
  count: number;
  window_start: Date;
};

type SendPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
  sourceUrl: string | null;
};

function now() {
  return new Date();
}

export default ({ strapi }: { strapi: any }) => ({
  async ensureRateLimitTable() {
    const knex = strapi.db.connection;
    const exists = await knex.schema.hasTable('contact_rate_limits');
    if (exists) return;

    await knex.schema.createTable('contact_rate_limits', (table: any) => {
      table.string('ip_hash', 64).primary();
      table.integer('count').notNullable();
      table.timestamp('window_start').notNullable();
      table.timestamp('updated_at').notNullable();
    });
  },

  async isRateLimited(ipHash: string): Promise<boolean> {
    await this.ensureRateLimitTable();
    const knex = strapi.db.connection;
    const row: RateRow | undefined = await knex('contact_rate_limits').where({ ip_hash: ipHash }).first();
    if (!row) return false;

    const elapsed = now().getTime() - new Date(row.window_start).getTime();
    if (elapsed > WINDOW_MS) return false;
    return row.count >= MAX_PER_WINDOW;
  },

  async recordAttempt(ipHash: string): Promise<void> {
    await this.ensureRateLimitTable();
    const knex = strapi.db.connection;
    const row: RateRow | undefined = await knex('contact_rate_limits').where({ ip_hash: ipHash }).first();
    const t = now();

    if (!row) {
      await knex('contact_rate_limits').insert({
        ip_hash: ipHash,
        count: 1,
        window_start: t,
        updated_at: t,
      });
      return;
    }

    const elapsed = t.getTime() - new Date(row.window_start).getTime();
    if (elapsed > WINDOW_MS) {
      await knex('contact_rate_limits')
        .where({ ip_hash: ipHash })
        .update({ count: 1, window_start: t, updated_at: t });
      return;
    }

    await knex('contact_rate_limits')
      .where({ ip_hash: ipHash })
      .update({ count: row.count + 1, updated_at: t });
  },

  async sendNotificationEmail(payload: SendPayload) {
    const to = process.env.CONTACT_TO_EMAIL;
    const from = process.env.CONTACT_FROM_EMAIL ?? to;
    if (!to || !from) return;

    // Email plugin is optional in Strapi projects; fail silently if missing.
    const plugin = strapi.plugin?.('email');
    const svc = plugin?.service?.('email');
    if (!svc?.send) return;

    const safe = {
      ...payload,
      message: payload.message.trim(),
    };

    await svc.send({
      to,
      from,
      subject: `[Contact] ${safe.subject}`,
      text: [
        `Nom: ${safe.name}`,
        `Email: ${safe.email}`,
        safe.sourceUrl ? `Page: ${safe.sourceUrl}` : null,
        '',
        safe.message,
      ]
        .filter(Boolean)
        .join('\n'),
    });
  },

  async purgeRateLimits(olderThanMs: number) {
    await this.ensureRateLimitTable();
    const knex = strapi.db.connection;
    const threshold = new Date(now().getTime() - olderThanMs);
    await knex('contact_rate_limits').where('updated_at', '<', threshold).del();
  },

  hash(value: string) {
    return crypto.createHash('sha256').update(value).digest('hex');
  },
});

