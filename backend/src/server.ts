import express, { type ErrorRequestHandler } from "express";
import { fileURLToPath } from "node:url";
import { assets, marketOverview } from "./data.js";
import { Store } from "./store.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);
const dataDirectory = process.env.APP_DATA_DIR ?? fileURLToPath(new URL("../data/", import.meta.url));
const store = new Store(dataDirectory);

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/market/overview", (_request, response) => {
  response.json(marketOverview);
});

app.get("/api/assets", (request, response) => {
  const query = typeof request.query.query === "string" ? request.query.query.trim().toLowerCase() : "";
  const results = query
    ? assets.filter((asset) => `${asset.symbol} ${asset.name} ${asset.category}`.toLowerCase().includes(query))
    : assets;
  response.json(results);
});

app.get("/api/assets/:symbol", (request, response) => {
  const asset = assets.find((item) => item.symbol === request.params.symbol.toUpperCase());
  if (!asset) {
    response.status(404).json({ error: "Asset not found in the demo dataset." });
    return;
  }
  response.json(asset);
});

app.get("/api/watchlist", (_request, response) => {
  response.json({ symbols: store.getWatchlist() });
});

app.post("/api/watchlist", (request, response) => {
  const symbol = readSymbol(request.body?.symbol);
  if (!symbol) {
    response.status(400).json({ error: "Provide a valid asset symbol from the demo dataset." });
    return;
  }
  response.status(200).json({ symbols: store.addWatchlist(symbol) });
});

app.delete("/api/watchlist/:symbol", (request, response) => {
  response.json({ symbols: store.removeWatchlist(request.params.symbol.toUpperCase()) });
});

app.get("/api/portfolio", (_request, response) => {
  const holdings = store.getPortfolio().map((holding) => {
    const asset = assets.find((item) => item.symbol === holding.symbol);
    if (!asset) throw new Error(`Portfolio asset ${holding.symbol} is missing from the demo dataset.`);
    return {
      ...holding,
      name: asset.name,
      price: asset.price,
      marketValue: Number((holding.shares * asset.price).toFixed(2))
    };
  });
  response.json({ holdings });
});

app.post("/api/portfolio", (request, response) => {
  const symbol = readSymbol(request.body?.symbol);
  const shares = request.body?.shares;
  if (!symbol || typeof shares !== "number" || !Number.isFinite(shares) || shares <= 0 || shares > 1_000_000) {
    response.status(400).json({ error: "Provide a supported symbol and a share quantity greater than 0 and no more than 1,000,000." });
    return;
  }
  response.status(200).json({ holdings: store.upsertHolding(symbol, shares) });
});

app.delete("/api/portfolio/:symbol", (request, response) => {
  response.json({ holdings: store.removeHolding(request.params.symbol.toUpperCase()) });
});

app.use((_request, response) => {
  response.status(404).json({ error: "Route not found." });
});

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error("API request failed:", error);
  if (response.headersSent) return;
  response.status(500).json({ error: "The request could not be completed. Please try again." });
};
app.use(errorHandler);

function readSymbol(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const symbol = value.trim().toUpperCase();
  return assets.some((asset) => asset.symbol === symbol) ? symbol : null;
}

if (process.env.NODE_ENV !== "test") {
  app.listen(port, "0.0.0.0", () => {
    console.log(`Northstar API listening on port ${port}`);
  });
}

export { app };
