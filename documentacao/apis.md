# Diako App – APIs (Fastify)

## 1) Autenticação PoC
- POST `/session`
  - body: `{ nome_completo: string, apelido?: string }`
  - resp: `{ token: string, userId: string }`

## 2) Participantes (admin)
- GET `/participantes`
- POST `/participantes`
- PUT `/participantes/:id`
- DELETE `/participantes/:id`
- POST `/participantes/importar-csv`

## 3) Reuniões
- GET `/reunioes?limit=3` (próximas)
- POST `/reunioes` (admin)

## 4) Categorias e Tipos
- GET `/categorias?tipo_reuniao=quinta|domingo`
- POST `/categorias` (admin)
- GET `/tipos?categoria_id=...`
- POST `/tipos` (admin)

## 5) Atribuições
- GET `/atribuicoes/minhas` (do usuário logado; futuras)
- GET `/atribuicoes/pendentes` (do usuário logado)
- POST `/atribuicoes` (admin) `{ reuniao_id, tipo_designacao_id, participante_id, slot? }`
- POST `/atribuicoes/:id/aceitar`
- POST `/atribuicoes/:id/recusar`
- GET `/atribuicoes/admin/expiradas` (admin)

---

## Contratos e exemplos

### POST /session
```json
{
  "nome_completo": "João da Silva",
  "apelido": "João"
}
```
Resposta
```json
{
  "token": "token-poc-local",
  "userId": "b8c7..."
}
```

### GET /reunioes?limit=3
Resposta (ex.)
```json
[
  {"id":"r1","data":"2025-08-21","tipo_reuniao":"quinta","horario":"19:45"},
  {"id":"r2","data":"2025-08-24","tipo_reuniao":"domingo","horario":"09:30"},
  {"id":"r3","data":"2025-08-28","tipo_reuniao":"quinta","horario":"19:45"}
]
```

### POST /atribuicoes/:id/aceitar
Resposta
```json
{"status":"aceita","respondido_em":"2025-08-18T03:00:00Z"}
```

### POST /atribuicoes/:id/recusar
Resposta
```json
{"status":"recusada","respondido_em":"2025-08-18T03:00:00Z"}
```

---

## Sequências principais

### Login PoC
![Diagrama 1 - apis](./img/apis-diagram-1.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
sequenceDiagram
    participant M as Mobile
    participant B as Backend
    participant DB as Postgres

    M->>B: POST /session com nome e apelido opcional
    B->>DB: upsert participante com nome e apelido
    DB-->>B: participante id
    B-->>M: token e userId

```

</details>

### Aceitar/Recusar
![Diagrama 2 - apis](./img/apis-diagram-2.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
sequenceDiagram
    participant M as Mobile Varao
    participant B as Backend
    participant DB as Postgres
    participant A as Admin

    M->>B: POST /atribuicoes/:id/aceitar
    B->>DB: valida prazo e status pendente
    DB-->>B: ok
    B->>DB: update status aceito, respondido_em
    B-->>M: 200 {status}

    M->>B: POST /atribuicoes/:id/recusar
    B->>DB: valida status pendente
    B->>DB: update status recusada, respondido_em
    B-->>M: 200 {status}
    B-->>A: in-app Recusada por X

```

</details>
