# Diako Mobile (PoC)

App React Native (Expo) para a PoC do Diako.

## Stack
- Expo SDK 51
- React Navigation (Bottom Tabs)
- Componentes simples: Grid/Row/Col e Text

## Scripts
- `npm start`: inicia o Metro bundler
- `npm run web`: inicia versão web (para testes rápidos)

## Estrutura
```
App.js
src/
  components/
    Grid.js
    Text.js
  screens/
    Home.js
    Reunioes.js
    Designacoes.js
    Notificacoes.js
  services/
    api.js
```

## Configuração
O app assume o backend rodando em `http://localhost:3333`.

Durante a PoC, o login é apenas Nome e Apelido no endpoint `/session` (retorna `token-poc-local`).

## Estado atual e próximos passos

### Estado atual
- Telas: `Login`, `Home`, `Reunioes`, `Designacoes`, `Notificacoes`.
- Componentes básicos: `Grid/Row/Col` e `Text`.
- Gerenciamento de sessão: `SessionContext` com `login/logout`, guarda `token` e `userId`.
- Serviço HTTP centralizado: `src/services/api.js` (BASE_URL padrão `http://localhost:3333`).
- Navegação: Bottom Tabs + Native Stack.

### Próximos passos
- Confirmar `BASE_URL` conforme ambiente de teste:
  - Simulador iOS/Android: `http://localhost:3333` costuma funcionar.
  - Dispositivo físico: usar IP local da máquina (ex.: `http://192.168.x.x:3333`).
- Validar fluxo E2E: login, listar reuniões, pendentes/minhas designações, aceitar/recusar.
- (Opcional) Adicionar seeds de reuniões no `diako-db` para facilitar validação visual.
- Ajustar documentação final e criar testes mínimos.
