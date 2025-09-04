# Diako Backend (PoC)

Servidor Fastify para a PoC do Diako.

## Stack
- Node.js 22+
- Fastify 4
- MongoDB (driver oficial `mongodb`)
- Consultas e junções via Aggregation Pipeline/queries MongoDB
- `node-cron` para job de expiração (1x por hora)

## Estrutura
```
src/
  server.js
  plugins/db.js
  routes/
    index.js
    session.js
    reunioes.js
  jobs/
    cron-expiracao.js
.env.example
package.json
```

## Variáveis de ambiente
Copie `.env.example` para `.env` e ajuste se necessário:
```
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=diako
PORT=3333
ENABLE_CRON=true
TZ=UTC
```

## Scripts
- `npm start`: inicia o servidor

## Observações
- Agora o backend usa MongoDB. 
- Em breve, scripts/seeds para MongoDB poderão ser adicionados para facilitar testes locais.
- Na PoC, o endpoint `POST /session` retorna `token: "token-poc-local"` e faz upsert do participante.

## Estado atual e próximos passos

### Estado atual
- Rotas principais disponíveis: `/session`, `/reunioes`, `/participantes` (inclui importação CSV), `/categorias`, `/tipos`, `/atribuicoes` (pendentes, minhas, aceitar, recusar).
- CORS habilitado via `@fastify/cors` para permitir chamadas do mobile.
- Job de expiração automática de atribuições pendentes a cada hora (`node-cron`), respeitando regra de 7 dias.
- Variáveis de ambiente documentadas em `.env.example`. Use o header `x-user-id` nos endpoints protegidos.

### Próximos passos
- Validar contratos com o app mobile e ajustar detalhes de payload/headers se necessário.
- (Opcional) Incluir seeds de reuniões padrão no repositório `diako-db` para facilitar testes locais.
- Implementar testes mínimos e revisar documentação final.
- Preparar importação CSV real dos participantes quando o arquivo estiver disponível.
