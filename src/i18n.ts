import type { CommandLabel, Text } from "./types.js";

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

/** Seções com conteúdo detectável, por id estável. */
export type SectionId = "stack" | "commands" | "structure" | "conventions";

export const SECTION_TITLES: Record<SectionId, string> = {
  stack: "Stack",
  commands: "Comandos",
  structure: "Estrutura",
  conventions: "Convenções",
};
