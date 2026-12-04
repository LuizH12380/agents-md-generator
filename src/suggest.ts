import { basename, resolve } from "node:path";
import { detectors as defaultDetectors } from "./detectors/index.js";
import { render } from "./render.js";
import type { Detector, Finding, RepoContext } from "./types.js";

export function suggest(
  ctx: RepoContext,
  detectors: readonly Detector[] = defaultDetectors,
): string {
  const findings = detectors.map((d) => d.detect(ctx)).filter((f): f is Finding => f !== null);
  return render(findings, basename(resolve(ctx.root)));
}
