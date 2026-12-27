# Safety Workspace

Workplace safety-training workspace: a Spring Boot REST backend plus a decoupled static admin frontend (single-page admin panel talking to the API).

## Stack
- Backend: Java / Spring Boot, Spring Web, Spring Data JPA, MySQL (H2 also on the classpath), Lombok, Maven
- Frontend: plain HTML/CSS/JS (`frontend/`) — no build step

## Structure
```
backend/   Spring Boot app (com.safety.workspace: controllers, services, DTOs, repositories, entities)
frontend/  admin.css / admin.js / index.html
```

Entities & CRUD: User, Role, Department, Job, Course, CourseModule — layered as Controller → Service → Repository with DTOs and a global exception handler.

## Workspace parts (organized together)
All related safety-training projects live in this one repository:

| Folder | What it is | Status |
|---|---|---|
| `backend/` + `frontend/` (root) | Canonical Safety Workspace: Spring Boot REST API + decoupled admin frontend ("final (3)") | **Canonical — develop here** |
| `safety-hub-admin-panel/` | Original Spring Boot + Thymeleaf admin panel (Spring Security/JWT, admin & manager ops, training-course videos) — part of this workspace, merged in after being published separately by mistake. See its folder `README.md` (legacy issues documented there). | Part of workspace |
| `safeguard-manager/` | SafeGuard Manager: cleaner, smaller Thymeleaf prototype (Employee/Course/Enrollment + dashboard, DTO/Mapper pattern, `DataSeeder`). Subset of the workspace domain — kept as the reference implementation of that pattern. See its folder `README.md`. | Reference / earlier prototype |
| `safety-workspace-v4/` | Earlier parallel copy of the canonical backend+frontend (same 37 files, 12 differing). Preserved for history only — see its folder `README.md`. | Legacy variant — do not develop |
| `factory-system/` | React (CRA) front-end for factory safety courses (course player, localStorage progress, Arabic TTS). Course videos (~75 MB) are not included — see its folder `README.md`. Also published standalone as `Veroxs0/factory-system`. | Related front-end |

Credentials in every Java part are read from `DB_USERNAME`/`DB_PASSWORD` env vars — no secrets are stored in this repo.

## Run
1. Create the database and set credentials via environment variables (never commit them):
   `DB_USERNAME`, `DB_PASSWORD` (optional `DB_URL`).
   `backend/src/main/resources/application.properties` reads them with placeholders, e.g. `spring.datasource.password=${DB_PASSWORD:}`.
2. Backend: `cd backend && ./mvnw spring-boot:run` (or `mvn spring-boot:run`)
3. Serve `frontend/` statically (e.g. `npx serve frontend`) — it calls the backend API and shows a backend-connection status/retry state.

## Notes on this upload
- This is the canonical "final (3)" copy. An earlier parallel copy (`safety-workspace-v4`) had the same 37 source files with 12 differing files (slightly larger entities there, but the final copy's frontend is more developed: backend-connection handling and extra helpers). Only the final copy is published here to avoid duplicate repositories; a few v4-only JS helpers (`sortTable`, `showBanner`, file-upload helpers) were not merged.
- Build artifacts (`target/`, `.class`) and local credentials are excluded via `.gitignore` / env placeholders.
- No automated tests are included in the source copy.
