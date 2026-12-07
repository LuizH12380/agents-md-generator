import { describe, expect, it } from "vitest";
import { composerDetector } from "../../src/detectors/composer.js";
import { ctxFor, memCtx } from "../helpers.js";

describe("composerDetector", () => {
  it("ignora repositório sem composer.json", () => {
    expect(composerDetector.detect(ctxFor("go-service"))).toBeNull();
  });

  it("usa scripts do composer.json e cai para vendor/bin nas ferramentas de dev", () => {
    const f = composerDetector.detect(ctxFor("php-composer"));
    expect(f?.name).toBe("agenda");
    expect(f?.stack).toEqual(["PHP ^8.3 (Composer) — Laravel"]);
    expect(f?.commands).toEqual([
      { label: "Instalar", run: "composer install" },
      { label: "Testes", run: "composer test" },
      { label: "Lint", run: "vendor/bin/phpstan analyse" },
      { label: "Formatação", run: "vendor/bin/php-cs-fixer fix" },
    ]);
    expect(f?.conventions).toEqual(["Lint/format PHP: PHPStan, PHP-CS-Fixer."]);
  });

  it("prefere scripts nomeados e usa vendor/bin/phpunit sem script de teste", () => {
    const f = composerDetector.detect(
      memCtx({
        "composer.json": JSON.stringify({
          require: { "symfony/framework-bundle": "^7.0" },
          "require-dev": { "phpunit/phpunit": "^11.0" },
          scripts: { lint: "phpcs", "cs-fix": "php-cs-fixer fix" },
        }),
      }),
    );
    expect(f?.stack).toEqual(["PHP (Composer) — Symfony"]);
    expect(f?.commands).toEqual([
      { label: "Instalar", run: "composer install" },
      { label: "Testes", run: "vendor/bin/phpunit" },
      { label: "Lint", run: "composer run lint" },
      { label: "Formatação", run: "composer run cs-fix" },
    ]);
  });

  it("ignora composer.json inválido", () => {
    expect(composerDetector.detect(memCtx({ "composer.json": "{" }))).toBeNull();
  });
});
