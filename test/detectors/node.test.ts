import { describe, expect, it } from "vitest";
import { nodeDetector } from "../../src/detectors/node.js";
import { ctxFor } from "../helpers.js";

describe("nodeDetector", () => {
  it("ignora repositório sem package.json", () => {
    expect(nodeDetector.detect(ctxFor("go-service"))).toBeNull();
  });

  it("usa o gerenciador de pacotes do lockfile e mapeia scripts conhecidos", () => {
    const f = nodeDetector.detect(ctxFor("node-ts-app"));
    expect(f?.name).toBe("loja-exemplo");
    expect(f?.commands).toEqual([
      { label: "Instalar", run: "pnpm install" },
      { label: "Build", run: "pnpm run build" },
      { label: "Testes", run: "pnpm test" },
      { label: "Lint", run: "pnpm run lint" },
      { label: "Formatação", run: "pnpm run format" },
      { label: "Typecheck", run: "pnpm run typecheck" },
      { label: "Executar", run: "pnpm run dev" },
    ]);
  });

  it("descreve a stack com TypeScript, versão do Node e frameworks", () => {
    const f = nodeDetector.detect(ctxFor("node-ts-app"));
    expect(f?.stack).toEqual(["TypeScript (Node.js >=22, pnpm) — Express, Vitest"]);
  });

  it("reporta linters e formatadores configurados", () => {
    const f = nodeDetector.detect(ctxFor("node-ts-app"));
    expect(f?.conventions).toEqual(["Lint/format JS/TS: ESLint, Prettier."]);
  });
});
