import { describe, expect, it } from "vitest";
import { gradleDetector } from "../../src/detectors/gradle.js";
import { ctxFor } from "../helpers.js";

describe("gradleDetector", () => {
  it("ignora repositório sem build.gradle", () => {
    expect(gradleDetector.detect(ctxFor("java-maven"))).toBeNull();
  });

  it("detecta Kotlin DSL, wrapper, toolchain, Spring Boot e Spotless", () => {
    const f = gradleDetector.detect(ctxFor("java-gradle"));
    expect(f?.name).toBe("estoque-service");
    expect(f?.stack).toEqual(["Kotlin (Gradle, Kotlin DSL, JDK 21) — Spring Boot"]);
    expect(f?.commands).toEqual([
      { label: "Build", run: "./gradlew assemble" },
      { label: "Testes", run: "./gradlew test" },
      { label: "Formatação", run: "./gradlew spotlessApply" },
      { label: "Todos os checks", run: "./gradlew check" },
      { label: "Executar", run: "./gradlew bootRun" },
    ]);
  });

  it("sem wrapper usa gradle e lê sourceCompatibility", () => {
    const f = gradleDetector.detect(ctxFor("gradle-plain"));
    expect(f?.name).toBeUndefined();
    expect(f?.stack).toEqual(["Java (Gradle, JDK 17)"]);
    expect(f?.commands).toEqual([
      { label: "Build", run: "gradle assemble" },
      { label: "Testes", run: "gradle test" },
      { label: "Todos os checks", run: "gradle check" },
    ]);
  });
});
