## ADDED Requirements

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
