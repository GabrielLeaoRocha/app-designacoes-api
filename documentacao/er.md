# Diako App – Modelo de Dados (ER)

## Diagrama ER (Mermaid)
![Diagrama 1 - er](./img/er-diagram-1.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
erDiagram
    PARTICIPANTE {
      uuid id PK
      text nome_completo
      text apelido
      text cargo
      text permissao
      text username
      text password_hash
      timestamptz criado_em
      timestamptz atualizado_em
    }

    CATEGORIA_DESIGNACAO {
      uuid id PK
      text nome
      text tipo_reuniao
      text slug
      timestamptz criado_em
      timestamptz atualizado_em
    }

    TIPO_DESIGNACAO {
      uuid id PK
      text nome
      uuid categoria_id FK
      text_array cargos_permitidos
      int slots
      timestamptz criado_em
      timestamptz atualizado_em
    }

    REUNIAO {
      uuid id PK
      date data
      text tipo_reuniao
      time horario
      timestamptz criado_em
      timestamptz atualizado_em
    }

    ATRIBUICAO {
      uuid id PK
      uuid reuniao_id FK
      uuid tipo_designacao_id FK
      uuid participante_id FK
      int slot
      text status
      timestamptz solicitado_em
      timestamptz prazo_ate
      timestamptz respondido_em
      uuid criado_por_admin_id
      timestamptz criado_em
      timestamptz atualizado_em
    }

    PARTICIPANTE ||--o{ ATRIBUICAO : recebe
    REUNIAO ||--o{ ATRIBUICAO : contem
    TIPO_DESIGNACAO ||--o{ ATRIBUICAO : tipo
    CATEGORIA_DESIGNACAO ||--o{ TIPO_DESIGNACAO : agrupa

```

</details>

## Regras de integridade e índices
- Unicidade por reunião/tipo/slot: `(reuniao_id, tipo_designacao_id, slot)`
- `ATRIBUICAO.status` ∈ {pendente, aceita, recusada, expirada}
- `PARTICIPANTE.permissao` ∈ {admin, varao}
- `PARTICIPANTE.cargo` ∈ {publicador, servo_ministerial, anciao}
- Índices sugeridos: `REUNIAO(data, tipo_reuniao)`, `ATRIBUICAO(participante_id, status)`, `ATRIBUICAO(reuniao_id)`

## Observações
- Timestamps gravados em UTC no banco. App exibe em America/Sao_Paulo.
- `cargos_permitidos` modelado como `text[]` para flexibilidade na PoC.
- `slots` permite múltiplas pessoas na mesma designação.
