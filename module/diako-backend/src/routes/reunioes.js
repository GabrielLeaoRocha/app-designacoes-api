'use strict';
/**
 * Reuniões endpoints
 * - GET /reunioes?limit=3 -> next meetings by date asc
 * - POST /reunioes (admin) -> create meeting (PoC: no auth)
 */

module.exports = async function reunioesRoutes(fastify, _opts) {
  const { c, ObjectId } = fastify.mongo;
  fastify.get('/reunioes', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'string', pattern: '^[0-9]+$' },
        },
        additionalProperties: false,
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              data: { type: 'string' },
              tipo_reuniao: { type: 'string' },
              horario: { type: 'string' },
            },
            required: ['id', 'data', 'tipo_reuniao', 'horario'],
          },
        },
      },
    },
  }, async (req) => {
    const limit = req.query.limit ? Math.max(1, Math.min(10, parseInt(req.query.limit, 10))) : 3;
    const todayStr = new Date().toISOString().slice(0, 10);
    const today = new Date(`${todayStr}T00:00:00.000Z`);
    const docs = await c.reunioes
      .find({ data: { $gte: today } }, { projection: { data: 1, tipo_reuniao: 1, horario: 1 } })
      .sort({ data: 1 })
      .limit(limit)
      .toArray();
    return docs.map((d) => ({
      id: d._id.toString(),
      data: new Date(d.data).toISOString().slice(0, 10),
      tipo_reuniao: d.tipo_reuniao,
      horario: d.horario,
    }));
  });

  fastify.post('/reunioes', {
    schema: {
      body: {
        type: 'object',
        required: ['data', 'tipo_reuniao', 'horario'],
        properties: {
          data: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
          tipo_reuniao: { type: 'string', enum: ['quinta', 'domingo'] },
          horario: { type: 'string', pattern: '^[0-2]?[0-9]:[0-5][0-9]$' },
        },
        additionalProperties: false,
      },
    },
  }, async (req, reply) => {
    const { data, tipo_reuniao, horario } = req.body;
    const dateObj = new Date(`${data}T00:00:00.000Z`);
    const res = await c.reunioes.insertOne({ data: dateObj, tipo_reuniao, horario, created_at: new Date() });
    return reply.code(201).send({ id: res.insertedId.toString(), data, tipo_reuniao, horario });
  });
};
