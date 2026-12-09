import type { CommandLabel } from "./types.js";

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
