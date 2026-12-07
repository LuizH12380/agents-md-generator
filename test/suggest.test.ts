import { describe, expect, it } from "vitest";
import { suggest } from "../src/suggest.js";
import { ctxFor } from "./helpers.js";

describe("suggest", () => {
  it("gera AGENTS.md com seções fixas e TODOs humanos", () => {
    const out = suggest(ctxFor("node-ts-app"));
    expect(out.startsWith("# AGENTS.md — loja-exemplo\n")).toBe(true);
    for (const h of ["## Stack", "## Comandos", "## Estrutura", "## Convenções"]) {
      expect(out).toContain(h);
    }
    expect(out).toMatch(/## Regras do domínio\n\n<!-- TODO:/);
    expect(out).toMatch(/## Nunca faça\n\n<!-- TODO:/);
    expect(out).toContain("- Testes: `pnpm test`");
    expect(out).toContain("- `src/` — código-fonte");
  });

  it("fica abaixo de 60 linhas mesmo com vários ecossistemas", () => {
    const out = suggest(ctxFor("polyglot", Array(20).fill("feat: x")));
    expect(out.split("\n").length).toBeLessThan(60);
    expect(out).toContain("make test");
    expect(out).toContain("cargo test");
    expect(out).toContain("composer test");
    expect(out).toContain("docker compose up --build");
  });

  it("é determinístico", () => {
    expect(suggest(ctxFor("polyglot"))).toBe(suggest(ctxFor("polyglot")));
  });

  it("deixa TODO quando nada é detectado e usa o nome da pasta", () => {
    const out = suggest(ctxFor("empty-repo"));
    expect(out.startsWith("# AGENTS.md — empty-repo\n")).toBe(true);
    expect(out).toMatch(/## Comandos\n\n<!-- TODO:/);
  });

  it("termina com exatamente uma quebra de linha", () => {
    const out = suggest(ctxFor("go-service"));
    expect(out.endsWith("\n")).toBe(true);
    expect(out.endsWith("\n\n")).toBe(false);
  });
});
