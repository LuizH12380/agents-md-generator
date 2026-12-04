# Design

## Context

Ver proposal.md (Why). A ferramenta é uma CLI Node 22 sem dependências de runtime
(ver `docs/adr/0001-escolha-de-stack.md`).

## Goals / Non-Goals

**Goals:**
- Saída curta (< 60 linhas) e determinística para o mesmo repositório.
- Adicionar um ecossistema novo = um arquivo de detector + fixture + teste.
- Nunca destruir um `AGENTS.md`/`CLAUDE.md` existente sem pedido explícito.

**Non-Goals:**
- Chamar LLM, resumir o código ou inferir regras de negócio.
- Suportar todas as variações de TOML/Makefile.

## Decisions

- **Contrato do detector**: `detect(ctx: RepoContext) => Finding | null`, onde
  `Finding = { stack?, commands?, conventions? }`. `RepoContext` expõe leitura de
  arquivos relativa à raiz e `gitLog()` injetável — testes passam um log falso em vez
  de criar repositórios git dentro das fixtures.
- **Ordem fixa**: detectores rodam numa lista estática; comandos são ordenados por
  rótulo (Instalar, Build, Testes, Lint, Formatação, Typecheck) e deduplicados pelo
  texto do comando. Nada depende de ordem de `readdir` sem ordenação explícita.
- **Limites por seção** (stack ≤ 6, comandos ≤ 10, pastas ≤ 10, convenções ≤ 8)
  garantem o teto de linhas mesmo em repositórios grandes.
- **Conventional Commits**: considerados adotados quando ≥ 60% dos últimos 50 assuntos
  de commit casam com `tipo(escopo)?!?: descrição`, com pelo menos 5 commits.
- **Gerenciador de pacotes Node** inferido pelo lockfile (pnpm > yarn > bun > npm).
- **CLI testável**: `run(argv, io)` retorna o código de saída; `bin.ts` só liga ao
  `process`. Códigos: 0 sucesso, 1 arquivo já existe, 2 uso inválido.
- **CLAUDE.md** contém só `@AGENTS.md` (sintaxe de import do Claude Code), evitando
  duas fontes de verdade.

## Risks / Trade-offs

- [Leitura de TOML mínima pode falhar em arquivos atípicos] → detector retorna o que
  conseguiu ler; nunca lança erro para o usuário.
- [Heurística de Conventional Commits pode errar em históricos curtos] → exige mínimo
  de 5 commits antes de afirmar a convenção.
