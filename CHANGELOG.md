# Changelog

Todas as mudanças relevantes deste projeto ficam documentadas aqui.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o
projeto adota [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [0.3.0] - 2026-12-09

### Adicionado

- `agents-md check --json`: saída estruturada com contrato estável e versionado
  (`schemaVersion: 1`), com `status`, `exitCode`, contagens e itens com `kind`,
  `severity` e campos próprios (`command`, `label`, `section`, `path`, `lines`…).
  AGENTS.md ausente também produz JSON (`status: "missing"`). Contrato em
  `docs/check-json.md`; decisão no ADR 0003.
- `agents-md check --strict`: avisos também resultam em código de saída `1`.
- `agents-md suggest --lang en`: gera o `AGENTS.md` em inglês (títulos, rótulos de
  comando, TODOs, convenções e descrições de pastas). `pt` continua o padrão; valor
  não suportado sai com código `2`. Decisão no ADR 0004.
- O `check` reconhece títulos de seção em inglês (`Commands`, `Structure`…).
- CI roda `check . --strict` no próprio repositório e valida `--lang en` e `--json`.

### Alterado

- Itens do relatório do `check` ganharam `severity` e campos estruturados (API
  TypeScript `Issue` passa a ser uma união discriminada por `kind`).
- Detectores devolvem textos com prosa como `{ pt, en }`; `suggest(ctx, opts)` recebe
  `{ lang, detectors }` em vez da lista de detectores como segundo argumento.
- A saída em português do `suggest` é idêntica à da 0.2.0.

## [0.2.0] - 2026-12-07

### Adicionado

- Comando `agents-md check [caminho]`: compara o `AGENTS.md` existente com os achados
  atuais e aponta comandos ausentes, comandos de ferramentas que o repositório não usa
  mais e seções removidas (exit `1`), além de avisos para pastas não mencionadas,
  TODOs pendentes e arquivos com 60 linhas ou mais (exit `0`). Ver ADR 0002.
- Detector Maven (`pom.xml`, wrapper `mvnw`, versão do Java, Checkstyle, Spotless,
  Spring Boot).
- Detector Gradle (`build.gradle`/`build.gradle.kts`, wrapper `gradlew`, Kotlin,
  JDK da toolchain, Spotless, Spring Boot).
- Detector PHP Composer (`composer.json`, scripts, PHPUnit/Pest, PHPStan,
  PHP-CS-Fixer/Pint, Laravel/Symfony).
- Detector Docker (`Dockerfile`, `compose.yaml`/`docker-compose.yml` e serviços do
  Compose).
- Script `prepare` para rodar sem publicar no npm:
  `npx github:LuizH12380/agents-md-generator`.
- CI roda `agents-md check .` no próprio repositório (dogfooding).
- `CHANGELOG.md`, `SECURITY.md`, Dependabot e templates de issue/PR.

### Alterado

- `render.ts` expõe `aggregate()` para que `suggest` e `check` usem a mesma agregação
  dos detectores.

## [0.1.0] - 2026-12-04

### Adicionado

- Comando `agents-md suggest [caminho]` que imprime um `AGENTS.md` enxuto (menos de 60
  linhas) com stack, comandos, estrutura, convenções e TODOs humanos.
- Opções `--write`, `--force` e `--claude` (gera `CLAUDE.md` com `@AGENTS.md`).
- Detectores para Node (npm/pnpm/yarn/bun), Python (uv/Poetry/pip), Go, Rust,
  Makefile, GitHub Actions, OpenSpec, Conventional Commits e estrutura de pastas.
- ADR 0001 (escolha de stack), specs OpenSpec e CI com lint, testes e validação.

[Não lançado]: https://github.com/LuizH12380/agents-md-generator/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/LuizH12380/agents-md-generator/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/LuizH12380/agents-md-generator/compare/3801649...v0.2.0
[0.1.0]: https://github.com/LuizH12380/agents-md-generator/commit/3801649
