## ADDED Requirements

### Requirement: Saída JSON estável
With `--json` the `agents-md check <path>` command SHALL print to standard output a single JSON object with `schemaVersion` (integer, currently 1), `status` (`ok`, `warnings`, `outdated` or `missing`), `exitCode`, `strict`, `summary`, `problems` and `warnings`. Each issue SHALL have `kind`, `severity` and `message` plus structured fields specific to its kind, and fields MUST NOT be removed or renamed within the same `schemaVersion`.

#### Scenario: Comando desatualizado em JSON
- **WHEN** o usuário executa `agents-md check <repo> --json` e o AGENTS.md lista `go vet ./...` mas o repositório usa `golangci-lint`
- **THEN** o stdout é um JSON válido com `status` igual a `outdated` e um problema `missing-command` com `command` igual a `golangci-lint run` e `label` igual a `lint`
- **THEN** o código de saída é 1

#### Scenario: AGENTS.md ausente em JSON
- **WHEN** o usuário executa `agents-md check <repo> --json` e o repo não tem AGENTS.md
- **THEN** o stdout é um JSON com `status` igual a `missing` e um problema `missing-file`
- **THEN** o código de saída é 1

#### Scenario: Uso inválido com --json
- **WHEN** o usuário executa `agents-md check ./nao-existe --json`
- **THEN** a mensagem de erro vai para o stderr, o stdout fica vazio e o código de saída é 2

### Requirement: Modo estrito
With `--strict` the check SHALL exit with code 1 when there are warnings, even if there are no problems. Without `--strict` warnings MUST NOT change the exit code.

#### Scenario: Só avisos com --strict
- **WHEN** o AGENTS.md está com os comandos em dia mas mantém um `<!-- TODO` e o usuário passa `--strict`
- **THEN** o código de saída é 1 e o relatório explica que os avisos falham no modo estrito

#### Scenario: Arquivo limpo com --strict
- **WHEN** o AGENTS.md não tem problemas nem avisos e o usuário passa `--strict`
- **THEN** o código de saída é 0

### Requirement: Títulos de seção em inglês
The check SHALL recognize section titles in both supported languages (`Comandos`/`Commands`, `Estrutura`/`Structure`, `Convenções`/`Conventions`, `Stack`) when looking for missing sections and stale commands.

#### Scenario: AGENTS.md gerado em inglês
- **WHEN** o AGENTS.md foi gerado com `agents-md suggest <repo> --lang en` e o repositório não mudou
- **THEN** o check não aponta problemas e o código de saída é 0
