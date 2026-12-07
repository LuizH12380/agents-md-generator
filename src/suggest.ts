import { basename, resolve } from "node:path";
import { detectors as defaultDetectors } from "./detectors/index.js";
import { render } from "./render.js";
import type { Detector, Finding, RepoContext } from "./types.js";

export function detectAll(
  ctx: RepoContext,
  detectors: readonly Detector[] = defaultDetectors,
): Finding[] {
  return detectors.map((d) => d.detect(ctx)).filter((f): f is Finding => f !== null);
}

export function repoName(ctx: RepoContext): string {
  return basename(resolve(ctx.root));
}

export function suggest(
  ctx: RepoContext,
  detectors: readonly Detector[] = defaultDetectors,
): string {
  return render(detectAll(ctx, detectors), repoName(ctx));
}
