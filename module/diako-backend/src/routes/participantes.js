'use strict';
/**
 * Participantes (admin) endpoints
 * - GET /participantes
 * - POST /participantes
 * - PUT /participantes/:id
 * - DELETE /participantes/:id
 * - POST /participantes/importar-csv { csv: string }
 */

module.exports = async function participantesRoutes(fastify, _opts) {
  const { c, ObjectId } = fastify.mongo;

  fastify.get('/participantes', async () => {
    const docs = await c.participantes
      .find({}, { projection: { nome_completo: 1, apelido: 1, is_admin: 1, created_at: 1 } })
      .sort({ nome_completo: 1 })
      .toArray();
    return docs.map((d) => ({
      id: d._id.toString(),
      nome_completo: d.nome_completo,
      apelido: d.apelido ?? null,
      is_admin: !!d.is_admin,
      created_at: d.created_at ? new Date(d.created_at).toISOString().replace(/\.\d{3}Z$/, 'Z') : undefined,
    }));
  });

  fastify.post('/participantes', {
    schema: {
      body: {
        type: 'object',
        required: ['nome_completo'],
        properties: {
          nome_completo: { type: 'string', minLength: 1 },
          apelido: { type: 'string' },
          is_admin: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (req, reply) => {
    const { nome_completo, apelido = null, is_admin = false } = req.body;
    const now = new Date();
    const res = await c.participantes.insertOne({ nome_completo, apelido, is_admin: !!is_admin, created_at: now });
    return reply.code(201).send({ id: res.insertedId.toString(), nome_completo, apelido, is_admin: !!is_admin });
  });

  fastify.put('/participantes/:id', {
    schema: {
      params: {
        type: 'object',
        properties: { id: { type: 'string', minLength: 1 } },
        required: ['id'],
      },
      body: {
        type: 'object',
        properties: {
          nome_completo: { type: 'string' },
          apelido: { type: 'string' },
          is_admin: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (req) => {
    const { id } = req.params;
    const update = { ...req.body };
    const res = await c.participantes.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: update },
      { returnDocument: 'after', projection: { nome_completo: 1, apelido: 1, is_admin: 1 } }
    );
    const d = res.value;
    return d
      ? { id: d._id.toString(), nome_completo: d.nome_completo, apelido: d.apelido ?? null, is_admin: !!d.is_admin }
      : {};
  });

  fastify.delete('/participantes/:id', {
    schema: {
      params: {
        type: 'object',
        properties: { id: { type: 'string', minLength: 1 } },
        required: ['id'],
      },
    },
  }, async (req, reply) => {
    const { id } = req.params;
    await c.participantes.deleteOne({ _id: new ObjectId(id) });
    return reply.code(204).send();
  });

  fastify.post('/participantes/importar-csv', {
    schema: {
      body: {
        type: 'object',
        required: ['csv'],
        properties: {
          csv: { type: 'string' },
        },
        additionalProperties: false,
      },
    },
  }, async (req) => {
    const { csv } = req.body;
    const lines = csv.split(/\r?\n/).filter(Boolean);
    if (lines.length <= 1) return { imported: 0 };
    const header = lines.shift();
    const cols = header.split(',').map((s) => s.trim());
    const idxNome = cols.indexOf('nome_completo');
    const idxApelido = cols.indexOf('apelido');
    const idxAdmin = cols.indexOf('is_admin');

    let imported = 0;
    for (const line of lines) {
      const parts = line.split(',');
      const nome = parts[idxNome]?.trim();
      if (!nome) continue;
      const apelido = (parts[idxApelido] || '').trim() || null;
      const isAdmin = ((parts[idxAdmin] || '').trim().toLowerCase() === 'true');
      const res = await c.participantes.updateOne(
        { nome_completo: nome, apelido },
        { $setOnInsert: { nome_completo: nome, apelido, is_admin: isAdmin, created_at: new Date() } },
        { upsert: true }
      );
      if (res.upsertedCount > 0) imported++;
    }
    return { imported };
  });
};
