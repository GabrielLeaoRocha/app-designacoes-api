'use strict';
/**
 * Seed MongoDB for Diako PoC
 * - Imports participantes from documentacao/modelo-participantes.csv (if present)
 * - Creates next 3 reunioes (quinta 19:45, domingo 09:30) if not present
 *
 * Usage:
 *   node scripts/seed-mongo.js
 */

const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');

// Load .env from backend root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const MONGODB_DB = process.env.MONGODB_DB || 'diako';

function parseCsvParticipants(csvText) {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length <= 1) return [];
  const header = lines.shift();
  const cols = header.split(',').map((s) => s.trim());
  const idxNome = cols.indexOf('nome_completo');
  const idxApelido = cols.indexOf('apelido');
  const idxAdmin = cols.indexOf('is_admin');
  const participants = [];
  for (const line of lines) {
    const parts = line.split(',');
    const nome = (parts[idxNome] || '').trim();
    if (!nome) continue;
    const apelido = ((parts[idxApelido] || '').trim()) || null;
    const is_admin = ((parts[idxAdmin] || '').trim().toLowerCase() === 'true');
    participants.push({ nome_completo: nome, apelido, is_admin });
  }
  return participants;
}

function nextWeekdayDate(targetDow) {
  // targetDow: 0=Sun, 4=Thu
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dow = d.getDay();
  let delta = (targetDow - dow + 7) % 7;
  if (delta === 0 && now.getHours() >= 23) {
    // If today and already late, push one week ahead (safe guard)
    delta = 7;
  }
  d.setDate(d.getDate() + delta);
  // Return UTC midnight for that local date for consistency with backend
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}

function getNextMeetings(count = 3) {
  const meetings = [];
  let ptrSun = nextWeekdayDate(0); // Sunday
  let ptrThu = nextWeekdayDate(4); // Thursday
  while (meetings.length < count) {
    if (ptrThu <= ptrSun) {
      meetings.push({ data: new Date(ptrThu), tipo_reuniao: 'quinta', horario: '19:45' });
      // next Thursday
      ptrThu = new Date(ptrThu);
      ptrThu.setUTCDate(ptrThu.getUTCDate() + 7);
    } else {
      meetings.push({ data: new Date(ptrSun), tipo_reuniao: 'domingo', horario: '09:30' });
      // next Sunday
      ptrSun = new Date(ptrSun);
      ptrSun.setUTCDate(ptrSun.getUTCDate() + 7);
    }
  }
  // Sort by date asc and take first N unique dates per (data,tipo)
  meetings.sort((a, b) => a.data - b.data);
  return meetings.slice(0, count);
}

async function main() {
  const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const db = client.db(MONGODB_DB);
  const participantes = db.collection('participantes');
  const reunioes = db.collection('reunioes');

  let imported = 0;
  const csvPath = path.resolve(__dirname, '../../documentacao/modelo-participantes.csv');
  if (fs.existsSync(csvPath)) {
    const csv = fs.readFileSync(csvPath, 'utf8');
    const items = parseCsvParticipants(csv);
    for (const p of items) {
      const res = await participantes.updateOne(
        { nome_completo: p.nome_completo, apelido: p.apelido },
        { $setOnInsert: { ...p, created_at: new Date() } },
        { upsert: true }
      );
      if (res.upsertedCount > 0) imported++;
    }
  }

  let createdMeetings = 0;
  const next = getNextMeetings(3);
  for (const m of next) {
    const exists = await reunioes.findOne({ data: m.data, tipo_reuniao: m.tipo_reuniao, horario: m.horario }, { projection: { _id: 1 } });
    if (!exists) {
      await reunioes.insertOne({ ...m, created_at: new Date() });
      createdMeetings++;
    }
  }

  console.log(`Seed done: participantes imported=${imported}, reunioes created=${createdMeetings}`);
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
