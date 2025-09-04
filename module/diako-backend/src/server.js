'use strict';
/**
 * Diako Backend - Fastify server (PoC)
 * - Exposes minimal APIs per documentacao/apis.md
 * - Uses MongoDB via official driver
 * - Optional cron job for expiration
 */

const fastifyFactory = require('fastify');
const dotenv = require('dotenv');
const cors = require('@fastify/cors');

dotenv.config();

const { registerDb } = require('./plugins/db');
const registerRoutes = require('./routes');
const { startCronIfEnabled } = require('./jobs/cron-expiracao');

const PORT = process.env.PORT ? Number(process.env.PORT) : 3030;

async function buildServer() {
  const fastify = fastifyFactory({ logger: true });

  // Health check
  fastify.get('/health', async () => ({ ok: true }));

  // CORS for mobile/web
  await fastify.register(cors, {
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // DB plugin
  await registerDb(fastify);

  // Routes
  await registerRoutes(fastify);

  // Cron job
  startCronIfEnabled(fastify);

  return fastify;
}

async function start() {
  const app = await buildServer();
  try {
    await app.listen({ port: PORT, host: '0.0.0.0' });
    app.log.info(`Server listening on ${PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = { buildServer };
