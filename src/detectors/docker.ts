import { basename, resolve } from "node:path";
import type { Command, Detector, Text } from "../types.js";

const COMPOSE_FILES = ["compose.yaml", "compose.yml", "docker-compose.yml", "docker-compose.yaml"];

/** Nomes dos serviços de primeiro nível em `services:`. Leitura por indentação, não um parser YAML. */
export function composeServices(yaml: string): string[] {
  const services: string[] = [];
  let inServices = false;
  let indent: number | undefined;
  for (const line of yaml.split(/\r?\n/)) {
    if (line.trim() === "" || line.trim().startsWith("#")) continue;
    const lead = line.length - line.trimStart().length;
    if (lead === 0) {
      inServices = /^services:\s*$/.test(line);
      continue;
    }
    if (!inServices) continue;
    indent ??= lead;
    const m = /^\s*([A-Za-z0-9_.-]+):/.exec(line);
    if (lead === indent && m?.[1]) services.push(m[1]);
  }
  return services;
}

export const dockerDetector: Detector = {
  name: "docker",
  detect(ctx) {
    const dockerfile = ctx.exists("Dockerfile");
    const composeFile = COMPOSE_FILES.find((f) => ctx.exists(f));
    if (!dockerfile && composeFile === undefined) return null;

    const parts = [dockerfile ? "Dockerfile" : null, composeFile ? "Compose" : null];
    const commands: Command[] = [];
    const conventions: Text[] = [];
    if (composeFile) {
      commands.push({ label: "Executar", run: "docker compose up --build" });
      const services = composeServices(ctx.readText(composeFile) ?? "");
      if (services.length) {
        const list = services.map((s) => `\`${s}\``).join(", ");
        conventions.push({
          pt: `Docker Compose define os serviços ${list}.`,
          en: `Docker Compose defines the services ${list}.`,
        });
      }
    } else {
      const image = basename(resolve(ctx.root))
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, "-");
      commands.push({ label: "Build", run: `docker build -t ${image} .` });
    }
    return {
      stack: [`Docker (${parts.filter(Boolean).join(", ")})`],
      commands,
      conventions,
    };
  },
};
