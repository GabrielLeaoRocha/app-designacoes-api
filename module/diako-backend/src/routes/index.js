'use strict';
/**
 * Register all routes
 */
module.exports = async function registerRoutes(fastify) {
  fastify.register(require('./session'));
  fastify.register(require('./reunioes'));
  fastify.register(require('./participantes'));
  fastify.register(require('./categorias'));
  fastify.register(require('./tipos'));
  fastify.register(require('./atribuicoes'));
};
