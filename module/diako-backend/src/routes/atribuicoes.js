'use strict';
/**
 * Atribuições endpoints (PoC)
 * - GET /atribuicoes/minhas (requires x-user-id)
 * - GET /atribuicoes/pendentes (requires x-user-id)
 * - POST /atribuicoes (admin) { reuniao_id, tipo_designacao_id, participante_id, slot? }
 * - POST /atribuicoes/:id/aceitar (requires x-user-id)
 * - POST /atribuicoes/:id/recusar (requires x-user-id)
 * - GET /atribuicoes/admin/expiradas (admin)
 */

function requireUserId(req, reply) {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    reply.code(401);
    throw new Error('x-user-id header required in PoC');
  }
  return String(userId);
}

module.exports = async function atribuicoesRoutes(fastify, _opts) {
  const { c, ObjectId } = fastify.mongo;
  // Minhas futuras
  fastify.get('/atribuicoes/minhas', async (req) => {
    const userId = requireUserId(req, { code: () => {} });
    const uid = new ObjectId(userId);
    const todayStr = new Date().toISOString().slice(0, 10);
    const today = new Date(`${todayStr}T00:00:00.000Z`);
    const docs = await c.atribuicoes.aggregate([
      { $match: { participante_id: uid } },
      { $lookup: { from: 'reunioes', localField: 'reuniao_id', foreignField: '_id', as: 'r' } },
      { $unwind: '$r' },
      { $match: { 'r.data': { $gte: today } } },
      { $lookup: { from: 'tipos', localField: 'tipo_designacao_id', foreignField: '_id', as: 't' } },
      { $unwind: '$t' },
      { $project: {
          _id: 1,
          status: 1,
          prazo_ate: 1,
          respondido_em: 1,
          data: '$r.data',
          tipo_reuniao: '$r.tipo_reuniao',
          horario: '$r.horario',
          tipo_nome: '$t.nome',
        }
      },
      { $sort: { data: 1 } },
    ]).toArray();
    return docs.map((d) => ({
      id: d._id.toString(),
      status: d.status,
      prazo_ate: d.prazo_ate ? new Date(d.prazo_ate).toISOString() : null,
      respondido_em: d.respondido_em ? new Date(d.respondido_em).toISOString() : null,
      data: new Date(d.data).toISOString().slice(0, 10),
      tipo_reuniao: d.tipo_reuniao,
      horario: d.horario,
      tipo_nome: d.tipo_nome,
    }));
  });

  // Pendentes do usuário
  fastify.get('/atribuicoes/pendentes', async (req) => {
    const userId = requireUserId(req, { code: () => {} });
    const uid = new ObjectId(userId);
    const docs = await c.atribuicoes.aggregate([
      { $match: { participante_id: uid, status: 'pendente' } },
      { $lookup: { from: 'reunioes', localField: 'reuniao_id', foreignField: '_id', as: 'r' } },
      { $unwind: '$r' },
      { $lookup: { from: 'tipos', localField: 'tipo_designacao_id', foreignField: '_id', as: 't' } },
      { $unwind: '$t' },
      { $project: {
          _id: 1,
          status: 1,
          prazo_ate: 1,
          data: '$r.data',
          horario: '$r.horario',
          tipo_reuniao: '$r.tipo_reuniao',
          tipo_nome: '$t.nome',
        }
      },
      { $sort: { prazo_ate: 1 } },
    ]).toArray();
    return docs.map((d) => ({
      id: d._id.toString(),
      status: d.status,
      prazo_ate: d.prazo_ate ? new Date(d.prazo_ate).toISOString() : null,
      data: new Date(d.data).toISOString().slice(0, 10),
      horario: d.horario,
      tipo_reuniao: d.tipo_reuniao,
      tipo_nome: d.tipo_nome,
    }));
  });

  // Criar atribuição (admin)
  fastify.post('/atribuicoes', {
    schema: {
      body: {
        type: 'object',
        required: ['reuniao_id', 'tipo_designacao_id', 'participante_id'],
        properties: {
          reuniao_id: { type: 'string' },
          tipo_designacao_id: { type: 'string' },
          participante_id: { type: 'string' },
          slot: { type: 'string' },
        },
        additionalProperties: false,
      },
    },
  }, async (req, reply) => {
    const { reuniao_id, tipo_designacao_id, participante_id } = req.body;
    const now = new Date();
    const prazo = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    try {
      const res = await c.atribuicoes.insertOne({
        reuniao_id: new ObjectId(reuniao_id),
        tipo_designacao_id: new ObjectId(tipo_designacao_id),
        participante_id: new ObjectId(participante_id),
        status: 'pendente',
        prazo_ate: prazo,
        created_at: now,
      });
      return reply.code(201).send({ id: res.insertedId.toString(), status: 'pendente', prazo_ate: prazo.toISOString() });
    } catch (err) {
      if (err && err.code === 11000) {
        return reply.code(409).send({ message: 'Atribuição já existe' });
      }
      throw err;
    }
  });

  // Aceitar
  fastify.post('/atribuicoes/:id/aceitar', async (req, reply) => {
    const userId = requireUserId(req, reply);
    const { id } = req.params;
    const _id = new ObjectId(id);
    const uid = new ObjectId(userId);
    const a = await c.atribuicoes.findOne({ _id, participante_id: uid }, { projection: { status: 1, prazo_ate: 1 } });
    if (!a) return reply.code(404).send({ message: 'Not found' });
    if (a.status !== 'pendente') return reply.code(400).send({ message: 'Not pending' });
    if (a.prazo_ate && new Date(a.prazo_ate) < new Date()) return reply.code(400).send({ message: 'Expired' });
    const now = new Date();
    const upd = await c.atribuicoes.findOneAndUpdate(
      { _id, participante_id: uid },
      { $set: { status: 'aceita', respondido_em: now } },
      { returnDocument: 'after', projection: { status: 1, respondido_em: 1 } }
    );
    const v = upd.value;
    return reply.send({ status: v.status, respondido_em: v.respondido_em ? new Date(v.respondido_em).toISOString() : null });
  });

  // Recusar
  fastify.post('/atribuicoes/:id/recusar', async (req, reply) => {
    const userId = requireUserId(req, reply);
    const { id } = req.params;
    const _id = new ObjectId(id);
    const uid = new ObjectId(userId);
    const a = await c.atribuicoes.findOne({ _id, participante_id: uid }, { projection: { status: 1 } });
    if (!a) return reply.code(404).send({ message: 'Not found' });
    if (a.status !== 'pendente') return reply.code(400).send({ message: 'Not pending' });
    const now = new Date();
    const upd = await c.atribuicoes.findOneAndUpdate(
      { _id, participante_id: uid },
      { $set: { status: 'recusada', respondido_em: now } },
      { returnDocument: 'after', projection: { status: 1, respondido_em: 1 } }
    );
    const v = upd.value;
    // TODO: notify admin in-app placeholder
    return reply.send({ status: v.status, respondido_em: v.respondido_em ? new Date(v.respondido_em).toISOString() : null });
  });

  // Expiradas admin
  fastify.get('/atribuicoes/admin/expiradas', async () => {
    const docs = await c.atribuicoes.aggregate([
      { $match: { status: 'expirada' } },
      { $lookup: { from: 'reunioes', localField: 'reuniao_id', foreignField: '_id', as: 'r' } },
      { $unwind: '$r' },
      { $lookup: { from: 'tipos', localField: 'tipo_designacao_id', foreignField: '_id', as: 't' } },
      { $unwind: '$t' },
      { $lookup: { from: 'participantes', localField: 'participante_id', foreignField: '_id', as: 'p' } },
      { $unwind: '$p' },
      { $project: {
          _id: 1,
          respondido_em: 1,
          data: '$r.data',
          tipo_reuniao: '$r.tipo_reuniao',
          tipo_nome: '$t.nome',
          nome_completo: '$p.nome_completo',
        }
      },
      { $sort: { respondido_em: -1 } },
    ]).toArray();
    return docs.map((d) => ({
      id: d._id.toString(),
      respondido_em: d.respondido_em ? new Date(d.respondido_em).toISOString() : null,
      data: new Date(d.data).toISOString().slice(0, 10),
      tipo_reuniao: d.tipo_reuniao,
      tipo_nome: d.tipo_nome,
      nome_completo: d.nome_completo,
    }));
  });
};
