import { describe, expect, it } from "vitest";
import { suggest } from "../src/suggest.js";
import { ctxFor, memCtx } from "./helpers.js";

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

describe("suggest --lang en", () => {
  it("gera o AGENTS.md em inglês, mantendo comandos e caminhos", () => {
    const out = suggest(ctxFor("node-ts-app"), { lang: "en" });
    expect(out).toBe(
      [
        "# AGENTS.md — loja-exemplo",
        "",
        "<!-- Suggested by agents-md-generator. Review it, cut what does not help and fill in the TODOs. -->",
        "",
        "## Stack",
        "",
        "- TypeScript (Node.js >=22, pnpm) — Express, Vitest",
        "",
        "## Commands",
        "",
        "- Install: `pnpm install`",
        "- Build: `pnpm run build`",
        "- Test: `pnpm test`",
        "- Lint: `pnpm run lint`",
        "- Format: `pnpm run format`",
        "- Typecheck: `pnpm run typecheck`",
        "- Run: `pnpm run dev`",
        "",
        "## Structure",
        "",
        "- `openspec/` — specs and changes (OpenSpec)",
        "- `src/` — source code",
        "- `test/` — tests",
        "",
        "## Conventions",
        "",
        "- Lint/format JS/TS: ESLint, Prettier.",
        "- CI on GitHub Actions (`ci.yml`, `release.yml`): run the same checks locally before pushing.",
        "- Behavior changes follow OpenSpec: proposal and spec delta in `openspec/changes/` before the code; current specs in `openspec/specs/`.",
        "",
        "## Domain rules",
        "",
        "<!-- TODO: invariants and business rules that the code does not make obvious. -->",
        "",
        "## Never do",
        "",
        "<!-- TODO: forbidden actions (e.g. editing applied migrations, committing secrets, skipping tests). -->",
        "",
      ].join("\n"),
    );
  });

  it("não deixa texto em português nem passa de 60 linhas com vários ecossistemas", () => {
    const out = suggest(ctxFor("polyglot", Array(20).fill("feat: x")), { lang: "en" });
    expect(out.split("\n").length).toBeLessThan(60);
    expect(out).not.toMatch(
      /Comandos|Estrutura|Convenções|Regras do domínio|Nunca faça|Instalar|Testes|Formatação|Executar|Todos os checks|e mais|código-fonte|Commits seguem|módulo/,
    );
  });

  it("traduz o rótulo de todos os checks", () => {
    expect(suggest(ctxFor("java-maven"), { lang: "en" })).toContain(
      "- All checks: `./mvnw verify`",
    );
  });

  it("traduz o aviso de itens cortados pelos limites", () => {
    const dirs = Object.fromEntries(
      Array.from({ length: 10 }, (_, i) => [`pasta${i}/arquivo.txt`, "x"]),
    );
    const out = suggest(memCtx(dirs), { lang: "en" });
    expect(out).toContain("- … and 2 more folders");
  });

  it("usa português por padrão", () => {
    const ctx = ctxFor("polyglot");
    expect(suggest(ctx)).toBe(suggest(ctx, { lang: "pt" }));
  });
});
