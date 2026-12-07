## MODIFIED Requirements

### Requirement: Detectar comandos de build, teste e lint
The generator SHALL detect build, test and lint commands from `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `Makefile`, `pom.xml`, `build.gradle`/`build.gradle.kts`, `composer.json` and Docker files (`Dockerfile`, `compose.yaml`, `docker-compose.yml`), using the package manager implied by the lockfile when one exists and the build tool wrapper (`mvnw`, `gradlew`) when it exists.

#### Scenario: Projeto Python com uv
- **WHEN** o repositório tem `pyproject.toml` com `[tool.pytest.ini_options]`, `[tool.ruff]` e um `uv.lock`
- **THEN** a seção de comandos lista `uv run pytest` e `uv run ruff check .`

#### Scenario: Projeto Go
- **WHEN** o repositório tem `go.mod`
- **THEN** a seção de comandos lista `go build ./...` e `go test ./...`

#### Scenario: Alvos de Makefile
- **WHEN** o repositório tem um `Makefile` com os alvos `build`, `test` e `lint`
- **THEN** a seção de comandos lista `make build`, `make test` e `make lint`

#### Scenario: Projeto Maven com wrapper
- **WHEN** o repositório tem `pom.xml` e `mvnw`
- **THEN** a seção de comandos lista `./mvnw test` e `./mvnw verify`

#### Scenario: Projeto Gradle com Kotlin DSL
- **WHEN** o repositório tem `build.gradle.kts` e `gradlew`
- **THEN** a seção de comandos lista `./gradlew test` e `./gradlew check`

#### Scenario: Projeto PHP com Composer
- **WHEN** o repositório tem `composer.json` com o script `test`
- **THEN** a seção de comandos lista `composer install` e `composer test`

#### Scenario: Projeto com Docker Compose
- **WHEN** o repositório tem `compose.yaml` com os serviços `api` e `db`
- **THEN** a seção de comandos lista `docker compose up --build` e as convenções citam os serviços `api` e `db`
