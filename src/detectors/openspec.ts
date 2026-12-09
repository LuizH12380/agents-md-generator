import type { Detector } from "../types.js";

export const openspecDetector: Detector = {
  name: "openspec",
  detect(ctx) {
    if (!ctx.isDir("openspec")) return null;
    return {
      conventions: [
        {
          pt: "Mudanças de comportamento seguem OpenSpec: proposta e spec delta em `openspec/changes/` antes do código; specs vigentes em `openspec/specs/`.",
          en: "Behavior changes follow OpenSpec: proposal and spec delta in `openspec/changes/` before the code; current specs in `openspec/specs/`.",
        },
      ],
    };
  },
};
