import type { Detector } from "../types.js";

export const goDetector: Detector = {
  name: "go",
  detect(ctx) {
    const text = ctx.readText("go.mod");
    if (text === null) return null;
    const mod = /^module\s+(\S+)/m.exec(text)?.[1];
    const version = /^go\s+(\S+)/m.exec(text)?.[1];
    const golangci = [".golangci.yml", ".golangci.yaml", ".golangci.toml"].some((f) =>
      ctx.exists(f),
    );
    const base = `Go${version ? ` ${version}` : ""}`;
    const stack = mod
      ? { pt: `${base} (módulo \`${mod}\`)`, en: `${base} (module \`${mod}\`)` }
      : base;
    return {
      name: mod?.split("/").pop(),
      stack: [stack],
      commands: [
        { label: "Build", run: "go build ./..." },
        { label: "Testes", run: "go test ./..." },
        { label: "Lint", run: golangci ? "golangci-lint run" : "go vet ./..." },
      ],
    };
  },
};
