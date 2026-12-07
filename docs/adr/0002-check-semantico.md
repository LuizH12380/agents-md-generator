# ADR 0002 — `check` semântico em vez de diff textual

- Status: Aceito
- Data: 2026-12-07

## Contexto

O comando `agents-md check` precisa dizer, no CI, se o `AGENTS.md` de um repositório
ficou desatualizado. Mas o arquivo gerado pelo `suggest` é só um ponto de partida: a
própria ferramenta pede que o humano corte linhas, complete os TODOs e reescreva o que
quiser. Um diff textual contra a sugestão atual falharia em praticamente todo
repositório que seguiu essa orientação.

## Decisão

Comparar **fatos**, não texto, reaproveitando os mesmos detectores do `suggest`:

- **Problemas (exit 1)**: comando detectado que não aparece entre crases em lugar
  nenhum do arquivo; comando na seção "Comandos" cuja ferramenta (primeiro token) é
  conhecida e não é usada por nenhum comando detectado; seção que teria conteúdo
  detectado (Stack, Comandos, Estrutura, Convenções) e foi removida.
- **Avisos (exit 0)**: pasta de primeiro nível não mencionada, `<!-- TODO` pendente,
  arquivo com 60 linhas ou mais.
- Stack, versões e o texto das convenções **não** são comparados.

## Alternativas consideradas

- **Diff textual / snapshot**: trivial de implementar, mas pune edição humana e
  incentiva regenerar o arquivo em vez de curá-lo.
- **Marcadores no arquivo** (`<!-- agents-md:begin -->` … `end`) com só o bloco gerado
  comparado: preciso, mas polui o arquivo que vai para o contexto do agente e exige
  que o usuário mantenha os marcadores.
- **Considerar obsoleto todo comando não detectado**: quebraria o CI sempre que o
  humano acrescentasse um comando legítimo (`pnpm run e2e`).

## Consequências

- O `check` tolera reordenação, texto livre e comandos extras da mesma ferramenta.
- Falsos negativos são possíveis (comando obsoleto de ferramenta fora da lista
  conhecida) — preferível a quebrar o CI à toa. A lista vive em `src/check.ts`.
- Todo detector novo melhora automaticamente o `suggest` e o `check`.
