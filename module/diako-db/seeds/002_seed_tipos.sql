-- Seed tipos por categoria (referenciando por subselect)
INSERT INTO tipo_designacao (id, categoria_id, nome)
SELECT uuid_generate_v4(), c.id, t.nome
FROM (
  VALUES
    ('Leitura', 'Leitura 1'),
    ('Leitura', 'Leitura 2'),
    ('Discurso', 'Discurso 10 min'),
    ('Demonstração', 'Demonstração 1'),
    ('Demonstração', 'Demonstração 2'),
    ('Dirigente', 'Dirigente de Reunião'),
    ('Leitura Bíblica', 'Leitura Bíblica Pública')
) AS t(categoria_nome, nome)
JOIN categoria_designacao c
  ON c.nome = t.categoria_nome;
