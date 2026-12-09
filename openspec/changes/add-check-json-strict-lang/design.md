# Design

## Context

O `check` (v0.2.0) devolve `{ problems, warnings }` com `kind` e `message` em
português; o `suggest` monta o markdown com textos fixos em português espalhados entre
`render.ts` e os detectores. Ver ADR 0003 (contrato JSON) e ADR 0004 (idiomas).

## Goals / Non-Goals

**Goals:**
- Saída JSON que consumidores possam usar sem depender do texto das mensagens.
- Contrato versionado: campos só são acrescentados dentro da mesma `schemaVersion`.
- `--lang en` sem duplicar detectores nem quebrar a saída padrão em português.

**Non-Goals:**
- Traduzir a interface da CLI (ajuda, relatório, erros).
- Suportar idiomas arbitrários ou arquivos de tradução externos.

## Decisions

- **Campos estruturados por tipo**: cada `Issue` tem `kind`, `severity` e `message`
  (texto humano, pode mudar) mais campos estáveis: `missing-command` → `label`,
  `command`; `stale-command` → `command`, `tool`; `missing-section` → `section`
  (id estável, ex.: `commands`) e `title`; `unmentioned-folder` → `path`; `todo` →
  `title`; `too-long` → `lines`, `max`; `missing-file` → `path`.
- **Rótulos estáveis**: o JSON usa ids em inglês (`install`, `build`, `test`, `lint`,
  `format`, `typecheck`, `check`, `run`), independentes do idioma.
- **Status**: `ok` (nada), `warnings` (só avisos), `outdated` (há problemas),
  `missing` (sem `AGENTS.md`). O JSON também traz `exitCode`, já considerando
  `--strict`.
- **AGENTS.md ausente com `--json`**: ainda imprime JSON (status `missing`, um
  problema `missing-file`) para que o consumidor não precise tratar stdout vazio.
  Uso inválido (exit 2) continua só no stderr.
- **Idiomas**: textos com prosa viram `Localized = { pt, en }` no próprio detector
  (o texto fica ao lado da regra que o produz). Textos neutros (ex.: `Rust (Cargo)`)
  continuam `string`. `aggregate()` deduplica pela versão `pt`; `render(…, lang)`
  escolhe o idioma.
- **Check bilíngue**: seções são identificadas por id; cada id aceita os títulos dos
  dois idiomas (`Comandos`/`Commands`).

## Risks / Trade-offs

- Detector novo precisa escrever os dois idiomas → o tipo `Localized` obriga isso em
  tempo de compilação.
- `message` continua em português no JSON; consumidores devem usar os campos
  estruturados (documentado).
