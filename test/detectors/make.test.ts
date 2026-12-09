import { describe, expect, it } from "vitest";
import { makeDetector } from "../../src/detectors/make.js";
import { ctxFor } from "../helpers.js";

describe("makeDetector", () => {
  it("ignora repositório sem Makefile", () => {
    expect(makeDetector.detect(ctxFor("node-ts-app"))).toBeNull();
  });

  it("mapeia só alvos conhecidos, ignorando variáveis e .PHONY", () => {
    const f = makeDetector.detect(ctxFor("make-only"));
    expect(f?.commands).toEqual([
      { label: "Build", run: "make build" },
      { label: "Testes", run: "make test" },
      { label: "Lint", run: "make lint" },
    ]);
    expect(f?.conventions).toEqual([
      {
        pt: "O `Makefile` é a interface canônica: prefira `make <alvo>` aos comandos diretos.",
        en: "The `Makefile` is the canonical interface: prefer `make <target>` over direct commands.",
      },
    ]);
  });
});
