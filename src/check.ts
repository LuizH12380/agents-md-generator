import { detectors as defaultDetectors } from "./detectors/index.js";
import { LABEL_IDS, LANGS, type Lang, SECTION_TITLES, type SectionId } from "./i18n.js";
import { aggregate, LIMITS } from "./render.js";
import { detectAll, repoName } from "./suggest.js";
import type { Detector, RepoContext } from "./types.js";

export type IssueKind =
  | "missing-file"
  | "missing-command"
  | "stale-command"
  | "missing-section"
  | "unmentioned-folder"
  | "todo"
  | "too-long";

interface Base<K extends IssueKind, S extends "problem" | "warning"> {
  kind: K;
  severity: S;
  /** Texto para humanos; não faz parte do contrato JSON (ver ADR 0003). */
  message: string;
}

/** Cada tipo traz campos estruturados próprios, estáveis para integrações. */
export type Issue =
  | (Base<"missing-file", "problem"> & { path: string })
  | (Base<"missing-command", "problem"> & { label: string; command: string })
  | (Base<"stale-command", "problem"> & { command: string; tool: string })
  | (Base<"missing-section", "problem"> & { section: SectionId; title: string })
  | (Base<"unmentioned-folder", "warning"> & { path: string })
  | (Base<"todo", "warning"> & { title: string })
  | (Base<"too-long", "warning"> & { lines: number; max: number });

/** Problemas mudam o exit code para 1; avisos só aparecem no relatório. */
export interface CheckReport {
  problems: Issue[];
  warnings: Issue[];
}

/** Mesma meta do `suggest`: o arquivo deve ter menos de 60 linhas. */
export const MAX_LINES = 60;

/**
 * Ferramentas cujo uso dá para afirmar a partir dos manifestos. Um comando da seção
 * "Comandos" que começa com uma delas, mas que nenhum detector usa, está obsoleto.
 */
const KNOWN_TOOLS = new Set([
  "npm",
  "pnpm",
  "yarn",
  "bun",
  "uv",
  "poetry",
  "pip",
  "python",
  "go",
  "golangci-lint",
  "cargo",
  "make",
  "mvn",
  "./mvnw",
  "gradle",
  "./gradlew",
  "composer",
  "docker",
]);

const tool = (command: string) => command.trim().split(/\s+/)[0] ?? "";

function backticked(text: string): string[] {
  return [...text.matchAll(/`([^`\n]+)`/g)].map((m) => (m[1] ?? "").trim());
}

/** Seções `## Título` do markdown, com o corpo de cada uma. */
function sections(markdown: string): Map<string, string> {
  const result = new Map<string, string>();
  const parts = markdown.split(/^## +/m).slice(1);
  for (const part of parts) {
    const newline = part.indexOf("\n");
    const title = (newline === -1 ? part : part.slice(0, newline)).trim();
    result.set(title, newline === -1 ? "" : part.slice(newline + 1));
  }
  return result;
}

/**
 * Idioma dos títulos do arquivo: o que tiver mais títulos conhecidos (empate = pt).
 * Só decide como nomear seções ausentes; as presentes são aceitas em qualquer idioma.
 */
function titleLang(found: Map<string, string>): Lang {
  const score = (lang: Lang) =>
    Object.values(SECTION_TITLES).filter((t) => t.pt !== t.en && found.has(t[lang])).length;
  return score("en") > score("pt") ? "en" : "pt";
}

/** Título com que a seção aparece no arquivo, em qualquer idioma suportado. */
function presentTitle(found: Map<string, string>, section: SectionId): string | undefined {
  return LANGS.map((lang) => SECTION_TITLES[section][lang]).find((t) => found.has(t));
}

/** Compara um AGENTS.md existente com o que os detectores encontram hoje (ver ADR 0002). */
export function check(
  ctx: RepoContext,
  existing: string,
  detectors: readonly Detector[] = defaultDetectors,
): CheckReport {
  const expected = aggregate(detectAll(ctx, detectors), repoName(ctx));
  const problems: Issue[] = [];
  const warnings: Issue[] = [];
  const found = sections(existing);
  const mentioned = new Set(backticked(existing));
  const lang = titleLang(found);

  const required: [SectionId, boolean][] = [
    ["stack", expected.stack.length > 0],
    ["commands", expected.commands.length > 0],
    ["structure", expected.structure.length > 0],
    ["conventions", expected.conventions.length > 0],
  ];
  for (const [section, hasContent] of required) {
    const title = SECTION_TITLES[section][lang];
    if (hasContent && presentTitle(found, section) === undefined) {
      problems.push({
        kind: "missing-section",
        severity: "problem",
        message: `seção ausente: "## ${title}"`,
        section,
        title,
      });
    }
  }

  for (const command of expected.commands) {
    if (!mentioned.has(command.run)) {
      problems.push({
        kind: "missing-command",
        severity: "problem",
        message: `comando ausente (${command.label}): \`${command.run}\``,
        label: LABEL_IDS[command.label],
        command: command.run,
      });
    }
  }

  const usedTools = new Set(expected.commands.map((c) => tool(c.run)));
  const reported = new Set<string>();
  const commandsTitle = presentTitle(found, "commands") ?? SECTION_TITLES.commands[lang];
  for (const snippet of backticked(found.get(commandsTitle) ?? "")) {
    const t = tool(snippet);
    if (!KNOWN_TOOLS.has(t) || usedTools.has(t) || reported.has(snippet)) continue;
    reported.add(snippet);
    problems.push({
      kind: "stale-command",
      severity: "problem",
      message: `comando obsoleto em "${commandsTitle}": \`${snippet}\` (o repositório não usa \`${t}\`)`,
      command: snippet,
      tool: t,
    });
  }

  for (const dir of expected.structure.slice(0, LIMITS.structure)) {
    if (!mentioned.has(`${dir.path}/`) && !mentioned.has(dir.path)) {
      warnings.push({
        kind: "unmentioned-folder",
        severity: "warning",
        message: `pasta não mencionada: \`${dir.path}/\``,
        path: dir.path,
      });
    }
  }

  for (const [title, body] of found) {
    if (body.includes("<!-- TODO")) {
      warnings.push({
        kind: "todo",
        severity: "warning",
        message: `TODO pendente em "${title}"`,
        title,
      });
    }
  }

  const lines = existing.trimEnd().split("\n").length;
  if (lines >= MAX_LINES) {
    warnings.push({
      kind: "too-long",
      severity: "warning",
      message: `o arquivo tem ${lines} linhas (meta: menos de ${MAX_LINES})`,
      lines,
      max: MAX_LINES,
    });
  }

  return { problems, warnings };
}

export function formatReport(report: CheckReport, opts: { strict?: boolean } = {}): string {
  const { problems, warnings } = report;
  const out: string[] = [];
  if (problems.length === 0 && opts.strict && warnings.length > 0) {
    out.push(
      `AGENTS.md com ${warnings.length} aviso(s); no modo estrito (--strict) avisos também falham.`,
    );
  } else if (problems.length === 0) {
    out.push("AGENTS.md em dia: comandos e seções conferem com o repositório.");
  } else {
    out.push(
      `AGENTS.md desatualizado: ${problems.length} problema(s), ${warnings.length} aviso(s).`,
    );
    out.push("", "Problemas:", ...problems.map((p) => `  - ${p.message}`));
  }
  if (warnings.length > 0) {
    out.push("", "Avisos:", ...warnings.map((w) => `  - ${w.message}`));
  }
  return `${out.join("\n")}\n`;
}

/** Versão do contrato JSON do `check`. Mudanças incompatíveis exigem incrementar (ADR 0003). */
export const SCHEMA_VERSION = 1;

export const AGENTS_FILE = "AGENTS.md";

export type CheckStatus = "ok" | "warnings" | "outdated" | "missing";

/** Contrato público do `check --json` (documentado em docs/check-json.md). */
export interface CheckJson {
  schemaVersion: typeof SCHEMA_VERSION;
  target: string;
  file: string;
  status: CheckStatus;
  strict: boolean;
  exitCode: 0 | 1;
  summary: { problems: number; warnings: number };
  problems: Issue[];
  warnings: Issue[];
}

export interface JsonOptions {
  /** Caminho como informado na linha de comando. */
  target: string;
  strict: boolean;
}

/** Código de saída do `check`: problemas sempre falham; avisos só com `--strict`. */
export function exitCode(report: CheckReport, strict: boolean): 0 | 1 {
  if (report.problems.length > 0) return 1;
  return strict && report.warnings.length > 0 ? 1 : 0;
}

/** Relatório de AGENTS.md ausente, para a saída JSON. */
export function missingReport(): CheckReport {
  return {
    problems: [
      {
        kind: "missing-file",
        severity: "problem",
        message: `${AGENTS_FILE} não encontrado`,
        path: AGENTS_FILE,
      },
    ],
    warnings: [],
  };
}

/** Monta o objeto do `check --json`; `null` significa AGENTS.md ausente. */
export function toJson(report: CheckReport | null, opts: JsonOptions): CheckJson {
  const effective = report ?? missingReport();
  let status: CheckStatus;
  if (report === null) status = "missing";
  else if (report.problems.length > 0) status = "outdated";
  else if (report.warnings.length > 0) status = "warnings";
  else status = "ok";
  return {
    schemaVersion: SCHEMA_VERSION,
    target: opts.target,
    file: AGENTS_FILE,
    status,
    strict: opts.strict,
    exitCode: exitCode(effective, opts.strict),
    summary: { problems: effective.problems.length, warnings: effective.warnings.length },
    problems: effective.problems,
    warnings: effective.warnings,
  };
}
