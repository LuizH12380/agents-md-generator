import { describe, expect, it } from "vitest";
import { conventionalCommitsDetector } from "../../src/detectors/conventional-commits.js";
import { githubActionsDetector } from "../../src/detectors/github-actions.js";
import { openspecDetector } from "../../src/detectors/openspec.js";
import { ctxFor } from "../helpers.js";

const conventional = [
  "feat: adiciona login",
  "fix(api): corrige timeout",
  "docs: atualiza README",
  "chore!: remove Node 18",
  "test: cobre parser",
  "refactor(core): extrai módulo",
  "ci: adiciona cache",
  "build: atualiza tsc",
  "perf: reduz alocações",
  "Merge branch 'main'",
];

describe("conventionalCommitsDetector", () => {
  it("reconhece histórico majoritariamente convencional (9 de 10)", () => {
    const f = conventionalCommitsDetector.detect(ctxFor("empty-repo", conventional));
    expect(f?.conventions).toEqual([
      {
        pt: "Commits seguem Conventional Commits (`tipo(escopo): descrição`).",
        en: "Commits follow Conventional Commits (`type(scope): description`).",
      },
    ]);
  });

  it("não afirma a convenção com só 2 de 10", () => {
    const log = [
      ...conventional.slice(0, 2),
      ...Array.from({ length: 8 }, (_, i) => `ajuste ${i}`),
    ];
    expect(conventionalCommitsDetector.detect(ctxFor("empty-repo", log))).toBeNull();
  });

  it("exige pelo menos 5 commits", () => {
    expect(
      conventionalCommitsDetector.detect(ctxFor("empty-repo", conventional.slice(0, 4))),
    ).toBeNull();
  });
});

describe("githubActionsDetector", () => {
  it("lista os workflows em ordem alfabética", () => {
    const f = githubActionsDetector.detect(ctxFor("node-ts-app"));
    expect(f?.conventions).toEqual([
      {
        pt: "CI no GitHub Actions (`ci.yml`, `release.yml`): rode os mesmos checks localmente antes do push.",
        en: "CI on GitHub Actions (`ci.yml`, `release.yml`): run the same checks locally before pushing.",
      },
    ]);
  });

  it("ignora repositório sem workflows", () => {
    expect(githubActionsDetector.detect(ctxFor("go-service"))).toBeNull();
  });
});

describe("openspecDetector", () => {
  it("menciona OpenSpec quando existe openspec/", () => {
    const f = openspecDetector.detect(ctxFor("node-ts-app"));
    expect(f?.conventions).toEqual([
      {
        pt: "Mudanças de comportamento seguem OpenSpec: proposta e spec delta em `openspec/changes/` antes do código; specs vigentes em `openspec/specs/`.",
        en: "Behavior changes follow OpenSpec: proposal and spec delta in `openspec/changes/` before the code; current specs in `openspec/specs/`.",
      },
    ]);
  });

  it("ignora repositório sem openspec/", () => {
    expect(openspecDetector.detect(ctxFor("go-service"))).toBeNull();
  });
});
