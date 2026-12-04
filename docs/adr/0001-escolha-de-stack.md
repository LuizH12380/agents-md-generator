# ADR 0001 — Escolha de stack

- Status: Aceito
- Data: 2026-12-04

## Contexto

O `agents-md-generator` é uma CLI que inspeciona um repositório local e sugere um
`AGENTS.md` enxuto. Precisa rodar com zero atrito (`npx`), ser determinística
(mesma entrada, mesma saída), não depender de rede nem de LLM e permitir adicionar
novos detectores de ecossistema (Node, Python, Go, Rust, Make, CI, OpenSpec) sem
mexer no núcleo.

## Decisão

- **TypeScript (strict, ESM) em Node 22**, compilado com `tsc` para `dist/`.
- Distribuição como pacote npm com bin `agents-md` (uso via `npx agents-md`).
- **Zero dependências de runtime**: argumentos com `node:util` `parseArgs`, arquivos
  com `node:fs`, `git log` via `node:child_process` (opcional, falha silenciosa).
- Parsing de TOML (pyproject/Cargo) por leitura mínima baseada em seções/linhas, só
  das chaves necessárias, em vez de um parser completo.
- **vitest** para testes; **Biome** para lint e formatação (uma ferramenta só, rápida).
- **Detectores plugáveis**: cada detector é uma função pura `(ctx) => Finding | null`
  registrada numa lista; o renderizador agrega os achados em ordem fixa.
- Fixtures de repositórios fictícios em `test/fixtures/`.

## Alternativas consideradas

- **Python + Typer**: bom para scripts, mas `npx` dá distribuição mais simples para o
  público-alvo (repositórios com agentes de código, majoritariamente JS/TS).
- **Go**: binário único, porém sobe a barreira de contribuição para um projeto pequeno.
- **ESLint + Prettier**: mais plugins, mas duas ferramentas e mais dependências.
- **commander/yargs**: desnecessário para um único subcomando; `parseArgs` basta.
- **Parser TOML completo (`smol-toml`)**: correto, mas adiciona dependência para ler
  duas ou três chaves. Pode ser revisto se a leitura mínima se mostrar frágil.
- **Gerar com LLM**: fora de escopo nesta versão (não determinístico, exige rede e
  chave); fica no roadmap como modo opcional.

## Consequências

- Instalação leve e saída reprodutível, fácil de testar com snapshots/fixtures.
- O parser TOML mínimo cobre só casos comuns; arquivos exóticos podem não ser lidos.
- Novos ecossistemas entram como um arquivo em `src/detectors/` + fixture + teste.
