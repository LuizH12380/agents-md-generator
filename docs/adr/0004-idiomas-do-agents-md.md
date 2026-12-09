# ADR 0004 — Idiomas do AGENTS.md gerado

- Status: Aceito
- Data: 2026-12-09

## Contexto

O `suggest` gerava o `AGENTS.md` só em português. A prosa está espalhada: títulos de
seção, rótulos de comando e TODOs em `render.ts`; convenções e descrições de pastas
nos detectores (ex.: "Commits seguem Conventional Commits", "código-fonte"). Queremos
`--lang en` sem dependências novas, sem perder determinismo e sem mudar a saída em
português de quem já usa a ferramenta.

## Decisão

- Idiomas suportados: `pt` (padrão) e `en`, definidos em `src/i18n.ts`.
- Textos com prosa produzidos pelos detectores passam a ser `Localized`
  (`{ pt: string; en: string }`), escritos **ao lado da regra** que os gera. Textos
  neutros (`Rust (edition 2021, Cargo)`) continuam `string`.
- `aggregate()` permanece independente de idioma (deduplica pela versão `pt`);
  `render(findings, nome, lang)` escolhe o texto na hora de montar o markdown.
- Títulos de seção e rótulos de comando têm ids estáveis (`commands`, `test`) com
  tradução em tabelas de `src/i18n.ts`; o `check` usa esses ids e aceita os títulos
  dos dois idiomas.
- A interface da CLI (ajuda, relatório do `check`, erros) continua em português.

## Alternativas consideradas

- **Catálogo de chaves (`t("conv.openspec")`)**: separa texto e código, mas cada
  detector passaria a depender de chaves definidas em outro arquivo, e os textos com
  parâmetros (lista de workflows, serviços do Compose) ficariam mais indiretos.
- **Traduzir o markdown pronto com uma tabela pt→en**: frágil com textos dinâmicos e
  fácil de esquecer ao criar um detector.
- **Biblioteca de i18n**: dependência de runtime para duas línguas e poucas dezenas
  de frases (ver ADR 0001).

## Consequências

- O tipo `Localized` obriga, em tempo de compilação, que todo texto novo tenha as duas
  versões.
- Acrescentar um terceiro idioma exige mexer em todos os `Localized` — aceitável
  enquanto forem dois; reavaliar se surgir demanda real.
- A saída em português continua byte a byte igual à da v0.2.0.
