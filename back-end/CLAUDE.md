# Back-end

Spring Boot 4 REST service on Java 21, built with Maven. The working rules and comment style in
the repository root `.claude/` also apply here.

## Commands

Run these from `back-end/`. Use the Maven wrapper rather than a system `mvn`. In PowerShell,
write `.\mvnw.cmd` instead of `./mvnw`.

- Start the local database: `docker compose up -d` (from the repository root)
- Run the app with the `local` profile: `./mvnw spring-boot:run`
- Run all tests: `./mvnw test`
- Run one test class: `./mvnw test -Dtest=BackEndApplicationTests`
- Build the jar: `./mvnw package`

Tests start their own PostgreSQL container, so Docker must be running. They do not use the
database from docker-compose.yml.

Run `./mvnw test` before reporting a change as done.

## Layout

- The base package is `com.example.back_end`. The underscore is required because a Java package
  name cannot contain a hyphen.
- Keep every component under the base package. Component scanning starts at
  `BackEndApplication` and does not find classes outside it.
- Java files are indented with tabs.

## Configuration

- Shared settings are in src/main/resources/application.properties.
- The `local` profile points at the docker-compose.yml database on port 5433. An IDE run
  configuration must activate this profile itself.
- The `prod` profile reads `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` from the environment. Never
  commit a real secret to a properties file.

## Database

- Flyway owns the schema. Add a migration to src/main/resources/db/migration named
  `V<number>__<description>.sql`, and never edit one that has been merged.
- Hibernate runs with `ddl-auto=validate`, so an entity without a matching migration stops the
  application from starting.
- `open-in-view` is off. Load lazy associations inside the service transaction.

## API errors

- Every error response is a `ProblemDetail`, produced by `ApiExceptionHandler`. Do not build error
  bodies in controllers.
- A request body that fails `@Valid` adds an `errors` array of `field` and `message`.
- For an expected failure, throw `ResponseStatusException` or a subclass of
  `ErrorResponseException`. Any other exception becomes a 500 whose message is only logged.

## API paths

- Every controller path starts with `/api`. The Vite dev server forwards only that prefix to the
  back end and does not strip it.

## Tests

- Use `@WebMvcTest` for controllers.
- A test that needs the database uses `@SpringBootTest` with
  `@Import(TestcontainersConfiguration.class)`.

## Spring Boot 4

Many published examples target Spring Boot 3 and do not compile here.

- The web starter is `spring-boot-starter-webmvc`, not `spring-boot-starter-web`.
- Import `@WebMvcTest` and `@AutoConfigureMockMvc` from
  `org.springframework.boot.webmvc.test.autoconfigure`.
- `@MockBean` was removed. Use `@MockitoBean` from
  `org.springframework.test.context.bean.override.mockito`.
- The default JSON library is Jackson 3. Its core and databind classes are in `tools.jackson`,
  while its annotations remain in `com.fasterxml.jackson.annotation`.

## Dependencies

- Omit `<version>` for any dependency that `spring-boot-starter-parent` manages.
- Ask before adding a dependency to pom.xml.
