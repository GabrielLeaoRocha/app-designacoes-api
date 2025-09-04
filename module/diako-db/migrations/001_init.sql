-- Diako DB - 001_init.sql
-- Schema inicial para a PoC

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- PARTICIPANTE
CREATE TABLE IF NOT EXISTS participante (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome_completo TEXT NOT NULL,
  apelido TEXT,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- CATEGORIA_DESIGNACAO
CREATE TABLE IF NOT EXISTS categoria_designacao (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  tipo_reuniao TEXT NOT NULL CHECK (tipo_reuniao IN ('quinta','domingo')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- TIPO_DESIGNACAO
CREATE TABLE IF NOT EXISTS tipo_designacao (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  categoria_id UUID NOT NULL REFERENCES categoria_designacao(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- REUNIAO
CREATE TABLE IF NOT EXISTS reuniao (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  data DATE NOT NULL,
  tipo_reuniao TEXT NOT NULL CHECK (tipo_reuniao IN ('quinta','domingo')),
  horario TIME NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ATRIBUICAO
CREATE TABLE IF NOT EXISTS atribuicao (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reuniao_id UUID NOT NULL REFERENCES reuniao(id) ON DELETE CASCADE,
  tipo_designacao_id UUID NOT NULL REFERENCES tipo_designacao(id) ON DELETE RESTRICT,
  participante_id UUID NOT NULL REFERENCES participante(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('pendente','aceita','recusada','expirada')) DEFAULT 'pendente',
  prazo_ate TIMESTAMPTZ NOT NULL,
  respondido_em TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices úteis
CREATE INDEX IF NOT EXISTS idx_reuniao_data ON reuniao(data);
CREATE INDEX IF NOT EXISTS idx_atribuicao_status ON atribuicao(status);
CREATE INDEX IF NOT EXISTS idx_atribuicao_prazo ON atribuicao(prazo_ate);

-- Restrições adicionais
ALTER TABLE atribuicao
  ADD CONSTRAINT uq_atribuicao_unica UNIQUE (reuniao_id, tipo_designacao_id, participante_id) DEFERRABLE INITIALLY IMMEDIATE;
