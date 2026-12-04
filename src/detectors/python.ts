import { hasSection, parseMiniToml } from "../toml.js";
import type { Command, Detector } from "../types.js";

const FRAMEWORKS: [RegExp, string][] = [
  [/["']django\b/i, "Django"],
  [/["']fastapi\b/i, "FastAPI"],
  [/["']flask\b/i, "Flask"],
];

export const pythonDetector: Detector = {
  name: "python",
  detect(ctx) {
    const text = ctx.readText("pyproject.toml");
    if (text === null) return null;
    const toml = parseMiniToml(text);

    let tool: "uv" | "poetry" | "pip";
    if (ctx.exists("uv.lock")) tool = "uv";
    else if (ctx.exists("poetry.lock") || hasSection(toml, "tool.poetry")) tool = "poetry";
    else tool = "pip";
    const prefix = tool === "pip" ? "python -m " : `${tool} run `;
    const install = { uv: "uv sync", poetry: "poetry install", pip: "pip install -e ." }[tool];

    const commands: Command[] = [{ label: "Instalar", run: install }];
    const tools: string[] = [];
    if (hasSection(toml, "tool.pytest") || /["']pytest\b/.test(text)) {
      commands.push({ label: "Testes", run: `${prefix}pytest` });
    }
    if (hasSection(toml, "tool.ruff")) {
      tools.push("Ruff");
      commands.push({ label: "Lint", run: `${prefix}ruff check .` });
      commands.push({ label: "Formatação", run: `${prefix}ruff format .` });
    } else if (hasSection(toml, "tool.black")) {
      tools.push("Black");
      commands.push({ label: "Formatação", run: `${prefix}black .` });
    }
    if (hasSection(toml, "tool.mypy")) {
      tools.push("mypy");
      commands.push({ label: "Typecheck", run: `${prefix}mypy .` });
    }

    const requires = toml.get("project", "requires-python");
    const toolName = { uv: "uv", poetry: "Poetry", pip: "pip" }[tool];
    const frameworks = FRAMEWORKS.filter(([re]) => re.test(text)).map(([, label]) => label);
    const stack = `Python${requires ? ` ${requires}` : ""} (${toolName})${frameworks.length ? ` — ${frameworks.join(", ")}` : ""}`;

    return {
      name: toml.get("project", "name") ?? toml.get("tool.poetry", "name"),
      stack: [stack],
      commands,
      conventions: tools.length ? [`Lint/format Python: ${tools.join(", ")}.`] : [],
    };
  },
};
