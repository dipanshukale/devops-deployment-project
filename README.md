# Northstar

Northstar is a responsive investor education and market research workbench. It brings a market overview, a personal watchlist, a simple holdings tracker, learning prompts, and an illustrative savings calculator into one calm, guided experience.

> **Demo only:** Market quotes, index moves, and chart history are fictional sample data, not live financial data or investment advice. The scenario calculator is hypothetical and does not predict returns. Verify information independently and consider your own circumstances before making financial decisions.

This is a single-user local demo, not a production financial service. It has no sign-in or per-user data isolation, so watchlists and holdings are shared by anyone who can access the same running instance. Do not enter real financial or account information or expose it publicly.

## Run with Docker

Requirements: Docker Desktop with Docker Compose.

```powershell
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). The Nginx gateway serves the frontend and forwards `/api/*` to the backend. The backend stores watchlist and portfolio changes in a named Docker volume, so they persist across container restarts.

To stop the app:

```powershell
docker compose down
```

To also remove saved demo data:

```powershell
docker compose down --volumes
```

## Project structure

```text
backend/       Express API, validation, JSON-backed persistence, tests
frontend/      React + TypeScript + Vite client and static-web Docker image
nginx/         Public reverse-proxy image and configuration
docker-compose.yml
```

## Local development

Run the API and frontend in separate terminals:

```powershell
cd backend
npm install
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

Vite proxies `/api` to `http://localhost:3000` in development. The API uses `backend/data` for local persistence; set `APP_DATA_DIR` to use another directory.

Run backend tests and type checking:

```powershell
cd backend
npm test
```

```powershell
cd frontend
npm run build
```

## API

- `GET /api/health`
- `GET /api/market/overview`
- `GET /api/assets?query=...`
- `GET /api/assets/:symbol`
- `GET|POST /api/watchlist`, `DELETE /api/watchlist/:symbol`
- `GET|POST /api/portfolio`, `DELETE /api/portfolio/:symbol`

The market-data module is deliberately isolated from the API routes so a licensed market-data provider can be integrated later without presenting the included sample quotes as real-time information.
