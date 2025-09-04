# Diako App – Visão Funcional (PoC)

## 1. Contexto e objetivo
Aplicativo mobile para gerenciamento de designações em reuniões semanais:
- Reuniões: quinta-feira (19:45) e domingo (09:30)
- Usuários: Admin (atribui/gerencia) e Varões (aceitam/recusam/visualizam)
- PoC local, custo zero, pt-BR, timezone America/Sao_Paulo

![Diagrama 1 - visao-funcional](./img/visao-funcional-diagram-1.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
graph TD
    Varoes[Varoes] --> Mobile[Mobile Tabs]
    Admin[Admin] --> Mobile
    Mobile --> API[REST API]
    API --> Rules[Regras de negocio]
    API --> DB[Schemas e Tabelas]
    Rules --> Legend[Legenda - aceite ate 7 dias - expiradas notificam admin - elegibilidade por cargo text array - quinta 19h45 e domingo 09h30]

```

</details>

## 2. Personas e objetivos
- Admin
  - Atribuir designações por reunião
  - Gerenciar participantes (CRUD; importação CSV inicial)
  - Acompanhar aceites/recusas/expiradas (notificação in-app)
- Varões
  - Visualizar próximas 3 reuniões
  - Ver suas designações futuras (ordem crescente)
  - Aceitar/recusar solicitações dentro de 7 dias

## 3. Requisitos funcionais (PoC)
- Login PoC: informar Nome completo e Apelido (opcional). Sem senha.
- Telas principais (bottom tab): Home, Reuniões, Designações, Notificações.
- Notificações: in-app apenas.
- Status da atribuição: pendente | aceita | recusada | expirada.
- Categorias por reunião:
  - Domingo: mecânico, geral, sentinela.
  - Quinta: mecânico, geral, tesouros, faça seu melhor, vida cristã.
- Elegibilidade por cargo do participante: publicador | servo_ministerial | anciao.
- Sem exceções de calendário por ora.

## 4. Navegação (alto nível)
![Diagrama 2 - visao-funcional](./img/visao-funcional-diagram-2.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
graph LR
    Splash --> Login
    Login --> Tabs

    subgraph Tabs
      Home --> Reunioes
      Reunioes --> Designacoes
      Designacoes --> Notificacoes
      Notificacoes --> Home
    end

```

</details>

## 5. Telas (resumo do conteúdo)
- Home: cards de pendências de notificações, próxima(s) designações.
- Reuniões: lista das próximas 3; detalhe por categoria e tipos da reunião.
- Designações: lista do usuário em ordem crescente; filtros por tipo/data (PoC simples).
- Notificações: cards com aceitar/recusar.

## 6. Regras de negócio
- Aceite/Recusa
  - Atribuição criada em t0 com prazo_ate = t0 + 7 dias.
  - Aceitar até o prazo: status=aceita; registrar respondido_em.
  - Recusar: status=recusada; notificar admin.
  - Após prazo com status pendente: marcar expirada e notificar admin (job local).
- Elegibilidade
  - tipo_designacao.cargos_permitidos (text[]) guia a sugestão/filtragem.
  - PoC permite atribuição manual mesmo sem elegibilidade (registrar admin responsável).
- Slots
  - tipos podem exigir múltiplos slots (ex.: 2 microfones). Identificados por slot=1..n.

## 7. Critérios de aceite (PoC)
- Listar próximas 3 reuniões corretamente (quinta/domingo fixos).
- Varões veem somente suas designações e pendências.
- Aceitar/recusar altera status e respeita prazo.
- Admin recebe indicação de recusas e expiradas.
- Dados persistidos no Postgres local.
