import type { Detector } from "../types.js";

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

const DESCRIPTIONS: Record<string, string> = {
  api: "definições de API",
  app: "aplicação",
  bin: "executáveis",
  cmd: "pontos de entrada (binários)",
  docs: "documentação",
  examples: "exemplos",
  internal: "pacotes internos",
  lib: "código-fonte (biblioteca)",
  migrations: "migrações de banco",
  openspec: "specs e mudanças (OpenSpec)",
  pkg: "pacotes reutilizáveis",
  public: "arquivos estáticos",
  scripts: "scripts auxiliares",
  spec: "testes",
  src: "código-fonte",
  test: "testes",
  tests: "testes",
  __tests__: "testes",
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
