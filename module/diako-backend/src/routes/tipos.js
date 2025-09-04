'use strict';
/**
 * Tipos endpoints
 * - GET /tipos?categoria_id=...
 * - POST /tipos { categoria_id, nome }
 */

module.exports = async function tiposRoutes(fastify, _opts) {
  const { c, ObjectId } = fastify.mongo;
  fastify.get('/tipos', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          categoria_id: { type: 'string', minLength: 1 },
        },
        required: ['categoria_id'],
        additionalProperties: false,
      },
    },
  }, async (req) => {
    const { categoria_id } = req.query;
    const docs = await c.tipos
      .find({ categoria_id: new ObjectId(categoria_id) }, { projection: { categoria_id: 1, nome: 1 } })
      .sort({ nome: 1 })
      .toArray();
    return docs.map((d) => ({ id: d._id.toString(), categoria_id: d.categoria_id.toString(), nome: d.nome }));
  });

  fastify.post('/tipos', {
    schema: {
      body: {
        type: 'object',
        required: ['categoria_id', 'nome'],
        properties: {
          categoria_id: { type: 'string', minLength: 1 },
          nome: { type: 'string', minLength: 1 },
        },
        additionalProperties: false,
      },
    },
  }, async (req, reply) => {
    const { categoria_id, nome } = req.body;
    const res = await c.tipos.insertOne({ categoria_id: new ObjectId(categoria_id), nome, created_at: new Date() });
    return reply.code(201).send({ id: res.insertedId.toString(), categoria_id, nome });
  });
};
