import type { Command, Detector } from "../types.js";

/** Primeiro valor de uma tag XML simples (`<tag>valor</tag>`). Não é um parser de XML — ver ADR 0001. */
function tag(xml: string, name: string): string | undefined {
  const escaped = name.replace(/\./g, "\\.");
  return new RegExp(`<${escaped}>\\s*([^<\\s]+)\\s*</${escaped}>`).exec(xml)?.[1];
}

export const mavenDetector: Detector = {
  name: "maven",
  detect(ctx) {
    const pom = ctx.readText("pom.xml");
    if (pom === null) return null;
    // O artifactId do projeto é o primeiro fora de <parent> e de <dependencies>/<build>.
    const own = pom
      .replace(/<parent>[\s\S]*?<\/parent>/g, "")
      .replace(/<dependencies>[\s\S]*?<\/dependencies>/g, "")
      .replace(/<build>[\s\S]*?<\/build>/g, "");
    const java =
      tag(pom, "java.version") ??
      tag(pom, "maven.compiler.release") ??
      tag(pom, "maven.compiler.source");
    const mvn = ctx.exists("mvnw") ? "./mvnw" : "mvn";
    const springBoot = pom.includes("spring-boot");

    const commands: Command[] = [
      { label: "Build", run: `${mvn} package -DskipTests` },
      { label: "Testes", run: `${mvn} test` },
    ];
    if (pom.includes("maven-checkstyle-plugin")) {
      commands.push({ label: "Lint", run: `${mvn} checkstyle:check` });
    }
    if (pom.includes("spotless-maven-plugin")) {
      commands.push({ label: "Formatação", run: `${mvn} spotless:apply` });
    }
    commands.push({ label: "Todos os checks", run: `${mvn} verify` });
    if (springBoot) commands.push({ label: "Executar", run: `${mvn} spring-boot:run` });

    return {
      name: tag(own, "artifactId"),
      stack: [`Java${java ? ` ${java}` : ""} (Maven)${springBoot ? " — Spring Boot" : ""}`],
      commands,
    };
  },
};
