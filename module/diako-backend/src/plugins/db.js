'use strict';
/**
 * DB plugin using MongoDB official driver
 * Exposes: fastify.mongo = { client, db, c: { participantes, categorias, tipos, reunioes, atribuicoes }, ObjectId }
 */
const { MongoClient, ObjectId } = require('mongodb');

async function registerDb(fastify) {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const dbName = process.env.MONGODB_DB || 'diako';

  const client = new MongoClient(uri, {
    // reasonable defaults for dev
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 5000,
  });
  await client.connect();
  const db = client.db(dbName);

  const c = {
    participantes: db.collection('participantes'),
    categorias: db.collection('categorias'),
    tipos: db.collection('tipos'),
    reunioes: db.collection('reunioes'),
    atribuicoes: db.collection('atribuicoes'),
  };

  // Indexes to support common queries/sorts
  await Promise.all([
    c.participantes.createIndex({ nome_completo: 1 }),
    c.categorias.createIndex({ tipo_reuniao: 1 }),
    c.tipos.createIndex({ categoria_id: 1 }),
    c.reunioes.createIndex({ data: 1 }),
    c.atribuicoes.createIndex({ participante_id: 1 }),
    c.atribuicoes.createIndex({ status: 1 }),
    c.atribuicoes.createIndex({ prazo_ate: 1 }),
    c.atribuicoes.createIndex({ reuniao_id: 1, tipo_designacao_id: 1, participante_id: 1 }, { unique: true }),
  ]);

  fastify.decorate('mongo', { client, db, c, ObjectId });

  fastify.addHook('onClose', async () => {
    await client.close();
  });
}

module.exports = { registerDb };
