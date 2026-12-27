# SafetyHub Admin Panel

Spring Boot + Thymeleaf admin panel for a workplace safety-training platform: admin/manager operations over users, employees, departments, jobs, rules and training courses (including module videos), with Spring Security + JWT authentication.

The detailed fix/delivery notes from the original project are kept in `README.upstream.md`, `DELIVERY_SUMMARY.md`, `EXECUTION_SUMMARY.md` and `QUICK_REFERENCE.md`.

## Stack
- Java / Spring Boot, Spring Web, Spring Data JPA, Spring Security, Thymeleaf
- JWT (jjwt), Lombok, MySQL (`mysql-connector-j`)
- Maven wrapper (`mvnw`) + `compose.yaml` (Spring Boot docker-compose support)

## Run
1. Start MySQL (or use `compose.yaml`) and set credentials via environment variables:
   `DB_USERNAME`, `DB_PASSWORD` (optional `DB_URL`).
   Both `src/main/resources/application.properties` and the legacy JDBC helper (`Link.java`) read these from the environment — no credentials are stored in this repository.
2. `./mvnw spring-boot:run`

## Upload cleanup notes
- The original folder contained a duplicated copy of the whole project under `bin/` and compiled output under `target/`; both are excluded here (77 source files published).
- IDE files (`.classpath`, `.project`, `.settings/`, `.vscode/`) and `.github/java-upgrade` logs are excluded.
- Known legacy issues kept as-is (documented, not silently rewritten): some class names use snake_case / contain typos from the original SQL-first naming (e.g. package `com.saftyhub`), and `ProfileController` compares passwords in plain text — this predates proper password hashing and should be migrated to BCrypt before any real deployment.
- No test sources were present in the original `src/test/` (empty).
