import { describe, expect, it } from "vitest";
import { goDetector } from "../../src/detectors/go.js";
import { ctxFor } from "../helpers.js";

describe("goDetector", () => {
  it("ignora repositório sem go.mod", () => {
    expect(goDetector.detect(ctxFor("rust-cli"))).toBeNull();
  });

  it("detecta módulo, versão e comandos padrão com golangci-lint", () => {
    const f = goDetector.detect(ctxFor("go-service"));
    expect(f?.name).toBe("go-service");
    expect(f?.stack).toEqual([
      {
        pt: "Go 1.23 (módulo `example.com/go-service`)",
        en: "Go 1.23 (module `example.com/go-service`)",
      },
    ]);
    expect(f?.commands).toEqual([
      { label: "Build", run: "go build ./..." },
      { label: "Testes", run: "go test ./..." },
      { label: "Lint", run: "golangci-lint run" },
    ]);
  });
});
