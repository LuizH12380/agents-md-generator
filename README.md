# agents-md-generator

[![CI](https://github.com/LuizH12380/agents-md-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/LuizH12380/agents-md-generator/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)

CLI que lê um repositório local e sugere um **`AGENTS.md` enxuto** — e, se você quiser,
um `CLAUDE.md` que só importa o `AGENTS.md`.

## Por que existe

Agentes de código (Claude Code, Codex, Cursor, Copilot…) carregam o `AGENTS.md` em
**toda** sessão. Cada linha ali disputa espaço na janela de contexto com o código que
importa. Este projeto exercita **context engineering**: o arquivo gerado é curto
(menos de 60 linhas) e só traz o que o agente **não descobre sozinho de forma barata**:

- comandos exatos de instalar, build, teste, lint e typecheck (com o gerenciador de
  pacotes certo, inferido pelo lockfile);
- stack, versão de runtime e frameworks principais;
- estrutura de pastas de primeiro nível;
- convenções detectáveis: Conventional Commits no `git log`, linters configurados,
  workflows de CI, uso de OpenSpec, `Makefile` como interface canônica;
- seções **TODO** para o que só um humano sabe: regras do domínio e o que nunca fazer.

A geração é **determinística** (mesma entrada, mesma saída), sem rede e sem LLM.

## Instalação

Requer Node.js 22+.

```bash
git clone https://github.com/LuizH12380/agents-md-generator.git
cd agents-md-generator
npm ci
npm run build
npm link            # opcional: deixa o comando `agents-md` no PATH
```

> Ainda não publicado no npm; quando for, o uso será `npx agents-md-generator suggest .`.

## Uso

```bash
agents-md suggest <caminho>                    # imprime a sugestão no stdout
agents-md suggest <caminho> --write            # grava AGENTS.md se não existir
agents-md suggest <caminho> --write --force    # sobrescreve
agents-md suggest <caminho> --write --claude   # grava também CLAUDE.md com "@AGENTS.md"
```

Códigos de saída: `0` sucesso, `1` arquivo já existe (nada foi gravado), `2` uso inválido.

### Exemplo real

Rodando numa das fixtures de teste (um app Node/TypeScript fictício):

```console
$ agents-md suggest test/fixtures/node-ts-app
# AGENTS.md — loja-exemplo

<!-- Sugerido por agents-md-generator. Revise, corte o que não ajuda e complete os TODOs. -->

## Stack

- TypeScript (Node.js >=22, pnpm) — Express, Vitest

## Comandos

- Instalar: `pnpm install`
- Build: `pnpm run build`
- Testes: `pnpm test`
- Lint: `pnpm run lint`
- Formatação: `pnpm run format`
- Typecheck: `pnpm run typecheck`
- Executar: `pnpm run dev`

## Estrutura

- `openspec/` — specs e mudanças (OpenSpec)
- `src/` — código-fonte
- `test/` — testes

## Convenções

- Lint/format JS/TS: ESLint, Prettier.
- CI no GitHub Actions (`ci.yml`, `release.yml`): rode os mesmos checks localmente antes do push.
- Mudanças de comportamento seguem OpenSpec: proposta e spec delta em `openspec/changes/` antes do código; specs vigentes em `openspec/specs/`.

## Regras do domínio

<!-- TODO: invariantes e regras de negócio que o código não deixa óbvias. -->

## Nunca faça

<!-- TODO: ações proibidas (ex.: editar migrações já aplicadas, commitar segredos, pular testes). -->
```

**Dogfooding:** o [`AGENTS.md`](AGENTS.md) deste repositório foi gerado pela própria
ferramenta (`suggest . --write --claude`) e depois só os TODOs foram completados à mão —
compare os dois commits no histórico.

## Ecossistemas detectados

| Arquivo | O que vira |
|---|---|
| `package.json` + lockfile | stack JS/TS, scripts `build/test/lint/format/typecheck/check/dev`, ESLint/Prettier/Biome |
| `pyproject.toml` (+ `uv.lock`/`poetry.lock`) | stack Python, pytest, Ruff, Black, mypy via `uv run`/`poetry run` |
| `go.mod` | `go build/test ./...`, `golangci-lint` ou `go vet` |
| `Cargo.toml` | `cargo build/test/clippy/fmt` |
| `Makefile` | alvos conhecidos (`build`, `test`, `lint`, `fmt`, `check`…) |
| `.github/workflows/` | lista de workflows de CI |
| `openspec/` | convenção de spec-driven development |
| `git log` (últimos 50) | Conventional Commits se ≥ 60% dos assuntos seguem o formato |

## Desenvolvimento e testes

```bash
npm test            # vitest (TDD, fixtures em test/fixtures/)
npm run lint        # Biome
npm run typecheck   # tsc --noEmit
npm run build       # compila para dist/
```

Para adicionar um ecossistema: crie `src/detectors/<nome>.ts` implementando
`Detector` (`detect(ctx) => Finding | null`), registre em `src/detectors/index.ts`,
adicione uma fixture fictícia em `test/fixtures/` e o teste correspondente.

## Estrutura

```
src/
  bin.ts              # entrada do executável `agents-md`
  cli.ts              # parsing de argumentos e escrita segura em disco
  suggest.ts          # roda os detectores e chama o renderizador
  render.ts           # monta o AGENTS.md (seções fixas, limites de linhas)
  context.ts          # acesso ao repositório inspecionado (fs + git log)
  detectors/          # um arquivo por ecossistema/convenção
test/
  fixtures/           # repositórios fictícios (node, python, go, rust, make, polyglot…)
docs/adr/             # decisões de arquitetura
openspec/             # specs vivas e histórico de mudanças
```

## Documentação

- ADRs: [`docs/adr/`](docs/adr/README.md) — começando por
  [0001 — Escolha de stack](docs/adr/0001-escolha-de-stack.md).
- Specs (OpenSpec): [`openspec/specs/`](openspec/specs/) e mudanças arquivadas em
  [`openspec/changes/archive/`](openspec/changes/archive/).

## Roadmap

- [ ] Publicar no npm (`npx agents-md-generator`).
- [ ] Comando `check`: avisar quando o AGENTS.md existente ficou desatualizado ou longo demais.
- [ ] Saída em inglês (`--lang en`).
- [ ] Suporte a monorepos (workspaces pnpm/npm, `go.work`, Cargo workspaces com membros).
- [ ] Modo opcional com LLM para sugerir regras de domínio a partir do código (fora do caminho determinístico).

## Licença

[MIT](LICENSE) © 2026 Luiz Henrique de Jesus
