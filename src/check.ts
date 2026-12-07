import { detectors as defaultDetectors } from "./detectors/index.js";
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

export interface Issue {
  kind: IssueKind;
  message: string;
}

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

  const required: [string, boolean][] = [
    ["Stack", expected.stack.length > 0],
    ["Comandos", expected.commands.length > 0],
    ["Estrutura", expected.structure.length > 0],
    ["Convenções", expected.conventions.length > 0],
  ];
  for (const [title, hasContent] of required) {
    if (hasContent && !found.has(title)) {
      problems.push({ kind: "missing-section", message: `seção ausente: "## ${title}"` });
    }
  }

  for (const command of expected.commands) {
    if (!mentioned.has(command.run)) {
      problems.push({
        kind: "missing-command",
        message: `comando ausente (${command.label}): \`${command.run}\``,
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
      message: `comando obsoleto em "Comandos": \`${snippet}\` (o repositório não usa \`${t}\`)`,
    });
  }

  for (const dir of expected.structure.slice(0, LIMITS.structure)) {
    if (!mentioned.has(`${dir.path}/`) && !mentioned.has(dir.path)) {
      warnings.push({
        kind: "unmentioned-folder",
        message: `pasta não mencionada: \`${dir.path}/\``,
      });
    }
  }

  for (const [title, body] of found) {
    if (body.includes("<!-- TODO")) {
      warnings.push({ kind: "todo", message: `TODO pendente em "${title}"` });
    }
  }

  const lines = existing.trimEnd().split("\n").length;
  if (lines >= MAX_LINES) {
    warnings.push({
      kind: "too-long",
      message: `o arquivo tem ${lines} linhas (meta: menos de ${MAX_LINES})`,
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
