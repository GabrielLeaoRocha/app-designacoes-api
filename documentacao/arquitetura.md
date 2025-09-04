# Diako App – Arquitetura (PoC)

## Visão de componentes
![Diagrama 1 - arquitetura](./img/arquitetura-diagram-1.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
flowchart LR
  subgraph mobile[diako mobile React Native]
    RN[App Bottom Tabs]
    S[Services API Client]
    VM[State Store]
  end

  subgraph backend[diako backend Fastify]
    R[Routes]
    UC[UseCases e Regras]
    REP[Repos SQL]
    JOB[Job Expiracao node cron]
  end

  subgraph db[diako db schemas Postgres]
    MIG[Migrations]
    SEED[Seeds CSV]
  end

  RN --> R
  R --> UC
  UC --> REP
  REP --> db
  JOB --> REP

```

</details>

## Organização de repositórios (separados)
- `diako-mobile`: app React Native (Expo)
- `diako-backend`: Fastify + casos de uso + repositórios + job de expiração
- `diako-db`: migrações SQL, seeds e documentação de esquema
- `documentacao`: este repositório (docs Mermaid)

## Estrutura sugerida
```text
diako-mobile/
  src/
    screens/ {Home, Reunioes, Designacoes, Notificacoes}
    components/
    services/api.ts
    store/
    theme/
  package.json

diako-backend/
  src/
    routes/
    usecases/
    repositories/
    plugins/fastify.ts
    jobs/cron-expiracao.ts
  .env.example
  package.json

diako-db/
  migrations/
  seeds/
  docs/
```

## Requisitos não funcionais
- Execução local (custo zero)
- Logs mínimos de requisição/resposta
- Sem auditoria detalhada na PoC
- Preparado para i18n futuro; por ora pt-BR
- Timestamps UTC; exibição America/Sao_Paulo
