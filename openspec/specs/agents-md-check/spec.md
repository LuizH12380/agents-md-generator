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
