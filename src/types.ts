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

export interface DirEntry {
  path: string;
  description?: string;
}

/** O que um detector encontrou. Todos os campos são opcionais. */
export interface Finding {
  name?: string;
  stack?: string[];
  commands?: Command[];
  structure?: DirEntry[];
  conventions?: string[];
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
