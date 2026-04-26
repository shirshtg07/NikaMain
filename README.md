# NIKA API (Vercel Serverless)

This repository contains the backend API layer for NIKA, implemented as Vercel serverless functions with a local test harness.

## Current Project Scope

- API-first backend under `api/`
- Shared QA and dataset analysis logic under `backend/src/services/`
- Local development server for endpoint testing under `local-dev-server.js`
- Script-based validation tests in root (`test-*.js`)

## Requirements

- Node.js 22, 23, or 24
- npm 10+

## Installation

```bash
npm install
```

## Scripts

- `npm run dev`: starts local API server on `http://localhost:5000` and `http://localhost:5001`
- `npm run build`: validates API structure using `test-api.js`
- `npm test`: runs all structure and endpoint integration tests
- `npm run deploy`: deploys to Vercel using CLI

## API Endpoints

- `GET /api/health`
- `POST /api/upload`
- `POST /api/insights`
- `POST /api/qa`
- `GET /api/datasets`
- `POST /api/datasets`
- `POST /api/ai-insights-search`
- `POST /api/ai-insights/search` (compatibility alias)
- `POST /api/ai-suggestions`

## Local Testing

Run all checks:

```bash
npm test
```

Tests auto-start and auto-stop the local API harness, so no manual backend startup is required.

## Deployment

1. Install Vercel CLI: `npm install -g vercel`
2. Login: `vercel login`
3. Deploy: `vercel --prod`

Configuration is in `vercel.json` and uses `api/**/*.ts` functions.

## Environment Variables

- `GEMINI_API_KEY` (optional)
  - If present, health endpoint reports Gemini as configured.
  - If absent, API still works with local fallback QA behavior.

## Notes

- Firebase rules files are kept for Firestore/Storage security configuration.
- Firebase Functions config was removed from `firebase.json` because this repository does not currently include a `functions/` directory.
