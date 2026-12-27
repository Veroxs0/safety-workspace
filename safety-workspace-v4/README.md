# safety-workspace-v4 (legacy variant — preserved, not canonical)

This folder is the earlier parallel copy of the Safety Workspace (`backend/` + `frontend/`, same 37 source files and same class list as the canonical copy at the repository root).

It is kept here, organized with the rest of the workspace, for historical completeness — **do not develop against it**. The canonical version is the root `backend/` + `frontend/` (the "final (3)" copy).

Differences vs the canonical copy (12 files):
- The 6 entity files, `UserRepository`, `UserService` and `application.properties` differ slightly (canonical entities are a bit larger; this copy's properties also contain commented alternative datasource blocks — active credentials here have been replaced with `DB_USERNAME`/`DB_PASSWORD` env placeholders like everywhere else in this repo).
- Frontend: this copy's `admin.js` has a few helpers the canonical copy does not (`sortTable`, `showBanner`, `updateFileName`/`preventDefaults`, `getCssVar`), while the canonical frontend is more developed overall (backend connection-status/retry handling, more functions). These v4-only helpers were **not** merged blindly into the canonical frontend.

No `target/`/`.class` build output is included (this copy was never compiled locally).
