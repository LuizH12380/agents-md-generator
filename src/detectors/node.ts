import type { Command, CommandLabel, Detector, RepoContext } from "../types.js";

type PackageManager = "pnpm" | "yarn" | "bun" | "npm";

interface PackageJson {
  name?: string;
  engines?: { node?: string };
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

/** Scripts conhecidos, em ordem de preferência dentro de cada rótulo. */
const SCRIPT_LABELS: [string, CommandLabel][] = [
  ["build", "Build"],
  ["test", "Testes"],
  ["lint", "Lint"],
  ["format", "Formatação"],
  ["fmt", "Formatação"],
  ["typecheck", "Typecheck"],
  ["type-check", "Typecheck"],
  ["check", "Todos os checks"],
  ["dev", "Executar"],
  ["start", "Executar"],
];

const FRAMEWORKS: [string, string][] = [
  ["next", "Next.js"],
  ["react", "React"],
  ["vue", "Vue"],
  ["svelte", "Svelte"],
  ["@nestjs/core", "NestJS"],
  ["express", "Express"],
  ["fastify", "Fastify"],
  ["vitest", "Vitest"],
  ["jest", "Jest"],
  ["mocha", "Mocha"],
];

function packageManager(ctx: RepoContext): PackageManager {
  if (ctx.exists("pnpm-lock.yaml")) return "pnpm";
  if (ctx.exists("yarn.lock")) return "yarn";
  if (ctx.exists("bun.lockb") || ctx.exists("bun.lock")) return "bun";
  return "npm";
}

function installCommand(ctx: RepoContext, pm: PackageManager): string {
  if (pm === "npm") return ctx.exists("package-lock.json") ? "npm ci" : "npm install";
  return `${pm} install`;
}

function scriptCommand(pm: PackageManager, script: string): string {
  // `bun test` roda o test runner do Bun, não o script; por isso só npm/pnpm/yarn usam o atalho.
  if (script === "test" && pm !== "bun") return `${pm} test`;
  return `${pm} run ${script}`;
}

function hasAny(ctx: RepoContext, files: string[]): boolean {
  return files.some((f) => ctx.exists(f));
}

function linters(ctx: RepoContext, deps: Record<string, string>): string[] {
  const found: string[] = [];
  if (hasAny(ctx, ["biome.json", "biome.jsonc"])) found.push("Biome");
  const eslintFiles = ["js", "mjs", "cjs", "ts"].map((e) => `eslint.config.${e}`);
  if (
    hasAny(ctx, [...eslintFiles, ".eslintrc", ".eslintrc.json", ".eslintrc.js", ".eslintrc.cjs"])
  ) {
    found.push("ESLint");
  } else if (deps.eslint) found.push("ESLint");
  const prettierFiles = [
    ".prettierrc",
    ".prettierrc.json",
    "prettier.config.js",
    "prettier.config.mjs",
  ];
  if (hasAny(ctx, prettierFiles) || deps.prettier) found.push("Prettier");
  return found;
}

export const nodeDetector: Detector = {
  name: "node",
  detect(ctx) {
    const raw = ctx.readText("package.json");
    if (raw === null) return null;
    let pkg: PackageJson;
    try {
      pkg = JSON.parse(raw) as PackageJson;
    } catch {
      return null;
    }
    const pm = packageManager(ctx);
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const scripts = pkg.scripts ?? {};

    const commands: Command[] = [{ label: "Instalar", run: installCommand(ctx, pm) }];
    const usedLabels = new Set<CommandLabel>();
    for (const [script, label] of SCRIPT_LABELS) {
      if (scripts[script] === undefined || usedLabels.has(label)) continue;
      usedLabels.add(label);
      commands.push({ label, run: scriptCommand(pm, script) });
    }

    const lang = ctx.exists("tsconfig.json") || deps.typescript ? "TypeScript" : "JavaScript";
    const runtime = pkg.engines?.node ? `Node.js ${pkg.engines.node}` : "Node.js";
    const frameworks = FRAMEWORKS.filter(([dep]) => deps[dep]).map(([, label]) => label);
    const stack = `${lang} (${runtime}, ${pm})${frameworks.length ? ` — ${frameworks.join(", ")}` : ""}`;

    const lint = linters(ctx, deps);
    return {
      name: pkg.name,
      stack: [stack],
      commands,
      conventions: lint.length ? [`Lint/format JS/TS: ${lint.join(", ")}.`] : [],
    };
  },
};
