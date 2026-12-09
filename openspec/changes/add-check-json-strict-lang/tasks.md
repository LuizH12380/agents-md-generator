# Tasks

## 1. check --json e --strict

- [ ] 1.1 Issues com `severity` e campos estruturados por tipo (`command`, `label`, `section`, `path`, `lines`…)
- [ ] 1.2 `toJson()` com `schemaVersion`, `status`, `exitCode`, `summary`, problemas e avisos
- [ ] 1.3 `agents-md check --json` (inclusive com AGENTS.md ausente)
- [ ] 1.4 `agents-md check --strict` (avisos também saem com código 1), em texto e JSON

## 2. suggest --lang en

- [ ] 2.1 Textos localizados (`{ pt, en }`) nos detectores e no renderizador, sem mudar a saída em português
- [ ] 2.2 `agents-md suggest --lang en|pt` com validação do valor (exit 2)
- [ ] 2.3 `check` reconhece títulos de seção em inglês

## 3. Documentação e CI

- [ ] 3.1 ADR 0003 (contrato JSON) e ADR 0004 (idiomas)
- [ ] 3.2 `docs/check-json.md` com o contrato e exemplos
- [ ] 3.3 CI: dogfooding com `check . --strict` e smoke test de `--lang en` e `--json`
- [ ] 3.4 README, CHANGELOG 0.3.0 e versão no `package.json`
