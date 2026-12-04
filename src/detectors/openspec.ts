import type { Detector } from "../types.js";

export const openspecDetector: Detector = {
  name: "openspec",
  detect(ctx) {
    if (!ctx.isDir("openspec")) return null;
    return {
      conventions: [
        "Mudanças de comportamento seguem OpenSpec: proposta e spec delta em `openspec/changes/` antes do código; specs vigentes em `openspec/specs/`.",
      ],
    };
  },
};
