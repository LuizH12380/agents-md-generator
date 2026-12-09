import type { Command, CommandLabel, Detector } from "../types.js";

const TARGETS: [string, CommandLabel][] = [
  ["install", "Instalar"],
  ["setup", "Instalar"],
  ["deps", "Instalar"],
  ["build", "Build"],
  ["test", "Testes"],
  ["lint", "Lint"],
  ["fmt", "Formatação"],
  ["format", "Formatação"],
  ["typecheck", "Typecheck"],
  ["check", "Todos os checks"],
  ["run", "Executar"],
  ["dev", "Executar"],
];

/** Alvos declarados no Makefile (ignora variáveis `X := y` e alvos especiais `.PHONY`). */
export function makeTargets(text: string): Set<string> {
  const targets = new Set<string>();
  for (const line of text.split(/\r?\n/)) {
    const m = /^([A-Za-z0-9_-][A-Za-z0-9_.-]*)\s*:(?!=)/.exec(line);
    if (m?.[1]) targets.add(m[1]);
  }
  return targets;
}

export const makeDetector: Detector = {
  name: "make",
  detect(ctx) {
    const text =
      ctx.readText("Makefile") ?? ctx.readText("makefile") ?? ctx.readText("GNUmakefile");
    if (text === null) return null;
    const targets = makeTargets(text);
    const used = new Set<CommandLabel>();
    const commands: Command[] = [];
    for (const [target, label] of TARGETS) {
      if (!targets.has(target) || used.has(label)) continue;
      used.add(label);
      commands.push({ label, run: `make ${target}` });
    }
    if (commands.length === 0) return null;
    return {
      commands,
      conventions: [
        {
          pt: "O `Makefile` é a interface canônica: prefira `make <alvo>` aos comandos diretos.",
          en: "The `Makefile` is the canonical interface: prefer `make <target>` over direct commands.",
        },
      ],
    };
  },
};
