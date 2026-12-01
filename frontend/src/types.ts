export interface Asset {
  symbol: string;
  name: string;
  category: string;
  price: number;
  changePercent: number;
  marketCap: string;
  description: string;
  risk: "Lower" | "Moderate" | "Higher";
  history: number[];
}

export interface IndexQuote {
  symbol: string;
  value: string;
  changePercent: number;
}

export interface MarketOverview {
  dataMode: "demo";
  marketNote: string;
  indices: IndexQuote[];
  assets: Asset[];
}

export interface Holding {
  symbol: string;
  shares: number;
  name?: string;
  price?: number;
  marketValue?: number;
}
