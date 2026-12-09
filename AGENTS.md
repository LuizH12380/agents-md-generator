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

- A saída precisa ser determinística: sem rede, sem LLM, sem depender da ordem de `readdir` (ordene).
- O AGENTS.md gerado deve ficar abaixo de 60 linhas; novo conteúdo entra respeitando `LIMITS` em `src/render.ts`.
- Detector novo = arquivo em `src/detectors/` + registro em `index.ts` + fixture em `test/fixtures/` + teste.
- Texto com prosa no AGENTS.md gerado tem versão `pt` e `en` (`Localized`); o JSON do `check` só cresce dentro da `schemaVersion` (ver `docs/check-json.md`).

## Nunca faça

- Não adicione dependências de runtime sem um ADR novo em `docs/adr/`.
- Não sobrescreva arquivos do usuário sem `--force`.
- Não escreva código antes do teste (TDD) nem altere fixtures para fazer um teste passar.
