# Diako DB (PoC)

Repositório de banco de dados do Diako (Postgres) para a PoC.

## Stack
- Postgres 16 (local ou Docker)
- Migrations e seeds em SQL puro (sem ORM) para manter simplicidade

## Estrutura
- `docker-compose.yml`: serviço do Postgres local (usuário, senha e DB `diako`)
- `migrations/`: scripts SQL versionados (001_init.sql, ...)
- `seeds/`: dados iniciais (categorias, tipos; reuniões futuras opcional)

## Como subir Postgres (Docker)
```bash
# a partir deste diretório
docker compose up -d
```
A porta exposta é 5432. Credenciais padrão (veja docker-compose.yml):
- user: diako
- password: diako
- db: diako

## Executar migrations
Você pode aplicar os arquivos em `migrations/` manualmente, por exemplo:
```bash
psql postgresql://diako:diako@localhost:5432/diako -f migrations/001_init.sql
# adicione as próximas na ordem
```

## Seeds
Execute os seeds na seguinte ordem (após a migration `001_init.sql`):
```bash
psql postgresql://diako:diako@localhost:5432/diako -f seeds/001_seed_categories.sql
psql postgresql://diako:diako@localhost:5432/diako -f seeds/002_seed_tipos.sql
```
Observação: seeds de reuniões futuras (quinta/domingo) podem ser adicionados posteriormente para facilitar testes locais.

## Timezone
- Salve sempre timestamps em UTC (default do Postgres)
- A aplicação exibirá com America/Sao_Paulo

## Estado atual e próximos passos

### Estado atual
- Docker Compose configurado para Postgres 16.
- Migration `001_init.sql` cria tabelas: `participante`, `categoria_designacao`, `tipo_designacao`, `reuniao`, `atribuicao`.
- Seeds disponíveis: `001_seed_categories.sql` (categorias) e `002_seed_tipos.sql` (tipos por categoria).

### Próximos passos
- (Opcional) Criar seeds de reuniões padrão (quinta 19:45, domingo 09:30) para facilitar os testes do app.
- Integrar importação de participantes por CSV quando o arquivo real estiver disponível.
