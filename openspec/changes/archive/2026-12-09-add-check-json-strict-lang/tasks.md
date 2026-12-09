# Tasks

## 1. check --json e --strict

- [x] 1.1 Issues com `severity` e campos estruturados por tipo (`command`, `label`, `section`, `path`, `lines`…)
- [x] 1.2 `toJson()` com `schemaVersion`, `status`, `exitCode`, `summary`, problemas e avisos
- [x] 1.3 `agents-md check --json` (inclusive com AGENTS.md ausente)
- [x] 1.4 `agents-md check --strict` (avisos também saem com código 1), em texto e JSON

## 2. suggest --lang en

- [x] 2.1 Textos localizados (`{ pt, en }`) nos detectores e no renderizador, sem mudar a saída em português
- [x] 2.2 `agents-md suggest --lang en|pt` com validação do valor (exit 2)
- [x] 2.3 `check` reconhece títulos de seção em inglês

## 3. Documentação e CI

- [x] 3.1 ADR 0003 (contrato JSON) e ADR 0004 (idiomas)
- [x] 3.2 `docs/check-json.md` com o contrato e exemplos
- [x] 3.3 CI: dogfooding com `check . --strict` e smoke test de `--lang en` e `--json`
- [x] 3.4 README, CHANGELOG 0.3.0 e versão no `package.json`
