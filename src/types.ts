/** Rótulos de comando, na ordem em que aparecem no AGENTS.md. */
export const COMMAND_LABELS = [
  "Instalar",
  "Build",
  "Testes",
  "Lint",
  "Formatação",
  "Typecheck",
  "Todos os checks",
  "Executar",
] as const;

export type CommandLabel = (typeof COMMAND_LABELS)[number];

export interface Command {
  label: CommandLabel;
  run: string;
}

/** Texto com prosa, nos idiomas suportados (ver ADR 0004). */
export interface Localized {
  pt: string;
  en: string;
}

/** Texto neutro (ex.: `Rust (Cargo)`) ou localizado. */
export type Text = string | Localized;

export interface DirEntry {
  path: string;
  description?: Text;
}

/** O que um detector encontrou. Todos os campos são opcionais. */
export interface Finding {
  name?: string;
  stack?: Text[];
  commands?: Command[];
  structure?: DirEntry[];
  conventions?: Text[];
}

export interface RepoContext {
  root: string;
  exists(rel: string): boolean;
  isDir(rel: string): boolean;
  readText(rel: string): string | null;
  /** Nomes de entradas de um diretório, em ordem alfabética. */
  list(rel: string): string[];
  /** Assuntos dos commits mais recentes (mais novo primeiro). */
  gitLog(): string[];
}

export interface Detector {
  name: string;
  detect(ctx: RepoContext): Finding | null;
}
