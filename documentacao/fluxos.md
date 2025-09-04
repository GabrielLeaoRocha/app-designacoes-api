# Diako App – Fluxos de Negócio

## 1) Fluxo de atribuição (admin)
![Diagrama 1 - fluxos](./img/fluxos-diagram-1.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
sequenceDiagram
  participant Admin
  participant App as Mobile Admin
  participant API as Backend
  participant DB as Postgres

  Admin->>App: Criar atribuicao
  App->>API: POST /atribuicoes com reuniao_id tipo_designacao_id participante_id slot
  API->>DB: valida unicidade de reuniao tipo slot
  DB-->>API: ok
  API->>DB: insert ATRIBUICAO status pendente prazo t0+7d
  API-->>App: 201 id status prazo_ate

```

</details>

## 2) Aceitar/recusar (varão)
![Diagrama 2 - fluxos](./img/fluxos-diagram-2.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
sequenceDiagram
  participant V as Mobile Varao
  participant API as Backend
  participant DB as Postgres
  participant A as Admin

  V->>API: POST /atribuicoes/:id/aceitar
  API->>DB: valida prazo e status
  DB-->>API: ok
  API->>DB: update status aceita respondido_em
  API-->>V: 200 {status}

  V->>API: POST /atribuicoes/:id/recusar
  API->>DB: valida status
  API->>DB: update status recusada respondido_em
  API-->>V: 200 {status}
  API-->>A: notificacao in-app

```

</details>

## 3) Expiração automática
![Diagrama 3 - fluxos](./img/fluxos-diagram-3.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
sequenceDiagram
  participant CRON as Job local node cron
  participant API as Backend
  participant DB as Postgres
  participant A as Admin

  CRON->>DB: update ATRIBUICAO set status expirada where status pendente and now maior que prazo_ate
  DB-->>CRON: rows updated
  CRON-->>A: sumario in-app de expiradas

```

</details>
