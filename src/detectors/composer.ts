import type { Command, CommandLabel, Detector } from "../types.js";

interface ComposerJson {
  name?: string;
  require?: Record<string, string>;
  "require-dev"?: Record<string, string>;
  scripts?: Record<string, unknown>;
}

/** Scripts conhecidos, em ordem de preferência dentro de cada rótulo. */
const SCRIPT_LABELS: [string, CommandLabel][] = [
  ["test", "Testes"],
  ["lint", "Lint"],
  ["analyse", "Lint"],
  ["phpstan", "Lint"],
  ["format", "Formatação"],
  ["cs-fix", "Formatação"],
  ["cs", "Formatação"],
  ["check", "Todos os checks"],
];

/** Ferramentas de dev usadas direto de `vendor/bin` quando não há script para o rótulo. */
const TOOLS: [string, string, CommandLabel, string][] = [
  ["phpunit/phpunit", "PHPUnit", "Testes", "vendor/bin/phpunit"],
  ["pestphp/pest", "Pest", "Testes", "vendor/bin/pest"],
  ["phpstan/phpstan", "PHPStan", "Lint", "vendor/bin/phpstan analyse"],
  ["friendsofphp/php-cs-fixer", "PHP-CS-Fixer", "Formatação", "vendor/bin/php-cs-fixer fix"],
  ["laravel/pint", "Pint", "Formatação", "vendor/bin/pint"],
];

const FRAMEWORKS: [string, string][] = [
  ["laravel/framework", "Laravel"],
  ["symfony/framework-bundle", "Symfony"],
  ["slim/slim", "Slim"],
];

export const composerDetector: Detector = {
  name: "composer",
  detect(ctx) {
    const raw = ctx.readText("composer.json");
    if (raw === null) return null;
    let pkg: ComposerJson;
    try {
      pkg = JSON.parse(raw) as ComposerJson;
    } catch {
      return null;
    }
    const require = pkg.require ?? {};
    const dev = pkg["require-dev"] ?? {};
    const scripts = pkg.scripts ?? {};

    const commands: Command[] = [{ label: "Instalar", run: "composer install" }];
    const used = new Set<CommandLabel>();
    for (const [script, label] of SCRIPT_LABELS) {
      if (scripts[script] === undefined || used.has(label)) continue;
      used.add(label);
      commands.push({ label, run: script === "test" ? "composer test" : `composer run ${script}` });
    }
    const quality: string[] = [];
    for (const [dep, toolName, label, run] of TOOLS) {
      if (!dev[dep] && !require[dep]) continue;
      if (label !== "Testes") quality.push(toolName);
      if (used.has(label)) continue;
      used.add(label);
      commands.push({ label, run });
    }
    // Mantém a ordem canônica dos rótulos (Instalar, Testes, Lint, Formatação...).
    const order: CommandLabel[] = ["Instalar", "Testes", "Lint", "Formatação", "Todos os checks"];
    commands.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label));

    const php = require.php;
    const frameworks = FRAMEWORKS.filter(([dep]) => require[dep]).map(([, label]) => label);
    return {
      name: pkg.name?.split("/").pop(),
      stack: [
        `PHP${php ? ` ${php}` : ""} (Composer)${frameworks.length ? ` — ${frameworks.join(", ")}` : ""}`,
      ],
      commands,
      conventions: quality.length ? [`Lint/format PHP: ${quality.join(", ")}.`] : [],
    };
  },
};
