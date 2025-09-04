'use strict';
/**
 * POST /session (PoC)
 * Body: { nome_completo: string, apelido?: string }
 * Resp: { token: string, userId: string }
 * - Upsert participante by (nome_completo, apelido)
 */

module.exports = async function sessionRoutes(fastify, _opts) {
  const { c } = fastify.mongo;
  fastify.post('/session', {
    schema: {
      body: {
        type: 'object',
        required: ['nome_completo'],
        properties: {
          nome_completo: { type: 'string', minLength: 1 },
          apelido: { type: 'string' },
        },
        additionalProperties: false,
      },
      response: {
        200: {
          type: 'object',
          properties: {
            token: { type: 'string' },
            userId: { type: 'string' },
          },
          required: ['token', 'userId'],
        },
      },
    },
  }, async (req, reply) => {
    const { nome_completo, apelido = null } = req.body;
    const now = new Date();
    const res = await c.participantes.findOneAndUpdate(
      { nome_completo, apelido: apelido ?? null },
      { $setOnInsert: { nome_completo, apelido: apelido ?? null, created_at: now } },
      { upsert: true, returnDocument: 'after', projection: { _id: 1 } }
    );
    const userId = (res.value?._id || res.lastErrorObject?.upserted).toString();
    return reply.send({ token: 'token-poc-local', userId });
  });
};
