# Diako App – PoC Local (custo zero)

Este documento descreve como executar a PoC localmente. Não executa nada automaticamente.

## Decisões
- Postgres local
- Backend Node.js (Fastify)
- Mobile React Native (Expo)
- Notificações in-app
- Job de expiração com `node-cron`

## Banco de dados
Opcionalmente, use Docker para o Postgres local:
```yaml
version: "3.9"
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: diako
      POSTGRES_PASSWORD: diako
      POSTGRES_DB: diako
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]
volumes:
  pgdata: {}
```

## Migrations e seeds
- Criar migrations para tabelas: PARTICIPANTE, CATEGORIA_DESIGNACAO, TIPO_DESIGNACAO, REUNIAO, ATRIBUICAO.
- Seeds:
  - Categorias e tipos (quinta/domingo)
  - Reuniões futuras (3+)
  - Import CSV de ~25 participantes (2 admins)

## Job de expiração
- Periodicidade sugerida: a cada 1h
- Regra: `status='pendente'` e `now()>prazo_ate` -> `status='expirada'` e notificação ao admin

## Timezone e datas
- Salvar timestamps em UTC
- Exibir no app usando America/Sao_Paulo

## Próximos passos pós-PoC
- Autenticação real (senha hash e recuperação)
- Push notifications (FCM/APNs)
- Exceções de calendário e filtros por data avançados
- Regras de elegibilidade mais rígidas e automações
