import type { CommandLabel, Localized, Text } from "./types.js";

/** Idiomas suportados no AGENTS.md gerado (ver ADR 0004). */
export const LANGS = ["pt", "en"] as const;

export type Lang = (typeof LANGS)[number];

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

/** Texto no idioma pedido; textos neutros (string) valem para todos. */
export function localize(text: Text, lang: Lang): string {
  return typeof text === "string" ? text : text[lang];
}

/** Ids estáveis dos rótulos de comando (usados no JSON do `check`; ver ADR 0003). */
export const LABEL_IDS: Record<CommandLabel, string> = {
  Instalar: "install",
  Build: "build",
  Testes: "test",
  Lint: "lint",
  Formatação: "format",
  Typecheck: "typecheck",
  "Todos os checks": "check",
  Executar: "run",
};

/** Rótulos de comando como aparecem no AGENTS.md gerado. */
export const LABEL_TEXT: Record<CommandLabel, Localized> = {
  Instalar: { pt: "Instalar", en: "Install" },
  Build: { pt: "Build", en: "Build" },
  Testes: { pt: "Testes", en: "Test" },
  Lint: { pt: "Lint", en: "Lint" },
  Formatação: { pt: "Formatação", en: "Format" },
  Typecheck: { pt: "Typecheck", en: "Typecheck" },
  "Todos os checks": { pt: "Todos os checks", en: "All checks" },
  Executar: { pt: "Executar", en: "Run" },
};

/** Seções com conteúdo detectável, por id estável. */
export type SectionId = "stack" | "commands" | "structure" | "conventions";

/** Seções que só o humano preenche (sempre saem com TODO). */
export type HumanSectionId = "domain" | "never";

/** Títulos das seções `## ...` em cada idioma. */
export const SECTION_TITLES: Record<SectionId | HumanSectionId, Localized> = {
  stack: { pt: "Stack", en: "Stack" },
  commands: { pt: "Comandos", en: "Commands" },
  structure: { pt: "Estrutura", en: "Structure" },
  conventions: { pt: "Convenções", en: "Conventions" },
  domain: { pt: "Regras do domínio", en: "Domain rules" },
  never: { pt: "Nunca faça", en: "Never do" },
};

/** Texto dos TODOs de cada seção quando não há nada detectado. */
export const SECTION_TODOS: Record<SectionId | HumanSectionId, Localized> = {
  stack: {
    pt: "linguagem, runtime e frameworks principais.",
    en: "language, runtime and main frameworks.",
  },
  commands: {
    pt: "como instalar, buildar, testar e rodar o lint.",
    en: "how to install, build, test and lint.",
  },
  structure: {
    pt: "onde fica o código principal e os testes.",
    en: "where the main code and the tests live.",
  },
  conventions: {
    pt: "padrões de código, commits e revisão que o agente deve seguir.",
    en: "code, commit and review standards the agent must follow.",
  },
  domain: {
    pt: "invariantes e regras de negócio que o código não deixa óbvias.",
    en: "invariants and business rules that the code does not make obvious.",
  },
  never: {
    pt: "ações proibidas (ex.: editar migrações já aplicadas, commitar segredos, pular testes).",
    en: "forbidden actions (e.g. editing applied migrations, committing secrets, skipping tests).",
  },
};

export const HEADER_COMMENT: Localized = {
  pt: "<!-- Sugerido por agents-md-generator. Revise, corte o que não ajuda e complete os TODOs. -->",
  en: "<!-- Suggested by agents-md-generator. Review it, cut what does not help and fill in the TODOs. -->",
};

/** Substantivos da linha "… e mais N ..." quando uma seção passa do limite. */
export const CAPPED_NOUNS = {
  stack: { pt: "itens", en: "items" },
  structure: { pt: "pastas", en: "folders" },
  conventions: { pt: "convenções", en: "conventions" },
} as const satisfies Record<string, Localized>;

export function moreLine(count: number, noun: Localized, lang: Lang): string {
  return lang === "en" ? `- … and ${count} more ${noun.en}` : `- … e mais ${count} ${noun.pt}`;
}
