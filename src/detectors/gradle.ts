import type { Command, Detector } from "../types.js";

/** Versão do JDK declarada por toolchain, `jvmToolchain(N)` ou `sourceCompatibility`. */
function jdkVersion(build: string): string | undefined {
  return (
    /JavaLanguageVersion\.of\(\s*(\d+)\s*\)/.exec(build)?.[1] ??
    /jvmToolchain\(\s*(\d+)\s*\)/.exec(build)?.[1] ??
    /JavaVersion\.VERSION_(\d+)/.exec(build)?.[1] ??
    /sourceCompatibility\s*=\s*['"]?(\d+)/.exec(build)?.[1]
  );
}

export const gradleDetector: Detector = {
  name: "gradle",
  detect(ctx) {
    const kts = ctx.readText("build.gradle.kts");
    const build = kts ?? ctx.readText("build.gradle");
    if (build === null) return null;
    const settings = ctx.readText("settings.gradle.kts") ?? ctx.readText("settings.gradle") ?? "";
    const gradle = ctx.exists("gradlew") ? "./gradlew" : "gradle";
    const kotlin = /kotlin\(\s*"jvm"\s*\)|org\.jetbrains\.kotlin/.test(build);
    const springBoot = build.includes("org.springframework.boot");
    const jdk = jdkVersion(build);

    const commands: Command[] = [
      { label: "Build", run: `${gradle} assemble` },
      { label: "Testes", run: `${gradle} test` },
    ];
    if (build.includes("spotless")) {
      commands.push({ label: "Formatação", run: `${gradle} spotlessApply` });
    }
    commands.push({ label: "Todos os checks", run: `${gradle} check` });
    if (springBoot) commands.push({ label: "Executar", run: `${gradle} bootRun` });

    const details = ["Gradle", kts !== null ? "Kotlin DSL" : null, jdk ? `JDK ${jdk}` : null];
    return {
      name: /rootProject\.name\s*=\s*["']([^"']+)["']/.exec(settings)?.[1],
      stack: [
        `${kotlin ? "Kotlin" : "Java"} (${details.filter(Boolean).join(", ")})${springBoot ? " — Spring Boot" : ""}`,
      ],
      commands,
    };
  },
};
