# agents-md-generator

[![CI](https://github.com/LuizH12380/agents-md-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/LuizH12380/agents-md-generator/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/LuizH12380/agents-md-generator)](https://github.com/LuizH12380/agents-md-generator/releases)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)
[![Node.js >= 22](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.json)

CLI que lê um repositório local e sugere um **`AGENTS.md` enxuto** — e, se você quiser,
um `CLAUDE.md` que só importa o `AGENTS.md`. Com `agents-md check`, avisa no CI quando
o `AGENTS.md` que já existe ficou para trás — em texto ou JSON, e em português ou inglês.

## Destaques

- **`suggest`**: gera um `AGENTS.md` com menos de 60 linhas, só com o que o agente não
  descobre sozinho de forma barata (comandos exatos, stack, estrutura, convenções).
- **`check`**: compara o arquivo existente com o repositório e sai com código `1`
  quando há comandos ausentes/obsoletos ou seções faltando — pronto para virar passo de CI.
  Com `--json`, saída estruturada e estável para integrar com outras ferramentas; com
  `--strict`, avisos também falham.
- **`--lang en`**: gera o `AGENTS.md` em inglês (português continua o padrão).
- **13 detectores plugáveis**: Node, Python, Go, Rust, Java (Maven e Gradle), PHP
  (Composer), Docker/Compose, Makefile, GitHub Actions, OpenSpec, Conventional Commits
  e estrutura de pastas.
- **Determinístico e sem dependências de runtime**: sem rede, sem LLM, mesma entrada →
  mesma saída.
- Feito com **spec-driven development** (OpenSpec), **TDD** e **ADRs**.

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

Requer Node.js 22+ (com o npm que acompanha o Node, 10+).

### Rodar direto do GitHub, sem instalar

O pacote **não** está publicado no npm; o `npx` consegue rodar direto do repositório
(ele clona, instala as dependências de desenvolvimento e compila via script `prepare`):

```bash
npx github:LuizH12380/agents-md-generator suggest .
npx github:LuizH12380/agents-md-generator check .
```

A primeira execução demora um pouco por causa da compilação; depois fica em cache.
Testado com npm 10 (o que acompanha o Node 22). O npm 9.2 empacotado por algumas
distribuições Linux falha nesse fluxo com `could not determine executable to run`;
nesse caso, atualize o npm ou use a instalação a partir do código-fonte.
Para fixar uma versão, use a tag: `npx github:LuizH12380/agents-md-generator#v0.3.0 check .`.

### A partir do código-fonte

```bash
git clone https://github.com/LuizH12380/agents-md-generator.git
cd agents-md-generator
npm ci              # também compila para dist/ (script prepare)
npm link            # opcional: deixa o comando `agents-md` no PATH
```

## Uso

```bash
agents-md suggest <caminho>                    # imprime a sugestão no stdout
agents-md suggest <caminho> --write            # grava AGENTS.md se não existir
agents-md suggest <caminho> --write --force    # sobrescreve
agents-md suggest <caminho> --write --claude   # grava também CLAUDE.md com "@AGENTS.md"
agents-md suggest <caminho> --lang en          # AGENTS.md em inglês (padrão: pt)
agents-md check <caminho>                      # confere o AGENTS.md existente
agents-md check <caminho> --strict             # avisos também saem com código 1
agents-md check <caminho> --json               # resultado em JSON estável (schemaVersion 1)
```

Códigos de saída:

| Código | `suggest` | `check` |
|---|---|---|
| `0` | sucesso | AGENTS.md em dia (pode haver avisos, exceto com `--strict`) |
| `1` | arquivo já existe (nada foi gravado) | AGENTS.md desatualizado ou inexistente; com `--strict`, também se houver avisos |
| `2` | uso inválido (ex.: `--lang fr`) | uso inválido |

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
compare os dois commits no histórico. O CI roda `agents-md check .` neste repositório.

### Exemplo real do `check`

O `AGENTS.md` de um serviço Go foi gerado quando o projeto ainda usava `go vet`.
Depois o time adotou `golangci-lint` (`.golangci.yml`) e um `compose.yaml`:

```console
$ agents-md check go-service
AGENTS.md desatualizado: 2 problema(s), 3 aviso(s).

Problemas:
  - comando ausente (Lint): `golangci-lint run`
  - comando ausente (Executar): `docker compose up --build`

Avisos:
  - TODO pendente em "Convenções"
  - TODO pendente em "Regras do domínio"
  - TODO pendente em "Nunca faça"

Veja a sugestão atual com: agents-md suggest go-service
$ echo $?
1
```

O que o `check` considera (detalhes e alternativas no
[ADR 0002](docs/adr/0002-check-semantico.md)):

- **Problemas** (exit `1`): comando detectado que não aparece entre crases em nenhum
  lugar do arquivo; comando na seção "Comandos" de uma ferramenta que o repositório não
  usa mais (ex.: `npm test` depois de migrar para pnpm); seção com conteúdo detectável
  (Stack, Comandos, Estrutura, Convenções) removida.
- **Avisos** (exit `0`): pasta de primeiro nível não mencionada, `<!-- TODO` pendente,
  arquivo com 60 linhas ou mais.
- Texto livre, reordenação e comandos extras da mesma ferramenta (`pnpm run e2e`) são
  tolerados — não é um diff textual.

### `check --json` e `--strict`

Para integrar com outras ferramentas (bot de PR, anotações no CI), use `--json`. O
contrato é versionado (`schemaVersion`), cada item traz campos estruturados além da
mensagem, e está documentado em [`docs/check-json.md`](docs/check-json.md)
(decisão no [ADR 0003](docs/adr/0003-contrato-json-do-check.md)):

```console
$ agents-md check go-service --json --strict
{
  "schemaVersion": 1,
  "target": "go-service",
  "file": "AGENTS.md",
  "status": "outdated",
  "strict": true,
  "exitCode": 1,
  "summary": {
    "problems": 1,
    "warnings": 3
  },
  "problems": [
    {
      "kind": "missing-command",
      "severity": "problem",
      "message": "comando ausente (Lint): `golangci-lint run`",
      "label": "lint",
      "command": "golangci-lint run"
    }
  ],
  "warnings": [
    {
      "kind": "todo",
      "severity": "warning",
      "message": "TODO pendente em \"Convenções\"",
      "title": "Convenções"
    },
    …
  ]
}
```

Com `--strict`, um arquivo sem problemas mas com avisos (TODO pendente, pasta não
mencionada, 60 linhas ou mais) também sai com código `1` — útil depois que o time já
curou o `AGENTS.md`. Este repositório roda `agents-md check . --strict` no próprio CI.

### AGENTS.md em inglês

`--lang en` traduz títulos de seção, rótulos de comando, TODOs, convenções e descrições
de pastas; comandos, caminhos e nomes de ferramentas não mudam. O `check` reconhece os
títulos nos dois idiomas (ver [ADR 0004](docs/adr/0004-idiomas-do-agents-md.md)).

```console
$ agents-md suggest test/fixtures/go-service --lang en
# AGENTS.md — go-service

<!-- Suggested by agents-md-generator. Review it, cut what does not help and fill in the TODOs. -->

## Stack

- Go 1.23 (module `example.com/go-service`)

## Commands

- Build: `go build ./...`
- Test: `go test ./...`
- Lint: `golangci-lint run`

## Structure

- `cmd/` — entry points (binaries)
- `internal/` — internal packages

## Conventions

<!-- TODO: code, commit and review standards the agent must follow. -->

## Domain rules

<!-- TODO: invariants and business rules that the code does not make obvious. -->

## Never do

<!-- TODO: forbidden actions (e.g. editing applied migrations, committing secrets, skipping tests). -->
```

### No CI do seu projeto

```yaml
# .github/workflows/agents-md.yml
name: AGENTS.md
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 22
      - run: npx --yes github:LuizH12380/agents-md-generator#v0.3.0 check . --strict
```

## Ecossistemas detectados

| Arquivo | O que vira |
|---|---|
| `package.json` + lockfile | stack JS/TS, scripts `build/test/lint/format/typecheck/check/dev`, ESLint/Prettier/Biome |
| `pyproject.toml` (+ `uv.lock`/`poetry.lock`) | stack Python, pytest, Ruff, Black, mypy via `uv run`/`poetry run` |
| `go.mod` | `go build/test ./...`, `golangci-lint` ou `go vet` |
| `Cargo.toml` | `cargo build/test/clippy/fmt` |
| `pom.xml` (+ `mvnw`) | Java + versão, `package/test/verify`, Checkstyle, Spotless, `spring-boot:run` |
| `build.gradle[.kts]` (+ `gradlew`) | Java/Kotlin, JDK da toolchain, `assemble/test/check`, Spotless, `bootRun` |
| `composer.json` | PHP + versão, Laravel/Symfony, scripts do Composer, PHPUnit/Pest, PHPStan, PHP-CS-Fixer/Pint |
| `Dockerfile`, `compose.yaml`/`docker-compose.yml` | `docker compose up --build` (ou `docker build`), serviços do Compose |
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
adicione uma fixture fictícia em `test/fixtures/` e o teste correspondente. Textos com
prosa (convenções, descrições) são `{ pt, en }`; textos neutros podem ser `string`.

## Arquitetura

```mermaid
flowchart LR
    CLI["cli.ts<br/>suggest --lang | check --json --strict"] --> CTX["context.ts<br/>fs + git log"]
    CTX --> DET["detectors/*<br/>(ctx) => Finding | null"]
    DET --> AGG["render.ts<br/>aggregate()"]
    AGG --> REN["render()<br/>AGENTS.md &lt; 60 linhas (pt/en)"]
    I18N["i18n.ts<br/>títulos, rótulos, TODOs"] --> REN
    AGG --> CHK["check.ts<br/>compara com o AGENTS.md existente"]
    REN --> OUT1["stdout / --write"]
    CHK --> OUT2["relatório ou JSON + exit code"]
```

Os dois comandos usam a mesma agregação dos detectores: um detector novo melhora o
`suggest` e o `check` ao mesmo tempo.

## Estrutura

```
src/
  bin.ts              # entrada do executável `agents-md`
  cli.ts              # parsing de argumentos e escrita segura em disco
  suggest.ts          # roda os detectores e chama o renderizador
  check.ts            # compara um AGENTS.md existente com os achados atuais (+ JSON)
  i18n.ts             # idiomas (pt/en): títulos, rótulos de comando, TODOs
  render.ts           # agrega os achados e monta o AGENTS.md (seções fixas, limites)
  context.ts          # acesso ao repositório inspecionado (fs + git log)
  detectors/          # um arquivo por ecossistema/convenção
test/
  fixtures/           # repositórios fictícios (node, python, go, rust, java, php, docker…)
docs/adr/             # decisões de arquitetura
openspec/             # specs vivas e histórico de mudanças
```

## Documentação

- ADRs: [`docs/adr/`](docs/adr/README.md) — começando por
  [0001 — Escolha de stack](docs/adr/0001-escolha-de-stack.md),
  [0002 — `check` semântico](docs/adr/0002-check-semantico.md),
  [0003 — Contrato JSON do `check`](docs/adr/0003-contrato-json-do-check.md) e
  [0004 — Idiomas do AGENTS.md](docs/adr/0004-idiomas-do-agents-md.md).
- Contrato do `check --json`: [`docs/check-json.md`](docs/check-json.md).
- Histórico de versões: [`CHANGELOG.md`](CHANGELOG.md).
- Specs (OpenSpec): [`openspec/specs/`](openspec/specs/) e mudanças arquivadas em
  [`openspec/changes/archive/`](openspec/changes/archive/).

## Roadmap

- [x] Comando `check` para CI (v0.2.0).
- [x] Java (Maven/Gradle), PHP (Composer) e Docker/Compose (v0.2.0).
- [x] `check --json` para integrar com outras ferramentas e `--strict` para falhar também com avisos (v0.3.0).
- [x] Saída em inglês (`--lang en`) (v0.3.0).
- [ ] Publicar no npm (`npx agents-md-generator`).
- [ ] Suporte a monorepos (workspaces pnpm/npm, `go.work`, Cargo workspaces, multi-módulo Maven/Gradle).
- [ ] Modo opcional com LLM para sugerir regras de domínio a partir do código (fora do caminho determinístico).

## Licença

[MIT](LICENSE) © 2026 Luiz Henrique de Jesus
