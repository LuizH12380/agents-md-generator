import { describe, expect, it } from "vitest";
import { dockerDetector } from "../../src/detectors/docker.js";
import { ctxFor, memCtx } from "../helpers.js";

describe("dockerDetector", () => {
  it("ignora repositório sem Dockerfile nem Compose", () => {
    expect(dockerDetector.detect(ctxFor("go-service"))).toBeNull();
  });

  it("com Compose sugere docker compose e lista os serviços", () => {
    const f = dockerDetector.detect(ctxFor("docker-compose-app"));
    expect(f?.stack).toEqual(["Docker (Dockerfile, Compose)"]);
    expect(f?.commands).toEqual([{ label: "Executar", run: "docker compose up --build" }]);
    expect(f?.conventions).toEqual([
      {
        pt: "Docker Compose define os serviços `api`, `db`.",
        en: "Docker Compose defines the services `api`, `db`.",
      },
    ]);
  });

  it("só com Dockerfile sugere docker build com o nome da pasta", () => {
    const f = dockerDetector.detect(ctxFor("dockerfile-only"));
    expect(f?.stack).toEqual(["Docker (Dockerfile)"]);
    expect(f?.commands).toEqual([{ label: "Build", run: "docker build -t dockerfile-only ." }]);
    expect(f?.conventions).toEqual([]);
  });

  it("aceita docker-compose.yml legado com indentação de 4 espaços", () => {
    const f = dockerDetector.detect(
      memCtx({
        "docker-compose.yml": "version: '3'\nservices:\n    cache:\n        image: redis\n",
      }),
    );
    expect(f?.stack).toEqual(["Docker (Compose)"]);
    expect(f?.conventions).toEqual([
      {
        pt: "Docker Compose define os serviços `cache`.",
        en: "Docker Compose defines the services `cache`.",
      },
    ]);
  });
});
