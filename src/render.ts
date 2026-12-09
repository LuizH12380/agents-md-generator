import { localize } from "./i18n.js";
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
function commandLines(commands: Command[]): string[] {
  return COMMAND_LABELS.flatMap((label) => {
    const runs = commands.filter((c) => c.label === label).map((c) => `\`${c.run}\``);
    return runs.length ? [`- ${label}: ${runs.join(" · ")}`] : [];
  });
}

function section(title: string, lines: string[], todo: string): string {
  const body = lines.length ? lines.join("\n") : `<!-- TODO: ${todo} -->`;
  return `## ${title}\n\n${body}`;
}

function capped(lines: string[], limit: number, noun: string): string[] {
  if (lines.length <= limit) return lines;
  return [...lines.slice(0, limit), `- … e mais ${lines.length - limit} ${noun}`];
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

export function render(findings: Finding[], fallbackName: string): string {
  const { name, stack, commands, structure, conventions } = aggregate(findings, fallbackName);

  const parts = [
    `# AGENTS.md — ${name}`,
    "<!-- Sugerido por agents-md-generator. Revise, corte o que não ajuda e complete os TODOs. -->",
    section(
      "Stack",
      capped(
        stack.map((s) => `- ${localize(s, "pt")}`),
        LIMITS.stack,
        "itens",
      ),
      "linguagem, runtime e frameworks principais.",
    ),
    section("Comandos", commandLines(commands), "como instalar, buildar, testar e rodar o lint."),
    section(
      "Estrutura",
      capped(
        structure.map(
          (d) => `- \`${d.path}/\`${d.description ? ` — ${localize(d.description, "pt")}` : ""}`,
        ),
        LIMITS.structure,
        "pastas",
      ),
      "onde fica o código principal e os testes.",
    ),
    section(
      "Convenções",
      capped(
        conventions.map((c) => `- ${localize(c, "pt")}`),
        LIMITS.conventions,
        "convenções",
      ),
      "padrões de código, commits e revisão que o agente deve seguir.",
    ),
    section(
      "Regras do domínio",
      [],
      "invariantes e regras de negócio que o código não deixa óbvias.",
    ),
    section(
      "Nunca faça",
      [],
      "ações proibidas (ex.: editar migrações já aplicadas, commitar segredos, pular testes).",
    ),
  ];
  return `${parts.join("\n\n")}\n`;
}
