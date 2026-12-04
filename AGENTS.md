# AGENTS.md — agents-md-generator

<!-- Sugerido por agents-md-generator. Revise, corte o que não ajuda e complete os TODOs. -->

## Stack

- TypeScript (Node.js >=22, npm) — Vitest

## Comandos

- Instalar: `npm ci`
- Build: `npm run build`
- Testes: `npm test`
- Lint: `npm run lint`
- Formatação: `npm run format`
- Typecheck: `npm run typecheck`

## Estrutura

- `docs/` — documentação
- `openspec/` — specs e mudanças (OpenSpec)
- `src/` — código-fonte
- `test/` — testes

## Convenções

- Lint/format JS/TS: Biome.
- Commits seguem Conventional Commits (`tipo(escopo): descrição`).
- CI no GitHub Actions (`ci.yml`): rode os mesmos checks localmente antes do push.
- Mudanças de comportamento seguem OpenSpec: proposta e spec delta em `openspec/changes/` antes do código; specs vigentes em `openspec/specs/`.

## Regras do domínio

<!-- TODO: invariantes e regras de negócio que o código não deixa óbvias. -->

## Nunca faça

<!-- TODO: ações proibidas (ex.: editar migrações já aplicadas, commitar segredos, pular testes). -->
