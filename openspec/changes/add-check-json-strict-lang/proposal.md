# Proposal

## Why

O `check` só produz um relatório para humanos: quem quiser integrar o resultado em
outra ferramenta (bot de PR, dashboard, anotação no CI) precisa fazer parsing de texto
em português, que pode mudar a qualquer versão. Além disso, avisos (TODO pendente,
pasta não mencionada, arquivo longo) nunca falham o CI, e times que já curaram o
arquivo querem que eles também quebrem o build.

Por fim, o `AGENTS.md` gerado só sai em português. Boa parte dos repositórios (e dos
agentes) trabalha em inglês, e misturar idiomas no arquivo que vai para o contexto do
agente é ruído.

## What Changes

- `agents-md check --json`: imprime no stdout um objeto JSON com contrato estável e
  versionado (`schemaVersion: 1`), com status, código de saída, problemas e avisos.
  Cada item traz `kind`, `severity`, `message` e campos estruturados por tipo
  (`command`, `label`, `section`, `path`, `lines`…). Contrato documentado em
  `docs/check-json.md`.
- `agents-md check --strict`: avisos também resultam em código de saída `1`.
- `agents-md suggest --lang en`: gera o `AGENTS.md` em inglês (títulos de seção,
  rótulos de comando, TODOs, convenções e descrições de pastas). `--lang pt` é o
  padrão e mantém a saída byte a byte igual à da v0.2.0.
- O `check` reconhece os títulos de seção nos dois idiomas, para que um `AGENTS.md`
  gerado com `--lang en` também possa ser verificado.

## Capabilities

### New Capabilities

(nenhuma)

### Modified Capabilities
- `agents-md-check`: saída JSON, modo estrito e títulos de seção em inglês.
- `agents-md-suggestion`: opção `--lang` com português (padrão) e inglês.

## Impact

- `src/check.ts`: issues ganham campos estruturados; novo `toJson()`.
- `src/i18n.ts` (novo): idiomas suportados, textos localizados e tabelas de tradução.
- Detectores passam a devolver textos localizados (`{ pt, en }`) onde há prosa.
- `src/cli.ts`: opções `--json`, `--strict` e `--lang`.
- Sem dependências novas. Fora de escopo: relatório do `check` em inglês (a interface
  da CLI continua em português), outros idiomas além de `pt` e `en`, `--fix`.
