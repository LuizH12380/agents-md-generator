import type { Detector, Localized } from "../types.js";

const IGNORED = new Set([
  "node_modules",
  "dist",
  "build",
  "out",
  "target",
  "vendor",
  "coverage",
  "__pycache__",
  "venv",
  "tmp",
]);

const TESTS: Localized = { pt: "testes", en: "tests" };

const DESCRIPTIONS: Record<string, Localized> = {
  api: { pt: "definições de API", en: "API definitions" },
  app: { pt: "aplicação", en: "application" },
  bin: { pt: "executáveis", en: "executables" },
  cmd: { pt: "pontos de entrada (binários)", en: "entry points (binaries)" },
  docs: { pt: "documentação", en: "documentation" },
  examples: { pt: "exemplos", en: "examples" },
  internal: { pt: "pacotes internos", en: "internal packages" },
  lib: { pt: "código-fonte (biblioteca)", en: "source code (library)" },
  migrations: { pt: "migrações de banco", en: "database migrations" },
  openspec: { pt: "specs e mudanças (OpenSpec)", en: "specs and changes (OpenSpec)" },
  pkg: { pt: "pacotes reutilizáveis", en: "reusable packages" },
  public: { pt: "arquivos estáticos", en: "static files" },
  scripts: { pt: "scripts auxiliares", en: "helper scripts" },
  spec: TESTS,
  src: { pt: "código-fonte", en: "source code" },
  test: TESTS,
  tests: TESTS,
  __tests__: TESTS,
};

export const structureDetector: Detector = {
  name: "structure",
  detect(ctx) {
    const dirs = ctx
      .list(".")
      .filter((name) => !name.startsWith(".") && !IGNORED.has(name) && ctx.isDir(name));
    if (dirs.length === 0) return null;
    return {
      structure: dirs.map((path) => {
        const description = DESCRIPTIONS[path];
        return description ? { path, description } : { path };
      }),
    };
  },
};
