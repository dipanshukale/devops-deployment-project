import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { assets } from "./data.js";

export interface Holding {
  symbol: string;
  shares: number;
}

interface StoreState {
  watchlist: string[];
  portfolio: Holding[];
}

export class Store {
  private readonly filePath: string;
  private state: StoreState;

  constructor(dataDirectory: string) {
    mkdirSync(dataDirectory, { recursive: true });
    this.filePath = join(dataDirectory, "northstar.json");
    this.state = this.readState();
  }

  getWatchlist(): string[] {
    return [...this.state.watchlist];
  }

  addWatchlist(symbol: string): string[] {
    if (!this.state.watchlist.includes(symbol)) {
      this.state.watchlist.push(symbol);
      this.persist();
    }
    return this.getWatchlist();
  }

  removeWatchlist(symbol: string): string[] {
    const updated = this.state.watchlist.filter((item) => item !== symbol);
    if (updated.length !== this.state.watchlist.length) {
      this.state.watchlist = updated;
      this.persist();
    }
    return this.getWatchlist();
  }

  getPortfolio(): Holding[] {
    return this.state.portfolio.map((holding) => ({ ...holding }));
  }

  upsertHolding(symbol: string, shares: number): Holding[] {
    const existing = this.state.portfolio.find((holding) => holding.symbol === symbol);
    if (existing) {
      existing.shares = shares;
    } else {
      this.state.portfolio.push({ symbol, shares });
    }
    this.persist();
    return this.getPortfolio();
  }

  removeHolding(symbol: string): Holding[] {
    const updated = this.state.portfolio.filter((holding) => holding.symbol !== symbol);
    if (updated.length !== this.state.portfolio.length) {
      this.state.portfolio = updated;
      this.persist();
    }
    return this.getPortfolio();
  }

  private readState(): StoreState {
    if (!existsSync(this.filePath)) {
      return { watchlist: ["VTI", "MSFT", "NVDA"], portfolio: [] };
    }

    try {
      const parsed: unknown = JSON.parse(readFileSync(this.filePath, "utf8"));
      if (!isStoreState(parsed)) {
        throw new Error("Stored data does not match the expected format");
      }
      return parsed;
    } catch (error) {
      throw new Error(`Could not read persisted app data at ${this.filePath}`, { cause: error });
    }
  }

  private persist(): void {
    const temporaryPath = `${this.filePath}.${randomUUID()}.tmp`;
    try {
      writeFileSync(temporaryPath, JSON.stringify(this.state, null, 2), { mode: 0o600 });
      renameSync(temporaryPath, this.filePath);
    } catch (error) {
      throw new Error(`Could not persist app data at ${this.filePath}`, { cause: error });
    }
  }
}

function isStoreState(value: unknown): value is StoreState {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return Array.isArray(candidate.watchlist)
    && candidate.watchlist.every((symbol) => typeof symbol === "string" && assets.some((asset) => asset.symbol === symbol))
    && Array.isArray(candidate.portfolio)
    && candidate.portfolio.every((holding) =>
      typeof holding === "object"
      && holding !== null
      && typeof (holding as Record<string, unknown>).symbol === "string"
      && assets.some((asset) => asset.symbol === (holding as Record<string, unknown>).symbol)
      && typeof (holding as Record<string, unknown>).shares === "number"
      && Number.isFinite((holding as Record<string, unknown>).shares)
      && ((holding as Record<string, unknown>).shares as number) > 0
    );
}
