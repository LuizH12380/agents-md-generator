import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { check, formatReport, toJson } from "./check.js";
import { createContext } from "./context.js";
import { suggest } from "./suggest.js";

export interface Streams {
  stdout(text: string): void;
  stderr(text: string): void;
}

export const CLAUDE_MD = "@AGENTS.md\n";

const USAGE = `Uso:
  agents-md suggest [caminho] [opções]
  agents-md check [caminho] [--json]

suggest  imprime no stdout um AGENTS.md sugerido para o repositório em [caminho] (padrão: .).
check    compara o AGENTS.md existente com a sugestão atual e aponta comandos e seções
         desatualizados. Sai com 1 se houver problemas (útil no CI), 0 se estiver em dia.

Opções do suggest:
  --write    grava AGENTS.md na raiz do repositório (não sobrescreve)
  --force    com --write, sobrescreve arquivos existentes
  --claude   com --write, grava também um CLAUDE.md que só importa o AGENTS.md

Opções do check:
  --json     imprime o resultado como JSON estável (schemaVersion 1; ver docs/check-json.md)

  -h, --help     mostra esta ajuda
  -v, --version  mostra a versão
`;

function version(): string {
  try {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    return String(pkg.version);
  } catch {
    return "desconhecida";
  }
}

/**
 * Executa a CLI e devolve o código de saída: 0 ok; 1 arquivo já existe (suggest) ou
 * AGENTS.md ausente/desatualizado (check); 2 uso inválido.
 */
export function run(argv: string[], io: Streams): number {
  let parsed: ReturnType<typeof parse>;
  try {
    parsed = parse(argv);
  } catch (err) {
    io.stderr(`erro: ${(err as Error).message}\n\n${USAGE}`);
    return 2;
  }
  const { values, positionals } = parsed;
  if (values.help) {
    io.stdout(USAGE);
    return 0;
  }
  if (values.version) {
    io.stdout(`${version()}\n`);
    return 0;
  }

  const [command, target = ".", ...extra] = positionals;
  if ((command !== "suggest" && command !== "check") || extra.length > 0) {
    io.stderr(`erro: comando inválido: ${positionals.join(" ") || "(vazio)"}\n\n${USAGE}`);
    return 2;
  }

  const root = resolve(target);
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    io.stderr(`erro: diretório não encontrado: ${target}\n`);
    return 2;
  }

  if (command === "check") {
    if (values.write || values.claude || values.force) {
      io.stderr("aviso: --write, --force e --claude não se aplicam ao check\n");
    }
    return runCheck(root, target, io, values.json);
  }

  const content = suggest(createContext(root));
  if (!values.write) {
    if (values.claude || values.force) {
      io.stderr("aviso: --claude e --force só têm efeito com --write\n");
    }
    io.stdout(content);
    return 0;
  }

  const files: [string, string][] = [["AGENTS.md", content]];
  if (values.claude) files.push(["CLAUDE.md", CLAUDE_MD]);

  // Verifica tudo antes de gravar qualquer coisa: ou grava todos, ou nenhum.
  const existing = files.filter(([name]) => existsSync(join(root, name))).map(([name]) => name);
  if (existing.length > 0 && !values.force) {
    io.stderr(`erro: ${existing.join(" e ")} já existe; use --force para sobrescrever.\n`);
    return 1;
  }
  for (const [name, text] of files) {
    writeFileSync(join(root, name), text);
    io.stderr(`gravado: ${join(root, name)}\n`);
  }
  return 0;
}

function runCheck(root: string, target: string, io: Streams, json: boolean): number {
  const existing = existsSync(join(root, "AGENTS.md"))
    ? readFileSync(join(root, "AGENTS.md"), "utf8")
    : null;
  if (json) {
    const result = toJson(existing === null ? null : check(createContext(root), existing), {
      target,
      strict: false,
    });
    io.stdout(`${JSON.stringify(result, null, 2)}\n`);
    return result.exitCode;
  }
  if (existing === null) {
    io.stderr(
      `erro: AGENTS.md não encontrado em ${root}; gere um com \`agents-md suggest ${target} --write\`.\n`,
    );
    return 1;
  }
  const report = check(createContext(root), existing);
  io.stdout(formatReport(report));
  if (report.problems.length === 0) return 0;
  io.stdout(`\nVeja a sugestão atual com: agents-md suggest ${target}\n`);
  return 1;
}

function parse(argv: string[]) {
  return parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      write: { type: "boolean", default: false },
      force: { type: "boolean", default: false },
      claude: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
      version: { type: "boolean", short: "v", default: false },
    },
  });
}
