import { describe, expect, it } from "vitest";
import { rustDetector } from "../../src/detectors/rust.js";
import { ctxFor } from "../helpers.js";

describe("rustDetector", () => {
  it("ignora repositório sem Cargo.toml", () => {
    expect(rustDetector.detect(ctxFor("go-service"))).toBeNull();
  });

  it("detecta pacote, edição e comandos cargo", () => {
    const f = rustDetector.detect(ctxFor("rust-cli"));
    expect(f?.name).toBe("ferramenta-exemplo");
    expect(f?.stack).toEqual(["Rust (edition 2021, Cargo)"]);
    expect(f?.commands).toEqual([
      { label: "Build", run: "cargo build" },
      { label: "Testes", run: "cargo test" },
      { label: "Lint", run: "cargo clippy --all-targets -- -D warnings" },
      { label: "Formatação", run: "cargo fmt --check" },
    ]);
  });
});
