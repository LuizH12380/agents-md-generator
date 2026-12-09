import type { Detector } from "../types.js";

const PATTERN = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([^)]+\))?!?: \S/;
const MIN_COMMITS = 5;
const THRESHOLD = 0.6;
const WINDOW = 50;

export const conventionalCommitsDetector: Detector = {
  name: "conventional-commits",
  detect(ctx) {
    const subjects = ctx.gitLog().slice(0, WINDOW);
    if (subjects.length < MIN_COMMITS) return null;
    const matches = subjects.filter((s) => PATTERN.test(s)).length;
    if (matches / subjects.length < THRESHOLD) return null;
    return {
      conventions: [
        {
          pt: "Commits seguem Conventional Commits (`tipo(escopo): descrição`).",
          en: "Commits follow Conventional Commits (`type(scope): description`).",
        },
      ],
    };
  },
};
