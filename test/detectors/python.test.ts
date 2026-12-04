import { describe, expect, it } from "vitest";
import { pythonDetector } from "../../src/detectors/python.js";
import { ctxFor } from "../helpers.js";

describe("pythonDetector", () => {
  it("ignora repositório sem pyproject.toml", () => {
    expect(pythonDetector.detect(ctxFor("node-ts-app"))).toBeNull();
  });

  it("detecta comandos via uv a partir das seções [tool.*]", () => {
    const f = pythonDetector.detect(ctxFor("python-uv-app"));
    expect(f?.name).toBe("app-exemplo");
    expect(f?.commands).toEqual([
      { label: "Instalar", run: "uv sync" },
      { label: "Testes", run: "uv run pytest" },
      { label: "Lint", run: "uv run ruff check ." },
      { label: "Formatação", run: "uv run ruff format ." },
      { label: "Typecheck", run: "uv run mypy ." },
    ]);
  });

  it("descreve stack e linters", () => {
    const f = pythonDetector.detect(ctxFor("python-uv-app"));
    expect(f?.stack).toEqual(["Python >=3.12 (uv) — FastAPI"]);
    expect(f?.conventions).toEqual(["Lint/format Python: Ruff, mypy."]);
  });
});
