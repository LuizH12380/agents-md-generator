import {
  CAPPED_NOUNS,
  HEADER_COMMENT,
  type HumanSectionId,
  LABEL_TEXT,
  type Lang,
  localize,
  moreLine,
  SECTION_TITLES,
  SECTION_TODOS,
  type SectionId,
} from "./i18n.js";
import { COMMAND_LABELS, type Command, type DirEntry, type Finding, type Text } from "./types.js";

/** Limites por seção: garantem o teto de ~60 linhas mesmo em repositórios grandes. */
export const LIMITS = { stack: 5, structure: 8, conventions: 6 } as const;

function unique<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const k = key(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Uma linha por rótulo, na ordem de COMMAND_LABELS; dentro do rótulo vale a ordem dos detectores. */
function commandLines(commands: Command[], lang: Lang): string[] {
  return COMMAND_LABELS.flatMap((label) => {
    const runs = commands.filter((c) => c.label === label).map((c) => `\`${c.run}\``);
    return runs.length ? [`- ${LABEL_TEXT[label][lang]}: ${runs.join(" · ")}`] : [];
  });
}

function section(id: SectionId | HumanSectionId, lines: string[], lang: Lang): string {
  const body = lines.length ? lines.join("\n") : `<!-- TODO: ${SECTION_TODOS[id][lang]} -->`;
  return `## ${SECTION_TITLES[id][lang]}\n\n${body}`;
}

function capped(lines: string[], id: keyof typeof CAPPED_NOUNS, lang: Lang): string[] {
  const limit = LIMITS[id];
  if (lines.length <= limit) return lines;
  return [...lines.slice(0, limit), moreLine(lines.length - limit, CAPPED_NOUNS[id], lang)];
}

export interface Aggregate {
  name: string;
  stack: Text[];
  commands: Command[];
  structure: DirEntry[];
  conventions: Text[];
}

/** Chave de deduplicação independente do idioma de saída. */
const textKey = (text: Text) => localize(text, "pt");

/** Junta e deduplica os achados de todos os detectores, preservando a ordem. */
export function aggregate(findings: Finding[], fallbackName: string): Aggregate {
  return {
    name: findings.find((f) => f.name)?.name ?? fallbackName,
    stack: unique(
      findings.flatMap((f) => f.stack ?? []),
      textKey,
    ),
    commands: unique(
      findings.flatMap((f) => f.commands ?? []),
      (c) => c.run,
    ),
    structure: unique<DirEntry>(
      findings.flatMap((f) => f.structure ?? []),
      (d) => d.path,
    ),
    conventions: unique(
      findings.flatMap((f) => f.conventions ?? []),
      textKey,
    ),
  };
}

export function render(findings: Finding[], fallbackName: string, lang: Lang = "pt"): string {
  const { name, stack, commands, structure, conventions } = aggregate(findings, fallbackName);
  const describe = (d: DirEntry) =>
    `- \`${d.path}/\`${d.description ? ` — ${localize(d.description, lang)}` : ""}`;

  const parts = [
    `# AGENTS.md — ${name}`,
    HEADER_COMMENT[lang],
    section(
      "stack",
      capped(
        stack.map((s) => `- ${localize(s, lang)}`),
        "stack",
        lang,
      ),
      lang,
    ),
    section("commands", commandLines(commands, lang), lang),
    section("structure", capped(structure.map(describe), "structure", lang), lang),
    section(
      "conventions",
      capped(
        conventions.map((c) => `- ${localize(c, lang)}`),
        "conventions",
        lang,
      ),
      lang,
    ),
    section("domain", [], lang),
    section("never", [], lang),
  ];
  return `${parts.join("\n\n")}\n`;
}
