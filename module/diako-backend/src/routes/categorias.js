'use strict';
/**
 * Categorias endpoints
 * - GET /categorias?tipo_reuniao=quinta|domingo
 * - POST /categorias { nome, tipo_reuniao }
 */

module.exports = async function categoriasRoutes(fastify, _opts) {
  const { c, ObjectId } = fastify.mongo;
  fastify.get('/categorias', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          tipo_reuniao: { type: 'string', enum: ['quinta', 'domingo'] },
        },
        required: ['tipo_reuniao'],
        additionalProperties: false,
      },
    },
  }, async (req) => {
    const { tipo_reuniao } = req.query;
    const docs = await c.categorias
      .find({ tipo_reuniao }, { projection: { nome: 1, tipo_reuniao: 1 } })
      .sort({ nome: 1 })
      .toArray();
    return docs.map((d) => ({ id: d._id.toString(), nome: d.nome, tipo_reuniao: d.tipo_reuniao }));
  });

  fastify.post('/categorias', {
    schema: {
      body: {
        type: 'object',
        required: ['nome', 'tipo_reuniao'],
        properties: {
          nome: { type: 'string', minLength: 1 },
          tipo_reuniao: { type: 'string', enum: ['quinta', 'domingo'] },
        },
        additionalProperties: false,
      },
    },
  }, async (req, reply) => {
    const { nome, tipo_reuniao } = req.body;
    const res = await c.categorias.insertOne({ nome, tipo_reuniao, created_at: new Date() });
    return reply.code(201).send({ id: res.insertedId.toString(), nome, tipo_reuniao });
  });
};
