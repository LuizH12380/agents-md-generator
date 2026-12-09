import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { run } from "../src/cli.js";
import { fixturePath } from "./helpers.js";

function capture() {
  const io = { out: "", err: "" };
  return {
    io,
    streams: {
      stdout: (s: string) => {
        io.out += s;
      },
      stderr: (s: string) => {
        io.err += s;
      },
    },
  };
}

function tmpCopy(name: string): string {
  const dir = mkdtempSync(join(tmpdir(), "agents-md-"));
  cpSync(fixturePath(name), dir, { recursive: true });
  return dir;
}

describe("agents-md suggest", () => {
  it("imprime a sugestão no stdout sem criar arquivos", () => {
    const dir = tmpCopy("node-ts-app");
    const before = readdirSync(dir).sort();
    const { io, streams } = capture();
    expect(run(["suggest", dir], streams)).toBe(0);
    expect(io.out).toContain("pnpm test");
    expect(io.out).toContain("TypeScript");
    expect(readdirSync(dir).sort()).toEqual(before);
  });

  it("retorna 2 para caminho inexistente", () => {
    const { io, streams } = capture();
    expect(run(["suggest", "./nao-existe-xyz"], streams)).toBe(2);
    expect(io.err).toMatch(/nao-existe-xyz/);
  });

  it("retorna 2 para comando desconhecido", () => {
    const { streams } = capture();
    expect(run(["gerar", "."], streams)).toBe(2);
  });

  it("--help imprime o uso e retorna 0", () => {
    const { io, streams } = capture();
    expect(run(["--help"], streams)).toBe(0);
    expect(io.out).toContain("agents-md suggest");
  });

  it("avisa que --json e --strict só se aplicam ao check", () => {
    const dir = tmpCopy("go-service");
    const { io, streams } = capture();
    expect(run(["suggest", dir, "--json", "--strict"], streams)).toBe(0);
    expect(io.err).toContain("--json e --strict só se aplicam ao check");
    expect(io.out).toContain("go test ./...");
  });

  it("--lang en imprime a sugestão em inglês", () => {
    const dir = tmpCopy("go-service");
    const { io, streams } = capture();
    expect(run(["suggest", dir, "--lang", "en"], streams)).toBe(0);
    expect(io.out).toContain("## Commands");
    expect(io.out).toContain("- Test: `go test ./...`");
  });

  it("--lang com idioma não suportado retorna 2", () => {
    const dir = tmpCopy("go-service");
    const { io, streams } = capture();
    expect(run(["suggest", dir, "--lang", "fr"], streams)).toBe(2);
    expect(io.out).toBe("");
    expect(io.err).toContain("idioma não suportado: fr (use pt ou en)");
  });

  it("--write --lang en grava o AGENTS.md em inglês", () => {
    const dir = tmpCopy("go-service");
    expect(run(["suggest", dir, "--write", "--lang", "en"], capture().streams)).toBe(0);
    expect(readFileSync(join(dir, "AGENTS.md"), "utf8")).toContain("## Never do");
  });

  it("--write cria AGENTS.md quando não existe", () => {
    const dir = tmpCopy("go-service");
    const { streams } = capture();
    expect(run(["suggest", dir, "--write"], streams)).toBe(0);
    expect(readFileSync(join(dir, "AGENTS.md"), "utf8")).toContain("go test ./...");
  });

  it("--write não sobrescreve AGENTS.md existente", () => {
    const dir = tmpCopy("go-service");
    writeFileSync(join(dir, "AGENTS.md"), "original\n");
    const { io, streams } = capture();
    expect(run(["suggest", dir, "--write"], streams)).toBe(1);
    expect(readFileSync(join(dir, "AGENTS.md"), "utf8")).toBe("original\n");
    expect(io.err).toContain("--force");
  });

  it("--write --force sobrescreve", () => {
    const dir = tmpCopy("go-service");
    writeFileSync(join(dir, "AGENTS.md"), "original\n");
    const { streams } = capture();
    expect(run(["suggest", dir, "--write", "--force"], streams)).toBe(0);
    expect(readFileSync(join(dir, "AGENTS.md"), "utf8")).toContain("go test ./...");
  });

  it("--claude cria CLAUDE.md que só importa o AGENTS.md", () => {
    const dir = tmpCopy("rust-cli");
    const { streams } = capture();
    expect(run(["suggest", dir, "--write", "--claude"], streams)).toBe(0);
    expect(readFileSync(join(dir, "CLAUDE.md"), "utf8")).toBe("@AGENTS.md\n");
  });

  it("não grava nada se CLAUDE.md já existe sem --force", () => {
    const dir = tmpCopy("rust-cli");
    writeFileSync(join(dir, "CLAUDE.md"), "meu\n");
    const { streams } = capture();
    expect(run(["suggest", dir, "--write", "--claude"], streams)).toBe(1);
    expect(existsSync(join(dir, "AGENTS.md"))).toBe(false);
    expect(readFileSync(join(dir, "CLAUDE.md"), "utf8")).toBe("meu\n");
  });
});

describe("agents-md check", () => {
  it("retorna 0 quando o AGENTS.md está em dia", () => {
    const dir = tmpCopy("go-service");
    expect(run(["suggest", dir, "--write"], capture().streams)).toBe(0);
    const { io, streams } = capture();
    expect(run(["check", dir], streams)).toBe(0);
    expect(io.out).toContain("AGENTS.md em dia");
  });

  it("retorna 1 e lista o problema quando um comando ficou desatualizado", () => {
    const dir = tmpCopy("go-service");
    run(["suggest", dir, "--write"], capture().streams);
    const path = join(dir, "AGENTS.md");
    const before = readFileSync(path, "utf8").replace("golangci-lint run", "go vet ./...");
    writeFileSync(path, before);
    const { io, streams } = capture();
    expect(run(["check", dir], streams)).toBe(1);
    expect(io.out).toContain("comando ausente (Lint): `golangci-lint run`");
    expect(io.out).toContain(`agents-md suggest ${dir}`);
    expect(readFileSync(path, "utf8")).toBe(before);
  });

  it("retorna 1 quando não há AGENTS.md", () => {
    const dir = tmpCopy("go-service");
    const { io, streams } = capture();
    expect(run(["check", dir], streams)).toBe(1);
    expect(io.err).toContain("--write");
  });

  it("retorna 2 para caminho inexistente", () => {
    const { io, streams } = capture();
    expect(run(["check", "./nao-existe-xyz"], streams)).toBe(2);
    expect(io.err).toMatch(/nao-existe-xyz/);
  });

  it("--json imprime um objeto JSON estável e mantém o exit code", () => {
    const dir = tmpCopy("go-service");
    run(["suggest", dir, "--write"], capture().streams);
    const path = join(dir, "AGENTS.md");
    writeFileSync(path, readFileSync(path, "utf8").replace("golangci-lint run", "go vet ./..."));
    const { io, streams } = capture();
    expect(run(["check", dir, "--json"], streams)).toBe(1);
    const json = JSON.parse(io.out);
    expect(json.schemaVersion).toBe(1);
    expect(json.status).toBe("outdated");
    expect(json.exitCode).toBe(1);
    expect(json.problems).toContainEqual(
      expect.objectContaining({
        kind: "missing-command",
        label: "lint",
        command: "golangci-lint run",
      }),
    );
    expect(io.out).not.toContain("Veja a sugestão atual");
  });

  it("--json com AGENTS.md ausente ainda imprime JSON", () => {
    const dir = tmpCopy("go-service");
    const { io, streams } = capture();
    expect(run(["check", dir, "--json"], streams)).toBe(1);
    const json = JSON.parse(io.out);
    expect(json.status).toBe("missing");
    expect(json.problems[0].kind).toBe("missing-file");
  });

  it("--json com caminho inexistente não imprime nada no stdout", () => {
    const { io, streams } = capture();
    expect(run(["check", "./nao-existe-xyz", "--json"], streams)).toBe(2);
    expect(io.out).toBe("");
    expect(io.err).toMatch(/nao-existe-xyz/);
  });

  it("--strict falha quando só há avisos", () => {
    const dir = tmpCopy("go-service");
    run(["suggest", dir, "--write"], capture().streams);
    expect(run(["check", dir], capture().streams)).toBe(0);
    const { io, streams } = capture();
    expect(run(["check", dir, "--strict"], streams)).toBe(1);
    expect(io.out).toContain("--strict");
    expect(io.out).toContain("TODO pendente");
  });

  it("--strict passa quando não há problemas nem avisos", () => {
    const dir = tmpCopy("go-service");
    run(["suggest", dir, "--write"], capture().streams);
    const path = join(dir, "AGENTS.md");
    writeFileSync(path, readFileSync(path, "utf8").replace(/<!-- TODO:[^>]*-->/g, "- ok"));
    const { io, streams } = capture();
    expect(run(["check", dir, "--strict"], streams)).toBe(0);
    expect(io.out).toContain("AGENTS.md em dia");
  });

  it("--strict com --json reflete o exit code no JSON", () => {
    const dir = tmpCopy("go-service");
    run(["suggest", dir, "--write"], capture().streams);
    const { io, streams } = capture();
    expect(run(["check", dir, "--json", "--strict"], streams)).toBe(1);
    const json = JSON.parse(io.out);
    expect(json).toMatchObject({ status: "warnings", strict: true, exitCode: 1 });
  });

  it("--help menciona o check", () => {
    const { io, streams } = capture();
    run(["--help"], streams);
    expect(io.out).toContain("agents-md check");
  });
});
