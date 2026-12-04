import { describe, expect, it } from "vitest";
import { structureDetector } from "../../src/detectors/structure.js";
import { ctxFor } from "../helpers.js";

describe("structureDetector", () => {
  it("lista pastas de primeiro nível com descrição, ignorando ocultas", () => {
    const f = structureDetector.detect(ctxFor("go-service"));
    expect(f?.structure).toEqual([
      { path: "cmd", description: "pontos de entrada (binários)" },
      { path: "internal", description: "pacotes internos" },
    ]);
  });

  it("ignora artefatos de build como target/", () => {
    const f = structureDetector.detect(ctxFor("polyglot"));
    expect(f?.structure?.map((s) => s.path)).not.toContain("target");
  });

  it("retorna null quando não há pastas", () => {
    expect(structureDetector.detect(ctxFor("empty-repo"))).toBeNull();
  });
});
