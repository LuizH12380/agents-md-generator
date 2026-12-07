# Tasks

## 1. Novos ecossistemas (TDD com fixtures)

- [ ] 1.1 Detector Maven (`pom.xml`, wrapper `mvnw`, versão do Java, Spring Boot) com fixture `java-maven`
- [ ] 1.2 Detector Gradle (`build.gradle[.kts]`, wrapper `gradlew`, Kotlin, toolchain) com fixture `java-gradle`
- [ ] 1.3 Detector Composer (`composer.json`, scripts, phpunit/phpstan/php-cs-fixer, Laravel/Symfony) com fixture `php-composer`
- [ ] 1.4 Detector Docker (`Dockerfile`, `compose.yaml`/`docker-compose.yml`, serviços) com fixture `docker-compose-app`
- [ ] 1.5 Registrar os detectores e manter o limite de 60 linhas na fixture `polyglot`

## 2. Comando check

- [ ] 2.1 Extrair `aggregate(findings)` do renderizador sem mudar a saída do `suggest`
- [ ] 2.2 `check(ctx, texto)` com problemas (comando ausente, comando obsoleto, seção ausente) e avisos (pasta, TODO, tamanho)
- [ ] 2.3 Subcomando `agents-md check [caminho]` com exit codes 0/1/2 e relatório legível

## 3. Distribuição e documentação

- [ ] 3.1 Script `prepare` para `npx github:LuizH12380/agents-md-generator` e teste manual
- [ ] 3.2 Passo de CI rodando `check` no próprio repositório (dogfooding)
- [ ] 3.3 ADR 0002 (check semântico) e README atualizado
