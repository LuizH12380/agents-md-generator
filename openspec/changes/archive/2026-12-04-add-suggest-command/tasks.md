# Tasks

## 1. Base do projeto

- [x] 1.1 Configurar package.json (bin `agents-md`), TypeScript strict, vitest e Biome
- [x] 1.2 Configurar CI com lint, testes e `openspec validate --all --strict`

## 2. Detectores (TDD com fixtures)

- [x] 2.1 Detector Node (`package.json` + lockfile + TypeScript + linters) com fixture `node-ts-app`
- [x] 2.2 Detector Python (`pyproject.toml`, uv/poetry, pytest, ruff, mypy) com fixture `python-uv-app`
- [x] 2.3 Detector Go (`go.mod`, golangci-lint) com fixture `go-service`
- [x] 2.4 Detector Rust (`Cargo.toml`) com fixture `rust-cli`
- [x] 2.5 Detector Makefile (alvos conhecidos) com fixture `make-only`
- [x] 2.6 Detectores de GitHub Actions e OpenSpec
- [x] 2.7 Detector de Conventional Commits com `gitLog` falso e verificação do limiar de 60%
- [x] 2.8 Detector de estrutura de pastas (ignora ocultas e artefatos de build)

## 3. Renderização e CLI

- [x] 3.1 Renderizador com seções fixas, TODOs humanos e verificação de < 60 linhas
- [x] 3.2 Verificar determinismo: duas execuções na mesma fixture produzem saída idêntica
- [x] 3.3 Comando `suggest` imprimindo no stdout e erro de uso para caminho inválido
- [x] 3.4 `--write` sem sobrescrever, `--force` e `--claude`, verificados em diretório temporário

## 4. Dogfooding e documentação

- [x] 4.1 Rodar `agents-md suggest . --write --claude` no próprio repositório e commitar o resultado
- [x] 4.2 README em português com instalação, uso, estrutura e roadmap
