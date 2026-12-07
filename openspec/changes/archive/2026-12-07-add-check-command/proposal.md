# Proposal

## Why

Um `AGENTS.md` envelhece em silêncio: o projeto troca npm por pnpm, renomeia o script
de testes ou ganha um `docker-compose.yml`, e o agente continua recebendo comandos que
não funcionam mais. Hoje a ferramenta só sabe **sugerir** um arquivo novo; falta um
jeito de **verificar** o arquivo que já existe (e que foi editado por humanos) e falhar
no CI quando ele ficar para trás.

Além disso, a detecção cobre só Node, Python, Go, Rust e Make. Repositórios Java
(Maven/Gradle), PHP (Composer) e projetos com Docker/Compose ficam com a seção de
comandos vazia.

## What Changes

- Novo comando `agents-md check [caminho]` que compara o `AGENTS.md` existente com o
  que seria gerado e lista **problemas** (comandos ausentes, comandos de ferramentas
  que o repositório não usa mais, seções com conteúdo detectável ausentes) e
  **avisos** (pastas não mencionadas, TODOs pendentes, arquivo com 60 linhas ou mais).
- Código de saída `1` quando há problemas (ou não há `AGENTS.md`), `0` quando está em
  dia, `2` para uso inválido — pronto para ser um passo de CI.
- Novos detectores: Maven (`pom.xml`, `mvnw`), Gradle (`build.gradle[.kts]`,
  `gradlew`), PHP Composer (`composer.json`) e Docker (`Dockerfile`, Compose).
- Script `prepare` no `package.json` para que `npx github:LuizH12380/agents-md-generator`
  funcione sem publicar no npm.

## Capabilities

### New Capabilities
- `agents-md-check`: verificação de um `AGENTS.md` existente contra a sugestão atual.

### Modified Capabilities
- `agents-md-suggestion`: passa a detectar Java (Maven/Gradle), PHP (Composer) e Docker.

## Impact

- Código novo em `src/check.ts`, `src/detectors/{maven,gradle,composer,docker}.ts`;
  `render.ts` passa a expor a agregação dos achados para reuso pelo `check`.
- Fixtures novas em `test/fixtures/` (todas fictícias).
- Fora de escopo: diff textual linha a linha, correção automática (`--fix`), checagem
  de stack/versões, monorepos.
