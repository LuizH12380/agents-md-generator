import type { Detector } from "../types.js";

export const githubActionsDetector: Detector = {
  name: "github-actions",
  detect(ctx) {
    const workflows = ctx.list(".github/workflows").filter((f) => /\.ya?ml$/.test(f));
    if (workflows.length === 0) return null;
    const names = workflows.map((w) => `\`${w}\``).join(", ");
    return {
      conventions: [
        {
          pt: `CI no GitHub Actions (${names}): rode os mesmos checks localmente antes do push.`,
          en: `CI on GitHub Actions (${names}): run the same checks locally before pushing.`,
        },
      ],
    };
  },
};
