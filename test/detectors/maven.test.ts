import { describe, expect, it } from "vitest";
import { mavenDetector } from "../../src/detectors/maven.js";
import { ctxFor, memCtx } from "../helpers.js";

describe("mavenDetector", () => {
  it("ignora repositório sem pom.xml", () => {
    expect(mavenDetector.detect(ctxFor("go-service"))).toBeNull();
  });

  it("usa o wrapper, lê artifactId fora do <parent> e a versão do Java", () => {
    const f = mavenDetector.detect(ctxFor("java-maven"));
    expect(f?.name).toBe("pedidos-api");
    expect(f?.stack).toEqual(["Java 21 (Maven) — Spring Boot"]);
    expect(f?.commands).toEqual([
      { label: "Build", run: "./mvnw package -DskipTests" },
      { label: "Testes", run: "./mvnw test" },
      { label: "Lint", run: "./mvnw checkstyle:check" },
      { label: "Formatação", run: "./mvnw spotless:apply" },
      { label: "Todos os checks", run: "./mvnw verify" },
      { label: "Executar", run: "./mvnw spring-boot:run" },
    ]);
  });

  it("sem wrapper usa mvn e lê maven.compiler.release", () => {
    const f = mavenDetector.detect(
      memCtx({
        "pom.xml":
          "<project><artifactId>lib</artifactId><properties><maven.compiler.release>17</maven.compiler.release></properties></project>",
      }),
    );
    expect(f?.stack).toEqual(["Java 17 (Maven)"]);
    expect(f?.commands).toEqual([
      { label: "Build", run: "mvn package -DskipTests" },
      { label: "Testes", run: "mvn test" },
      { label: "Todos os checks", run: "mvn verify" },
    ]);
  });
});
