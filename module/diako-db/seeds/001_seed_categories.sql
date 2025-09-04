-- Seed categorias de designação por tipo de reunião
INSERT INTO categoria_designacao (id, nome, tipo_reuniao)
VALUES
  (uuid_generate_v4(), 'Leitura', 'quinta'),
  (uuid_generate_v4(), 'Discurso', 'quinta'),
  (uuid_generate_v4(), 'Demonstração', 'quinta'),
  (uuid_generate_v4(), 'Dirigente', 'domingo'),
  (uuid_generate_v4(), 'Leitura Bíblica', 'domingo')
ON CONFLICT DO NOTHING;
