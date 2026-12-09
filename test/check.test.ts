import { describe, expect, it } from "vitest";
import { check, formatReport, toJson } from "../src/check.js";
import { suggest } from "../src/suggest.js";
import { ctxFor } from "./helpers.js";

const kinds = (issues: { kind: string }[]) => issues.map((i) => i.kind);

/** Remove uma seção `## Título` inteira do markdown. */
function dropSection(md: string, title: string): string {
  return md.replace(new RegExp(`## ${title}\\n[\\s\\S]*?(?=\\n## |$)`), "");
}

describe("check", () => {
  const ctx = ctxFor("node-ts-app");
  const fresh = suggest(ctx);

  it("não acusa problemas na própria sugestão", () => {
    const report = check(ctx, fresh);
    expect(report.problems).toEqual([]);
  });

  it("avisa sobre TODOs pendentes sem transformá-los em problema", () => {
    const report = check(ctx, fresh);
    expect(report.warnings).toEqual([
      {
        kind: "todo",
        severity: "warning",
        message: 'TODO pendente em "Regras do domínio"',
        title: "Regras do domínio",
      },
      {
        kind: "todo",
        severity: "warning",
        message: 'TODO pendente em "Nunca faça"',
        title: "Nunca faça",
      },
    ]);
  });

  it("aponta troca de gerenciador de pacotes (ausente + obsoleto)", () => {
    const stale = fresh.replaceAll("pnpm", "npm");
    const report = check(ctx, stale);
    expect(report.problems).toContainEqual({
      kind: "missing-command",
      severity: "problem",
      message: "comando ausente (Testes): `pnpm test`",
      label: "test",
      command: "pnpm test",
    });
    expect(report.problems).toContainEqual({
      kind: "stale-command",
      severity: "problem",
      message: 'comando obsoleto em "Comandos": `npm test` (o repositório não usa `npm`)',
      command: "npm test",
      tool: "npm",
    });
  });

  it("tolera comandos extras da mesma ferramenta e comandos movidos de seção", () => {
    const edited = fresh
      .replace("- Executar: `pnpm run dev`", "- E2E: `pnpm run e2e`")
      .replace(
        "## Regras do domínio",
        "## Regras do domínio\n\n- Suba o servidor com `pnpm run dev`.",
      );
    expect(check(ctx, edited).problems).toEqual([]);
  });

  it("ignora trechos entre crases que não são de ferramentas conhecidas", () => {
    const edited = fresh.replace("- Testes: `pnpm test`", "- Testes: `pnpm test` (veja `test/`)");
    expect(check(ctx, edited).problems).toEqual([]);
  });

  it("aponta seção com conteúdo detectável ausente", () => {
    const report = check(ctx, dropSection(fresh, "Estrutura"));
    expect(report.problems).toEqual([
      {
        kind: "missing-section",
        severity: "problem",
        message: 'seção ausente: "## Estrutura"',
        section: "structure",
        title: "Estrutura",
      },
    ]);
  });

  it("aponta a seção e os comandos quando ## Comandos é removida", () => {
    const report = check(ctx, dropSection(fresh, "Comandos"));
    expect(kinds(report.problems)).toContain("missing-section");
    expect(kinds(report.problems)).toContain("missing-command");
  });

  it("não exige as seções que seriam só TODO", () => {
    const trimmed = dropSection(dropSection(fresh, "Nunca faça"), "Regras do domínio");
    const report = check(ctx, trimmed);
    expect(report.problems).toEqual([]);
    expect(report.warnings).toEqual([]);
  });

  it("avisa sobre pasta detectada e não mencionada", () => {
    const report = check(ctx, fresh.replace("- `openspec/` — specs e mudanças (OpenSpec)\n", ""));
    expect(report.problems).toEqual([]);
    expect(report.warnings).toContainEqual({
      kind: "unmentioned-folder",
      severity: "warning",
      message: "pasta não mencionada: `openspec/`",
      path: "openspec",
    });
  });

  it("avisa quando o arquivo tem 60 linhas ou mais", () => {
    const long = `${fresh}${"\n- linha extra".repeat(40)}\n`;
    const report = check(ctx, long);
    const lines = long.trimEnd().split("\n").length;
    expect(report.warnings).toContainEqual({
      kind: "too-long",
      severity: "warning",
      message: `o arquivo tem ${lines} linhas (meta: menos de 60)`,
      lines,
      max: 60,
    });
  });
});

describe("formatReport", () => {
  it("no modo estrito explica que os avisos falham", () => {
    const text = formatReport(
      {
        problems: [],
        warnings: [
          {
            kind: "todo",
            severity: "warning",
            message: 'TODO pendente em "Nunca faça"',
            title: "Nunca faça",
          },
        ],
      },
      { strict: true },
    );
    expect(text).toBe(
      [
        "AGENTS.md com 1 aviso(s); no modo estrito (--strict) avisos também falham.",
        "",
        "Avisos:",
        '  - TODO pendente em "Nunca faça"',
        "",
      ].join("\n"),
    );
  });

  it("resume quando está em dia", () => {
    const text = formatReport({ problems: [], warnings: [] });
    expect(text).toBe("AGENTS.md em dia: comandos e seções conferem com o repositório.\n");
  });

  it("lista problemas e avisos", () => {
    const text = formatReport({
      problems: [
        {
          kind: "missing-command",
          severity: "problem",
          message: "comando ausente (Testes): `pnpm test`",
          label: "test",
          command: "pnpm test",
        },
      ],
      warnings: [
        {
          kind: "todo",
          severity: "warning",
          message: 'TODO pendente em "Nunca faça"',
          title: "Nunca faça",
        },
      ],
    });
    expect(text).toBe(
      [
        "AGENTS.md desatualizado: 1 problema(s), 1 aviso(s).",
        "",
        "Problemas:",
        "  - comando ausente (Testes): `pnpm test`",
        "",
        "Avisos:",
        '  - TODO pendente em "Nunca faça"',
        "",
      ].join("\n"),
    );
  });
});

describe("toJson", () => {
  const ctx = ctxFor("node-ts-app");
  const fresh = suggest(ctx);

  it("segue o contrato da schemaVersion 1 (docs/check-json.md)", () => {
    const json = toJson(check(ctx, fresh), { target: "app", strict: false });
    expect(Object.keys(json)).toEqual([
      "schemaVersion",
      "target",
      "file",
      "status",
      "strict",
      "exitCode",
      "summary",
      "problems",
      "warnings",
    ]);
    expect(json).toMatchObject({
      schemaVersion: 1,
      target: "app",
      file: "AGENTS.md",
      status: "warnings",
      strict: false,
      exitCode: 0,
      summary: { problems: 0, warnings: 2 },
      problems: [],
    });
  });

  it("marca outdated e exitCode 1 quando há problemas", () => {
    const json = toJson(check(ctx, fresh.replaceAll("pnpm", "npm")), {
      target: ".",
      strict: false,
    });
    expect(json.status).toBe("outdated");
    expect(json.exitCode).toBe(1);
    expect(json.problems).toContainEqual(
      expect.objectContaining({ kind: "missing-command", label: "test", command: "pnpm test" }),
    );
  });

  it("marca ok quando não há problemas nem avisos", () => {
    const json = toJson({ problems: [], warnings: [] }, { target: ".", strict: false });
    expect(json.status).toBe("ok");
    expect(json.exitCode).toBe(0);
  });

  it("no modo estrito avisos também resultam em exitCode 1", () => {
    const json = toJson(check(ctx, fresh), { target: ".", strict: true });
    expect(json.status).toBe("warnings");
    expect(json.strict).toBe(true);
    expect(json.exitCode).toBe(1);
  });

  it("representa AGENTS.md ausente como problema missing-file", () => {
    const json = toJson(null, { target: ".", strict: false });
    expect(json.status).toBe("missing");
    expect(json.exitCode).toBe(1);
    expect(json.problems).toEqual([
      {
        kind: "missing-file",
        severity: "problem",
        message: "AGENTS.md não encontrado",
        path: "AGENTS.md",
      },
    ]);
  });
});

describe("check em AGENTS.md em inglês", () => {
  const ctx = ctxFor("node-ts-app");
  const fresh = suggest(ctx, { lang: "en" });

  it("não acusa problemas na sugestão gerada com --lang en", () => {
    const report = check(ctx, fresh);
    expect(report.problems).toEqual([]);
    expect(report.warnings.map((w) => w.message)).toEqual([
      'TODO pendente em "Domain rules"',
      'TODO pendente em "Never do"',
    ]);
  });

  it("aponta seção ausente com o título em inglês e o id estável", () => {
    const report = check(ctx, dropSection(fresh, "Structure"));
    expect(report.problems).toEqual([
      {
        kind: "missing-section",
        severity: "problem",
        message: 'seção ausente: "## Structure"',
        section: "structure",
        title: "Structure",
      },
    ]);
  });

  it("aponta comando obsoleto dentro de ## Commands", () => {
    const report = check(ctx, fresh.replaceAll("pnpm", "npm"));
    expect(report.problems).toContainEqual({
      kind: "stale-command",
      severity: "problem",
      message: 'comando obsoleto em "Commands": `npm test` (o repositório não usa `npm`)',
      command: "npm test",
      tool: "npm",
    });
  });
});
