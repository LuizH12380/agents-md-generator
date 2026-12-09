# agents-md-suggestion Specification

## Purpose

Sugerir, a partir de um repositório local, um `AGENTS.md` enxuto que contenha apenas o
que um agente de código não descobre sozinho de forma barata.

## Requirements

### Requirement: Sugerir AGENTS.md no stdout
The `agents-md suggest <path>` command SHALL print a suggested AGENTS.md to standard output and MUST NOT create or modify any file when `--write` is not given.

#### Scenario: Sugestão para um repositório Node com TypeScript
- **WHEN** o usuário executa `agents-md suggest test/fixtures/node-ts-app`
- **THEN** o stdout contém o comando de testes `pnpm test` e a stack "TypeScript"
- **THEN** o código de saída é 0 e nenhum arquivo é criado na fixture

#### Scenario: Caminho inexistente
- **WHEN** o usuário executa `agents-md suggest ./nao-existe`
- **THEN** uma mensagem de erro é escrita no stderr e o código de saída é 2

### Requirement: Detectar comandos de build, teste e lint
The generator SHALL detect build, test and lint commands from `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `Makefile`, `pom.xml`, `build.gradle`/`build.gradle.kts`, `composer.json` and Docker files (`Dockerfile`, `compose.yaml`, `docker-compose.yml`), using the package manager implied by the lockfile when one exists and the build tool wrapper (`mvnw`, `gradlew`) when it exists.

#### Scenario: Projeto Python com uv
- **WHEN** o repositório tem `pyproject.toml` com `[tool.pytest.ini_options]`, `[tool.ruff]` e um `uv.lock`
- **THEN** a seção de comandos lista `uv run pytest` e `uv run ruff check .`

#### Scenario: Projeto Go
- **WHEN** o repositório tem `go.mod`
- **THEN** a seção de comandos lista `go build ./...` e `go test ./...`

#### Scenario: Alvos de Makefile
- **WHEN** o repositório tem um `Makefile` com os alvos `build`, `test` e `lint`
- **THEN** a seção de comandos lista `make build`, `make test` e `make lint`

#### Scenario: Projeto Maven com wrapper
- **WHEN** o repositório tem `pom.xml` e `mvnw`
- **THEN** a seção de comandos lista `./mvnw test` e `./mvnw verify`

#### Scenario: Projeto Gradle com Kotlin DSL
- **WHEN** o repositório tem `build.gradle.kts` e `gradlew`
- **THEN** a seção de comandos lista `./gradlew test` e `./gradlew check`

#### Scenario: Projeto PHP com Composer
- **WHEN** o repositório tem `composer.json` com o script `test`
- **THEN** a seção de comandos lista `composer install` e `composer test`

#### Scenario: Projeto com Docker Compose
- **WHEN** o repositório tem `compose.yaml` com os serviços `api` e `db`
- **THEN** a seção de comandos lista `docker compose up --build` e as convenções citam os serviços `api` e `db`

### Requirement: Detectar convenções
The generator SHALL report detectable conventions: Conventional Commits when at least 60% of the last 50 commit subjects (minimum 5 commits) match the format, configured linters and formatters, GitHub Actions workflows and the presence of an `openspec/` directory.

#### Scenario: Histórico em Conventional Commits
- **WHEN** 9 de 10 assuntos de commit seguem o formato `tipo: descrição`
- **THEN** a seção de convenções menciona Conventional Commits

#### Scenario: Histórico sem padrão
- **WHEN** apenas 2 de 10 assuntos de commit seguem o formato
- **THEN** a seção de convenções não menciona Conventional Commits

#### Scenario: Repositório com OpenSpec e workflows
- **WHEN** o repositório tem `openspec/` e `.github/workflows/ci.yml`
- **THEN** a seção de convenções menciona OpenSpec e o workflow `ci.yml`

### Requirement: Saída enxuta com TODOs humanos
The generated AGENTS.md MUST have fewer than 60 lines and SHALL include TODO sections for domain rules and for things the agent must never do.

#### Scenario: Limite de linhas em repositório com vários ecossistemas
- **WHEN** a sugestão é gerada para um repositório com Node, Python, Go, Rust e Makefile ao mesmo tempo
- **THEN** a saída tem menos de 60 linhas

#### Scenario: Seções para o humano completar
- **WHEN** qualquer sugestão é gerada
- **THEN** a saída contém as seções "Regras do domínio" e "Nunca faça" marcadas com TODO

### Requirement: Geração determinística
The generator SHALL produce byte-identical output for the same repository contents and MUST NOT perform network calls.

#### Scenario: Duas execuções seguidas
- **WHEN** a sugestão é gerada duas vezes para a mesma fixture
- **THEN** as duas saídas são idênticas

### Requirement: Escrita segura em disco
With `--write` the command SHALL create AGENTS.md at the repository root only if it does not exist, and MUST NOT overwrite an existing file unless `--force` is given. With `--claude` it SHALL also create a CLAUDE.md whose content only imports AGENTS.md, following the same overwrite rules.

#### Scenario: Gravar quando não existe
- **WHEN** o usuário executa `agents-md suggest <repo> --write` e o repo não tem AGENTS.md
- **THEN** o arquivo AGENTS.md é criado com a sugestão e o código de saída é 0

#### Scenario: Recusar sobrescrita
- **WHEN** o usuário executa `agents-md suggest <repo> --write` e o repo já tem AGENTS.md
- **THEN** o arquivo existente permanece inalterado e o código de saída é 1

#### Scenario: Sobrescrever com --force
- **WHEN** o usuário executa `agents-md suggest <repo> --write --force` e o repo já tem AGENTS.md
- **THEN** o arquivo é substituído pela sugestão e o código de saída é 0

#### Scenario: CLAUDE.md que importa o AGENTS.md
- **WHEN** o usuário executa `agents-md suggest <repo> --write --claude`
- **THEN** é criado um CLAUDE.md cujo conteúdo é a linha `@AGENTS.md`

### Requirement: Idioma do AGENTS.md gerado
The `agents-md suggest <path>` command SHALL accept `--lang pt` (default) or `--lang en` and render section titles, command labels, TODO placeholders, conventions and folder descriptions in the chosen language. Commands, paths and tool names MUST stay unchanged. Any other value SHALL be rejected with exit code 2.

#### Scenario: Sugestão em inglês
- **WHEN** o usuário executa `agents-md suggest test/fixtures/node-ts-app --lang en`
- **THEN** a saída contém as seções "Commands", "Domain rules" e "Never do", o rótulo "Test" com `pnpm test` e não contém "Comandos"
- **THEN** a saída tem menos de 60 linhas

#### Scenario: Português continua o padrão
- **WHEN** o usuário executa `agents-md suggest <repo>` sem `--lang`
- **THEN** a saída é idêntica à de `agents-md suggest <repo> --lang pt`

#### Scenario: Idioma não suportado
- **WHEN** o usuário executa `agents-md suggest <repo> --lang fr`
- **THEN** uma mensagem de erro listando `pt` e `en` é escrita no stderr e o código de saída é 2
