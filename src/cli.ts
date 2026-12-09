import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { check, exitCode, formatReport, toJson } from "./check.js";
import { createContext } from "./context.js";
import { isLang, LANGS } from "./i18n.js";
import { suggest } from "./suggest.js";

export interface Streams {
  stdout(text: string): void;
  stderr(text: string): void;
}

export const CLAUDE_MD = "@AGENTS.md\n";

const USAGE = `Uso:
  agents-md suggest [caminho] [opções]
  agents-md check [caminho] [--json] [--strict]

suggest  imprime no stdout um AGENTS.md sugerido para o repositório em [caminho] (padrão: .).
check    compara o AGENTS.md existente com a sugestão atual e aponta comandos e seções
         desatualizados. Sai com 1 se houver problemas (útil no CI), 0 se estiver em dia.

Opções do suggest:
  --write    grava AGENTS.md na raiz do repositório (não sobrescreve)
  --force    com --write, sobrescreve arquivos existentes
  --claude   com --write, grava também um CLAUDE.md que só importa o AGENTS.md
  --lang     idioma do AGENTS.md gerado: pt (padrão) ou en

Opções do check:
  --json     imprime o resultado como JSON estável (schemaVersion 1; ver docs/check-json.md)
  --strict   falha (código 1) também quando há avisos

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
    if (values.write || values.claude || values.force || values.lang !== undefined) {
      io.stderr("aviso: --write, --force, --claude e --lang não se aplicam ao check\n");
    }
    return runCheck(root, target, io, { json: values.json, strict: values.strict });
  }

  if (values.json || values.strict) {
    io.stderr("aviso: --json e --strict só se aplicam ao check\n");
  }
  const lang = values.lang ?? "pt";
  if (!isLang(lang)) {
    io.stderr(`erro: idioma não suportado: ${lang} (use ${LANGS.join(" ou ")})\n`);
    return 2;
  }
  const content = suggest(createContext(root), { lang });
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

interface CheckOptions {
  json: boolean;
  strict: boolean;
}

function runCheck(root: string, target: string, io: Streams, opts: CheckOptions): number {
  const existing = existsSync(join(root, "AGENTS.md"))
    ? readFileSync(join(root, "AGENTS.md"), "utf8")
    : null;
  if (opts.json) {
    const result = toJson(existing === null ? null : check(createContext(root), existing), {
      target,
      strict: opts.strict,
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
  io.stdout(formatReport(report, { strict: opts.strict }));
  if (report.problems.length > 0) {
    io.stdout(`\nVeja a sugestão atual com: agents-md suggest ${target}\n`);
  }
  return exitCode(report, opts.strict);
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
      strict: { type: "boolean", default: false },
      lang: { type: "string" },
      help: { type: "boolean", short: "h", default: false },
      version: { type: "boolean", short: "v", default: false },
    },
  });
}
