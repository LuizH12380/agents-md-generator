# Design

## Context

O `AGENTS.md` gerado pelo `suggest` é um ponto de partida: o humano corta linhas,
completa TODOs e reordena. Um diff textual contra a sugestão acusaria tudo isso como
"desatualizado". O `check` precisa ser **semântico** e tolerante a edição humana. Ver
também `docs/adr/0002-check-semantico.md`.

## Goals / Non-Goals

**Goals:**
- Falhar (exit 1) só quando o arquivo contém informação errada ou deixa de fora
  algo que a ferramenta detecta com segurança (comandos e seções).
- Não punir edições humanas: texto livre, ordem diferente, comandos extras do projeto.
- Mesmo motor de detecção do `suggest` (uma única fonte de verdade).

**Non-Goals:**
- Reescrever o arquivo (`--fix`); o usuário roda `suggest` e copia o que quiser.
- Comparar stack, versões ou texto das convenções (mudam por motivos legítimos).

## Decisions

- **Agregação compartilhada**: `render.ts` expõe `aggregate(findings)` (nome, stack,
  comandos, pastas, convenções já deduplicados). `suggest` renderiza; `check` compara.
- **Comando ausente (problema)**: cada comando detectado precisa aparecer entre
  crases em qualquer lugar do arquivo (o humano pode movê-lo de seção).
- **Comando obsoleto (problema)**: dentro da seção `## Comandos`, um trecho entre
  crases cuja ferramenta (primeiro token, ex.: `npm`, `yarn`, `./mvnw`, `docker`) é
  conhecida e **não** é usada por nenhum comando detectado. Isso pega troca de
  gerenciador de pacotes e ecossistemas removidos, mas permite comandos extras da
  mesma ferramenta (ex.: `pnpm run e2e`) que o humano acrescentou.
- **Seção ausente (problema)**: falta um `## <Título>` que, na sugestão atual, teria
  conteúdo detectado. Seções que seriam só TODO (Regras do domínio, Nunca faça) podem
  ser removidas sem erro.
- **Avisos (não mudam o exit code)**: pasta de primeiro nível detectada e não citada
  como `` `pasta/` ``; comentário `<!-- TODO` pendente; 60 linhas ou mais.
- **Exit codes**: 0 em dia, 1 desatualizado ou sem `AGENTS.md`, 2 uso inválido.
- **Detectores novos** seguem o contrato atual e entram na lista fixa depois das
  linguagens existentes e antes da estrutura; Docker fica por último entre os de
  comandos para que, no mesmo rótulo, o comando da linguagem venha primeiro.
  - Maven/Gradle preferem o wrapper (`./mvnw`, `./gradlew`) quando ele existe.
  - Composer usa os scripts do `composer.json` quando existem e cai para
    `vendor/bin/phpunit`, `vendor/bin/phpstan`, `vendor/bin/php-cs-fixer` conforme
    as dependências de desenvolvimento.
  - Docker: com Compose, `docker compose up --build`; só com `Dockerfile`,
    `docker build -t <nome> .`. Serviços do Compose viram uma convenção.
- **Leitura de XML/Gradle/YAML por regex**, no mesmo espírito do TOML mínimo do
  ADR 0001: só as chaves necessárias, sem dependência nova.

## Risks / Trade-offs

- [Heurística de ferramenta conhecida pode não reconhecer um comando obsoleto
  exótico] → lista explícita e testada; falso negativo é preferível a quebrar CI à toa.
- [Regex em `pom.xml`/Gradle falha em builds muito customizados] → detector devolve o
  que conseguiu ler e nunca lança erro.
