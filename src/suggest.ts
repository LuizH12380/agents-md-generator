import { basename, resolve } from "node:path";
import { detectors as defaultDetectors } from "./detectors/index.js";
import type { Lang } from "./i18n.js";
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

export interface SuggestOptions {
  lang?: Lang;
  detectors?: readonly Detector[];
}

export function suggest(ctx: RepoContext, opts: SuggestOptions = {}): string {
  const findings = detectAll(ctx, opts.detectors ?? defaultDetectors);
  return render(findings, repoName(ctx), opts.lang ?? "pt");
}
