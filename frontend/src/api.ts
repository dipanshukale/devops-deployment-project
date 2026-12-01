import type { Asset, Holding, MarketOverview } from "./types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers
      }
    });
  } catch {
    throw new Error("We couldn't reach the Northstar service. Check that the app is running and try again.");
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
      ? body.error
      : `Request failed (${response.status}). Please try again.`;
    throw new Error(message);
  }
  return body as T;
}

export const api = {
  overview: () => request<MarketOverview>("/api/market/overview"),
  watchlist: () => request<{ symbols: string[] }>("/api/watchlist"),
  toggleWatchlist: (symbol: string, isSaved: boolean) => isSaved
    ? request<{ symbols: string[] }>(`/api/watchlist/${encodeURIComponent(symbol)}`, { method: "DELETE" })
    : request<{ symbols: string[] }>("/api/watchlist", {
      method: "POST",
      body: JSON.stringify({ symbol })
    }),
  portfolio: () => request<{ holdings: Holding[] }>("/api/portfolio"),
  saveHolding: (symbol: string, shares: number) => request<{ holdings: Holding[] }>("/api/portfolio", {
    method: "POST",
    body: JSON.stringify({ symbol, shares })
  }),
  removeHolding: (symbol: string) => request<{ holdings: Holding[] }>(`/api/portfolio/${encodeURIComponent(symbol)}`, {
    method: "DELETE"
  }),
  search: (query: string) => request<Asset[]>(`/api/assets?query=${encodeURIComponent(query)}`)
};
