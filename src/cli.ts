import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { createContext } from "./context.js";
import { suggest } from "./suggest.js";

export interface Streams {
  stdout(text: string): void;
  stderr(text: string): void;
}

export const CLAUDE_MD = "@AGENTS.md\n";

const USAGE = `Uso:
  agents-md suggest [caminho] [opções]

Imprime no stdout um AGENTS.md sugerido para o repositório em [caminho] (padrão: .).

Opções:
  --write    grava AGENTS.md na raiz do repositório (não sobrescreve)
  --force    com --write, sobrescreve arquivos existentes
  --claude   com --write, grava também um CLAUDE.md que só importa o AGENTS.md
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

/** Executa a CLI e devolve o código de saída (0 ok, 1 arquivo existente, 2 uso inválido). */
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
  if (command !== "suggest" || extra.length > 0) {
    io.stderr(`erro: comando inválido: ${positionals.join(" ") || "(vazio)"}\n\n${USAGE}`);
    return 2;
  }

  const root = resolve(target);
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    io.stderr(`erro: diretório não encontrado: ${target}\n`);
    return 2;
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

function parse(argv: string[]) {
  return parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      write: { type: "boolean", default: false },
      force: { type: "boolean", default: false },
      claude: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
      version: { type: "boolean", short: "v", default: false },
    },
  });
}
