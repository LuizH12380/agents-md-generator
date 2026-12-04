# Tasks

## 1. Base do projeto

- [ ] 1.1 Configurar package.json (bin `agents-md`), TypeScript strict, vitest e Biome
- [ ] 1.2 Configurar CI com lint, testes e `openspec validate --all --strict`

## 2. Detectores (TDD com fixtures)

- [ ] 2.1 Detector Node (`package.json` + lockfile + TypeScript + linters) com fixture `node-ts-app`
- [ ] 2.2 Detector Python (`pyproject.toml`, uv/poetry, pytest, ruff, mypy) com fixture `python-uv-app`
- [ ] 2.3 Detector Go (`go.mod`, golangci-lint) com fixture `go-service`
- [ ] 2.4 Detector Rust (`Cargo.toml`) com fixture `rust-cli`
- [ ] 2.5 Detector Makefile (alvos conhecidos) com fixture `make-only`
- [ ] 2.6 Detectores de GitHub Actions e OpenSpec
- [ ] 2.7 Detector de Conventional Commits com `gitLog` falso e verificação do limiar de 60%
- [ ] 2.8 Detector de estrutura de pastas (ignora ocultas e artefatos de build)

## 3. Renderização e CLI

- [ ] 3.1 Renderizador com seções fixas, TODOs humanos e verificação de < 60 linhas
- [ ] 3.2 Verificar determinismo: duas execuções na mesma fixture produzem saída idêntica
- [ ] 3.3 Comando `suggest` imprimindo no stdout e erro de uso para caminho inválido
- [ ] 3.4 `--write` sem sobrescrever, `--force` e `--claude`, verificados em diretório temporário

## 4. Dogfooding e documentação

- [ ] 4.1 Rodar `agents-md suggest . --write --claude` no próprio repositório e commitar o resultado
- [ ] 4.2 README em português com instalação, uso, estrutura e roadmap
