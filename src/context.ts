import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { RepoContext } from "./types.js";

export interface ContextOptions {
  gitLog?: () => string[];
}

const GIT_LOG_LIMIT = 50;

function readGitLog(root: string): string[] {
  // Só lê o histórico se o próprio caminho for a raiz de um repositório git;
  // evita herdar o log de um repositório pai (ex.: fixtures dentro deste repo).
  if (!existsSync(join(root, ".git"))) return [];
  try {
    const out = execFileSync(
      "git",
      ["-C", root, "log", "-n", String(GIT_LOG_LIMIT), "--format=%s"],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      },
    );
    return out.split("\n").filter((l) => l.trim() !== "");
  } catch {
    return [];
  }
}

export function createContext(root: string, opts: ContextOptions = {}): RepoContext {
  const abs = (rel: string) => join(root, rel);
  let cachedLog: string[] | undefined;
  return {
    root,
    exists: (rel) => existsSync(abs(rel)),
    isDir: (rel) => {
      try {
        return statSync(abs(rel)).isDirectory();
      } catch {
        return false;
      }
    },
    readText: (rel) => {
      try {
        return readFileSync(abs(rel), "utf8");
      } catch {
        return null;
      }
    },
    list: (rel) => {
      try {
        return readdirSync(abs(rel)).sort();
      } catch {
        return [];
      }
    },
    gitLog: () => {
      cachedLog ??= opts.gitLog ? opts.gitLog() : readGitLog(root);
      return cachedLog;
    },
  };
}
