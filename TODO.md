# TODO

## Completed

- Recreated missing `api/` serverless endpoint files required by migration docs.
- Recreated QA service module under `backend/src/services/`.
- Added `local-dev-server.js` so integration tests run without manual setup.
- Fixed failing test scripts that referenced non-existent paths.
- Updated `package.json` scripts to match current repository layout.
- Replaced invalid frontend-only `vercel.json` with API-focused configuration.
- Removed missing Firebase Functions config from `firebase.json`.
- Added `.gitignore` for `node_modules`, `.vercel`, and `.env` files.

## Remaining Work (Recommended)

- Integrate real Gemini API calls in `backend/src/services/qa.js` instead of fallback-only logic.
- Add authentication and authorization checks to API handlers before production use.
- Add persistent dataset storage (current implementation uses in-memory state only).
- Add CI workflow to run `npm test` on every push.
- Continue dependency hardening to reduce remaining `npm audit` findings in transitive Vercel tooling.
