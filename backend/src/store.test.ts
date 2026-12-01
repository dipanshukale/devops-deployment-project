import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, test } from "node:test";
import { Store } from "./store.js";

const temporaryDirectories: string[] = [];

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

function createStore(): { directory: string; store: Store } {
  const directory = mkdtempSync(join(tmpdir(), "northstar-test-"));
  temporaryDirectories.push(directory);
  return { directory, store: new Store(directory) };
}

test("watchlist changes persist and duplicate additions stay idempotent", () => {
  const { directory, store } = createStore();
  store.addWatchlist("SPY");
  store.addWatchlist("SPY");
  store.removeWatchlist("VTI");

  const reloaded = new Store(directory);
  assert.deepEqual(reloaded.getWatchlist(), ["MSFT", "NVDA", "SPY"]);
});

test("portfolio holdings can be created, updated, and removed", () => {
  const { store } = createStore();
  assert.deepEqual(store.getPortfolio(), []);

  store.upsertHolding("SPY", 2);
  assert.deepEqual(store.upsertHolding("SPY", 3), [{ symbol: "SPY", shares: 3 }]);
  assert.deepEqual(store.removeHolding("SPY"), []);
});
