# Diako App – Documentação da PoC

Este repositório contém a documentação funcional e técnica (em Markdown com diagramas Mermaid) da Prova de Conceito do aplicativo mobile Diako.

Estrutura:
- `visao-funcional.md`: visão geral, personas, requisitos, navegação e regras de negócio
- `wireframes.md`: mockups conceituais das telas (Mermaid)
- `er.md`: modelo de dados (ER) no Postgres
- `arquitetura.md`: arquitetura de componentes e organização de repositórios
- `apis.md`: especificação dos endpoints (Fastify) e contratos principais
- `fluxos.md`: fluxos de sequência (aceitar/recusar, expiração)
- `poc-local.md`: instruções e decisões para execução local (custo zero)

Pré-condições decididas para a PoC:
- Mobile: React Native (Expo)
- Backend: Node.js + Fastify
- Banco: Postgres (local)
- Autenticação PoC: entrada com Nome completo e Apelido (sem senha)
- Notificações: apenas in-app
- Prazo de aceite: 7 dias; após expirar, notifica admin
- Reuniões: quinta 19:45, domingo 09:30
- Idioma: pt-BR, Timezone: America/Sao_Paulo

Como ler os diagramas Mermaid:
- Os blocos começam com ```mermaid e podem ser visualizados nativamente em plataformas com suporte (por exemplo, VSCode com extensão Mermaid).
