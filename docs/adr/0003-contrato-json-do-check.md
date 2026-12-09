# ADR 0003 — Contrato JSON do `check`

- Status: Aceito
- Data: 2026-12-09

## Contexto

O `check --json` existe para que outras ferramentas (bots de PR, anotações no CI,
dashboards) consumam o resultado sem fazer parsing do relatório em português. Se o
formato mudar sem aviso, essas integrações quebram em silêncio. Ao mesmo tempo, as
mensagens humanas precisam continuar livres para melhorar.

## Decisão

- O objeto tem `schemaVersion` (inteiro, começa em `1`). Dentro da mesma versão,
  campos só são **acrescentados**; remover, renomear ou mudar o tipo/semântica de um
  campo exige `schemaVersion: 2`.
- `message` é texto para humanos e **não** faz parte do contrato. Cada `kind` tem
  campos estruturados próprios (`command`, `label`, `section`, `path`, `lines`…), e
  é neles que os consumidores devem se apoiar.
- Rótulos e seções usam ids estáveis em inglês (`test`, `commands`), independentes
  do idioma do `AGENTS.md` e da interface.
- O JSON traz `status` e `exitCode` já calculados (inclusive com `--strict`), para o
  consumidor não reimplementar a regra.
- Com `AGENTS.md` ausente, ainda sai JSON (`status: "missing"`). Uso inválido (exit 2)
  não produz JSON: o stdout fica vazio e o erro vai para o stderr.
- Sem campos dependentes de ambiente que atrapalhem comparar saídas (sem data/hora;
  o único caminho é o `target` informado na linha de comando).
- O contrato está documentado em [`docs/check-json.md`](../check-json.md) e coberto por
  testes que fixam a lista de chaves.

## Alternativas consideradas

- **Serializar o `CheckReport` interno como está**: zero esforço, mas acopla o
  contrato público a refatorações internas.
- **JSON Schema formal + validador**: preciso, porém exige dependência de runtime ou
  de desenvolvimento só para isso (ver ADR 0001); a documentação em markdown e testes
  de forma bastam por ora.
- **SARIF**: padrão para análise estática, mas verboso e pensado para achados em
  linhas de código, não para um arquivo de contexto.

## Consequências

- Integrações podem fixar `schemaVersion: 1` e ignorar campos desconhecidos.
- Novos `kind`s podem surgir na mesma versão; consumidores devem tratar `kind`
  desconhecido de forma genérica (usando `severity`).
