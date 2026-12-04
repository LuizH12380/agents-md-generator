import { hasSection, parseMiniToml } from "../toml.js";
import type { Detector } from "../types.js";

export const rustDetector: Detector = {
  name: "rust",
  detect(ctx) {
    const text = ctx.readText("Cargo.toml");
    if (text === null) return null;
    const toml = parseMiniToml(text);
    const edition = toml.get("package", "edition") ?? toml.get("workspace.package", "edition");
    const details = [edition ? `edition ${edition}` : null, "Cargo"];
    if (hasSection(toml, "workspace")) details.push("workspace");
    return {
      name: toml.get("package", "name"),
      stack: [`Rust (${details.filter(Boolean).join(", ")})`],
      commands: [
        { label: "Build", run: "cargo build" },
        { label: "Testes", run: "cargo test" },
        { label: "Lint", run: "cargo clippy --all-targets -- -D warnings" },
        { label: "Formatação", run: "cargo fmt --check" },
      ],
    };
  },
};
