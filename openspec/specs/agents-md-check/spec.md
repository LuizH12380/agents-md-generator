# agents-md-check Specification

## Purpose

Verificar, de forma semântica e tolerante a edição humana, se o `AGENTS.md` existente
de um repositório ainda corresponde ao que os detectores encontram, para que o CI
falhe quando comandos ou seções ficarem desatualizados.

## Requirements

### Requirement: Verificar AGENTS.md existente
The `agents-md check <path>` command SHALL compare the existing AGENTS.md at the repository root with the current suggestion, print a report and MUST NOT modify any file. It SHALL exit with code 0 when no problems are found, 1 when there are problems or AGENTS.md does not exist, and 2 on invalid usage.

#### Scenario: Arquivo em dia
- **WHEN** o AGENTS.md foi gerado pelo `suggest` e o repositório não mudou
- **THEN** o relatório diz que o AGENTS.md está em dia e o código de saída é 0

#### Scenario: AGENTS.md inexistente
- **WHEN** o usuário executa `agents-md check <repo>` e o repo não tem AGENTS.md
- **THEN** uma mensagem sugere rodar `agents-md suggest --write` e o código de saída é 1

#### Scenario: Caminho inexistente
- **WHEN** o usuário executa `agents-md check ./nao-existe`
- **THEN** uma mensagem de erro é escrita no stderr e o código de saída é 2

### Requirement: Apontar comandos desatualizados
The check SHALL report as a problem every detected command that does not appear between backticks anywhere in AGENTS.md, and every backticked command in the `## Comandos` section whose tool is a known build tool not used by any detected command.

#### Scenario: Troca de gerenciador de pacotes
- **WHEN** o AGENTS.md lista `npm test` e o repositório agora tem `pnpm-lock.yaml`
- **THEN** o relatório aponta `pnpm test` como comando ausente e `npm test` como obsoleto
- **THEN** o código de saída é 1

#### Scenario: Comando extra da mesma ferramenta
- **WHEN** o humano acrescentou `pnpm run e2e` à seção de comandos de um repositório pnpm
- **THEN** esse comando não é apontado como obsoleto

### Requirement: Apontar seções ausentes
The check SHALL report as a problem any `## ` section that would have detected content in the current suggestion but is missing from AGENTS.md, and MUST NOT require sections that would only contain TODO placeholders.

#### Scenario: Seção de comandos removida
- **WHEN** o AGENTS.md não tem `## Comandos` e o repositório tem comandos detectáveis
- **THEN** o relatório aponta a seção ausente e o código de saída é 1

#### Scenario: Seções humanas removidas
- **WHEN** o AGENTS.md não tem "Regras do domínio" nem "Nunca faça"
- **THEN** isso não é apontado como problema

### Requirement: Avisos que não falham o CI
The check SHALL emit warnings, without changing the exit code, for detected top-level folders not mentioned as `` `folder/` ``, for pending `<!-- TODO` comments and for files with 60 lines or more.

#### Scenario: TODO pendente
- **WHEN** o AGENTS.md está com os comandos em dia mas mantém um `<!-- TODO`
- **THEN** o relatório traz um aviso de TODO pendente e o código de saída é 0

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
