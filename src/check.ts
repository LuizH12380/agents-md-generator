import { detectors as defaultDetectors } from "./detectors/index.js";
import { LABEL_IDS, SECTION_TITLES, type SectionId } from "./i18n.js";
import { aggregate, LIMITS } from "./render.js";
import { detectAll, repoName } from "./suggest.js";
import type { Detector, RepoContext } from "./types.js";

export type IssueKind =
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

  const required: [SectionId, boolean][] = [
    ["stack", expected.stack.length > 0],
    ["commands", expected.commands.length > 0],
    ["structure", expected.structure.length > 0],
    ["conventions", expected.conventions.length > 0],
  ];
  for (const [section, hasContent] of required) {
    const title = SECTION_TITLES[section];
    if (hasContent && !found.has(title)) {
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
  for (const snippet of backticked(found.get("Comandos") ?? "")) {
    const t = tool(snippet);
    if (!KNOWN_TOOLS.has(t) || usedTools.has(t) || reported.has(snippet)) continue;
    reported.add(snippet);
    problems.push({
      kind: "stale-command",
      severity: "problem",
      message: `comando obsoleto em "Comandos": \`${snippet}\` (o repositório não usa \`${t}\`)`,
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

export function formatReport(report: CheckReport): string {
  const { problems, warnings } = report;
  const out: string[] = [];
  if (problems.length === 0) {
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
