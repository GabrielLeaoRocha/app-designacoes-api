'use strict';
/**
 * Expiration cron job (runs hourly) for PoC
 * - Transitions assignments from 'pendente' to 'expirada' if now() > prazo_ate
 */

function startCronIfEnabled(fastify) {
  const enabled = String(process.env.ENABLE_CRON || 'true').toLowerCase() === 'true';
  if (!enabled) {
    fastify.log.info('Cron disabled by ENABLE_CRON');
    return;
  }

  let cron;
  try {
    cron = require('node-cron');
  } catch (err) {
    fastify.log.warn('node-cron not installed; skipping cron job');
    return;
  }

  cron.schedule('0 * * * *', async () => {
    try {
      const { c } = fastify.mongo;
      const res = await c.atribuicoes.updateMany(
        { status: 'pendente', $expr: { $lt: ['$prazo_ate', '$$NOW'] } },
        [
          { $set: { status: 'expirada', respondido_em: { $ifNull: ['$respondido_em', '$$NOW'] } } },
        ]
      );
      const modified = res.modifiedCount || 0;
      if (modified > 0) {
        fastify.log.info(`Cron: expired ${modified} assignments; notifying admins (in-app placeholder).`);
      } else {
        fastify.log.info('Cron: no pending assignments to expire.');
      }
    } catch (err) {
      fastify.log.error({ err }, 'Cron job error');
    }
  });

  fastify.log.info('Cron job scheduled: hourly at minute 0');
}

module.exports = { startCronIfEnabled };
