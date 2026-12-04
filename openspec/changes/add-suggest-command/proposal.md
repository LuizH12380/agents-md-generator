# Proposal

## Why

Agentes de código (Claude Code, Codex, Cursor etc.) leem `AGENTS.md` a cada sessão, e
cada linha ali consome contexto. Na prática, esses arquivos ou não existem ou viram
documentos longos que repetem o que o agente descobre sozinho lendo o código. Queremos
uma ferramenta que sugira um `AGENTS.md` **curto**, só com o que é caro descobrir
(comandos exatos, stack, estrutura principal, convenções), e que deixe explícito, como
TODO, o que só um humano sabe (regras do domínio e o que nunca fazer).

## What Changes

- Novo comando `agents-md suggest <caminho>` que inspeciona um repositório local e
  imprime no stdout um `AGENTS.md` sugerido.
- Detectores plugáveis para `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`,
  `Makefile`, `.github/workflows/`, `openspec/`, linters configurados e Conventional
  Commits no `git log`.
- Opção `--write` para gravar `AGENTS.md` sem sobrescrever (só com `--force`) e
  `--claude` para gravar também um `CLAUDE.md` que apenas importa o `AGENTS.md`.

## Capabilities

### New Capabilities
- `agents-md-suggestion`: inspeção determinística de um repositório e geração de um
  `AGENTS.md` enxuto, com escrita segura em disco.

### Modified Capabilities
<!-- nenhuma -->

## Impact

- Código novo em `src/` (CLI, detectores, renderizador) e testes com fixtures em
  `test/fixtures/`.
- Fora de escopo: geração com LLM, outros idiomas de saída, monorepos com vários
  manifestos aninhados.
