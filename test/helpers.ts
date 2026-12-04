import { fileURLToPath } from "node:url";
import { createContext } from "../src/context.js";
import type { RepoContext } from "../src/types.js";

export function fixturePath(name: string): string {
  return fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
}

export function ctxFor(name: string, gitLog: string[] = []): RepoContext {
  return createContext(fixturePath(name), { gitLog: () => gitLog });
}
