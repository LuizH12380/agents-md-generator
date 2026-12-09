# Contrato do `agents-md check --json`

`agents-md check [caminho] --json` imprime **um** objeto JSON no stdout (indentado com
2 espaços e terminado em `\n`). Este documento é o contrato público da
`schemaVersion: 1`; as regras de evolução estão no
[ADR 0003](adr/0003-contrato-json-do-check.md).

## Regras de estabilidade

- Dentro da mesma `schemaVersion`, campos só são **acrescentados**. Remover, renomear
  ou mudar o tipo/significado de um campo incrementa a `schemaVersion`.
- `message` é texto para humanos (em português) e **pode mudar** em qualquer versão.
  Integre usando `kind`, `severity` e os campos estruturados.
- Novos `kind`s podem surgir na mesma versão. Trate um `kind` desconhecido pela
  `severity`.
- Ignore campos que você não conhece.

## Objeto raiz

| Campo | Tipo | Descrição |
|---|---|---|
| `schemaVersion` | `1` | Versão deste contrato. |
| `target` | string | Caminho do repositório como foi passado na linha de comando. |
| `file` | string | Arquivo verificado, relativo ao `target` (hoje sempre `AGENTS.md`). |
| `status` | `"ok"` \| `"warnings"` \| `"outdated"` \| `"missing"` | `ok`: nada a apontar; `warnings`: só avisos; `outdated`: há problemas; `missing`: não há `AGENTS.md`. |
| `strict` | boolean | Se `--strict` foi usado. |
| `exitCode` | `0` \| `1` | Código de saída do processo (já considera `--strict`). |
| `summary` | `{ problems: number, warnings: number }` | Contagens. |
| `problems` | `Issue[]` | Itens com `severity: "problem"`. |
| `warnings` | `Issue[]` | Itens com `severity: "warning"`. |

## `Issue`

Todo item tem `kind`, `severity` (`"problem"` ou `"warning"`) e `message`, mais os
campos do seu tipo:

| `kind` | `severity` | Campos extras | Quando |
|---|---|---|---|
| `missing-file` | problem | `path` | Não existe `AGENTS.md` na raiz. |
| `missing-command` | problem | `label`, `command` | Comando detectado não aparece entre crases no arquivo. |
| `stale-command` | problem | `command`, `tool` | Comando em "Comandos"/"Commands" de uma ferramenta que o repositório não usa mais. |
| `missing-section` | problem | `section`, `title` | Seção que teria conteúdo detectado foi removida. |
| `unmentioned-folder` | warning | `path` | Pasta de primeiro nível não mencionada (sem a `/` final). |
| `todo` | warning | `title` | Seção com `<!-- TODO` pendente (`title` como está no arquivo). |
| `too-long` | warning | `lines`, `max` | Arquivo com `lines >= max` linhas (`max` = 60). |

Valores estáveis, independentes do idioma do `AGENTS.md`:

- `label`: `install`, `build`, `test`, `lint`, `format`, `typecheck`, `check`, `run`.
- `section`: `stack`, `commands`, `structure`, `conventions`.

## Códigos de saída

| Situação | Sem `--strict` | Com `--strict` |
|---|---|---|
| Sem problemas nem avisos | `0` | `0` |
| Só avisos | `0` | `1` |
| Problemas ou `AGENTS.md` ausente | `1` | `1` |
| Uso inválido (ex.: caminho inexistente) | `2`, stdout vazio, erro no stderr | idem |

## Exemplo

```console
$ agents-md check . --json
{
  "schemaVersion": 1,
  "target": ".",
  "file": "AGENTS.md",
  "status": "outdated",
  "strict": false,
  "exitCode": 1,
  "summary": {
    "problems": 1,
    "warnings": 1
  },
  "problems": [
    {
      "kind": "missing-command",
      "severity": "problem",
      "message": "comando ausente (Lint): `golangci-lint run`",
      "label": "lint",
      "command": "golangci-lint run"
    }
  ],
  "warnings": [
    {
      "kind": "todo",
      "severity": "warning",
      "message": "TODO pendente em \"Nunca faça\"",
      "title": "Nunca faça"
    }
  ]
}
```

Consumindo com `jq` no CI:

```bash
agents-md check . --json > agents-md.json || true
jq -r '.problems[] | "::error title=AGENTS.md::\(.message)"' agents-md.json
jq -e '.exitCode == 0' agents-md.json
```
