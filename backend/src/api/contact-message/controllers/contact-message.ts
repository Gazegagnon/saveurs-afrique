import crypto from 'node:crypto';

type ContactBody = {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  consent?: unknown;
  website?: unknown; // honeypot
  sourceUrl?: unknown;
};

function asString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function assertMaxLen(value: string, max: number, field: string) {
  if (value.length > max) {
    const err: any = new Error(`Field ${field} is too long`);
    err.status = 400;
    throw err;
  }
}

export default {
  /**
   * GET /api/contact — évite le 405 si l’URL est ouverte dans le navigateur (qui envoie un GET).
   * L’envoi du formulaire doit se faire en POST.
   */
  async contactInfo(ctx: any) {
    ctx.status = 200;
    ctx.body = {
      ok: true,
      message:
        'Endpoint contact : utilisez une requête HTTP POST avec JSON (name, email, subject, message, consent, website optionnel honeypot, sourceUrl).',
      allowedMethods: ['GET', 'POST'],
    };
  },

  async contact(ctx: any) {
    const body = (ctx.request?.body ?? {}) as ContactBody;

    const name = asString(body.name);
    const email = asString(body.email);
    const subject = asString(body.subject);
    const message = asString(body.message);
    const sourceUrl = asString(body.sourceUrl);
    const website = asString(body.website); // honeypot
    const consent = body.consent === true;

    if (!name || !email || !subject || !message) {
      ctx.status = 400;
      ctx.body = { ok: false, error: 'missing_fields' };
      return;
    }

    assertMaxLen(name, 120, 'name');
    assertMaxLen(email, 254, 'email');
    assertMaxLen(subject, 120, 'subject');
    assertMaxLen(message, 5000, 'message');
    if (sourceUrl) assertMaxLen(sourceUrl, 500, 'sourceUrl');

    if (!consent) {
      ctx.status = 400;
      ctx.body = { ok: false, error: 'consent_required' };
      return;
    }

    const ip =
      ctx.request?.ip ??
      (Array.isArray(ctx.request?.ips) ? ctx.request.ips[0] : undefined) ??
      '';

    const userAgent = typeof ctx.request?.header?.['user-agent'] === 'string' ? ctx.request.header['user-agent'] : null;

    const salt = process.env.CONTACT_HASH_SALT;
    if (!salt) {
      ctx.status = 500;
      ctx.body = { ok: false, error: 'server_misconfigured' };
      return;
    }

    const ipHash = crypto.createHash('sha256').update(`${ip}:${salt}`).digest('hex');
    const service = strapi.service('api::contact-message.contact-message');

    const limited = await service.isRateLimited(ipHash);
    if (limited) {
      ctx.status = 429;
      ctx.body = { ok: false, error: 'rate_limited' };
      return;
    }
    await service.recordAttempt(ipHash);

    const isSpam = Boolean(website);

    await strapi.entityService.create('api::contact-message.contact-message', {
      data: {
        name,
        email,
        subject,
        message,
        consent,
        sourceUrl: sourceUrl ?? undefined,
        status: isSpam ? 'spam' : 'new',
        ipHash,
        userAgent: userAgent ?? undefined,
        submittedAt: new Date().toISOString(),
      },
    });

    if (!isSpam) {
      await service.sendNotificationEmail({
        name,
        email,
        subject,
        message,
        sourceUrl,
      });
    }

    ctx.status = 201;
    ctx.body = { ok: true };
  },
};

