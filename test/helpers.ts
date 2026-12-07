import { fileURLToPath } from "node:url";
import { createContext } from "../src/context.js";
import type { RepoContext } from "../src/types.js";

export function fixturePath(name: string): string {
  return fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
}

export function ctxFor(name: string, gitLog: string[] = []): RepoContext {
  return createContext(fixturePath(name), { gitLog: () => gitLog });
}

/** Contexto em memória para casos pequenos que não justificam uma fixture em disco. */
export function memCtx(files: Record<string, string>, root = "/tmp/repo-em-memoria"): RepoContext {
  const dirs = new Set<string>(["."]);
  for (const path of Object.keys(files)) {
    const parts = path.split("/");
    for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join("/"));
  }
  return {
    root,
    exists: (rel) => rel in files || dirs.has(rel),
    isDir: (rel) => dirs.has(rel),
    readText: (rel) => files[rel] ?? null,
    list: (rel) => {
      const prefix = rel === "." ? "" : `${rel}/`;
      const names = new Set<string>();
      for (const p of [...Object.keys(files), ...dirs]) {
        if (p !== "." && p.startsWith(prefix)) {
          const rest = p.slice(prefix.length);
          if (rest) names.add(rest.split("/")[0] as string);
        }
      }
      return [...names].sort();
    },
    gitLog: () => [],
  };
}
