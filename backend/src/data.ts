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

export const assets: Asset[] = [
  {
    symbol: "VTI",
    name: "Total US Market ETF",
    category: "Broad market",
    price: 287.42,
    changePercent: 0.84,
    marketCap: "Broad market",
    description: "A sample fund representing a broad cross-section of the US stock market.",
    risk: "Moderate",
    history: [32, 38, 35, 44, 40, 50, 46, 58, 53, 65, 60, 74, 69, 82, 78, 91]
  },
  {
    symbol: "SPY",
    name: "S&P 500 ETF",
    category: "Large cap",
    price: 614.18,
    changePercent: 0.56,
    marketCap: "Large cap",
    description: "A sample fund tracking a basket of large US companies.",
    risk: "Moderate",
    history: [42, 38, 45, 50, 43, 57, 55, 62, 58, 70, 67, 76, 72, 86, 82, 91]
  },
  {
    symbol: "MSFT",
    name: "Microsoft",
    category: "Technology",
    price: 472.36,
    changePercent: 1.24,
    marketCap: "$3.5T",
    description: "A sample profile for a global software and cloud-computing company.",
    risk: "Moderate",
    history: [28, 36, 32, 42, 39, 50, 45, 60, 57, 66, 63, 76, 72, 84, 79, 93]
  },
  {
    symbol: "NVDA",
    name: "NVIDIA",
    category: "Semiconductors",
    price: 181.72,
    changePercent: 2.18,
    marketCap: "$4.4T",
    description: "A sample profile for a company designing accelerated computing hardware.",
    risk: "Higher",
    history: [18, 30, 25, 45, 38, 55, 50, 68, 61, 76, 72, 87, 79, 91, 85, 96]
  },
  {
    symbol: "COST",
    name: "Costco Wholesale",
    category: "Consumer staples",
    price: 981.64,
    changePercent: -0.32,
    marketCap: "$435B",
    description: "A sample profile for a membership-based warehouse retailer.",
    risk: "Moderate",
    history: [74, 68, 77, 70, 80, 73, 82, 76, 86, 80, 87, 82, 91, 84, 88, 82]
  },
  {
    symbol: "TSLA",
    name: "Tesla",
    category: "Automotive",
    price: 342.81,
    changePercent: -1.06,
    marketCap: "$1.1T",
    description: "A sample profile for an electric-vehicle and energy company.",
    risk: "Higher",
    history: [80, 72, 84, 61, 76, 53, 69, 48, 62, 44, 59, 39, 56, 35, 49, 42]
  },
  {
    symbol: "JNJ",
    name: "Johnson & Johnson",
    category: "Healthcare",
    price: 196.53,
    changePercent: 0.18,
    marketCap: "$474B",
    description: "A sample profile for a diversified healthcare company.",
    risk: "Lower",
    history: [48, 52, 50, 55, 51, 58, 56, 59, 55, 62, 59, 65, 62, 67, 64, 69]
  },
  {
    symbol: "BND",
    name: "Total Bond Market ETF",
    category: "Fixed income",
    price: 73.86,
    changePercent: 0.09,
    marketCap: "Broad bond market",
    description: "A sample fund representing a broad mix of investment-grade US bonds.",
    risk: "Lower",
    history: [58, 56, 60, 58, 62, 59, 63, 61, 64, 60, 66, 63, 68, 65, 69, 68]
  }
];

export const marketOverview = {
  dataMode: "demo" as const,
  marketNote: "Illustrative market data for exploration only. Quotes are not live.",
  indices: [
    { symbol: "S&P 500", value: "5,842.47", changePercent: 0.56 },
    { symbol: "NASDAQ", value: "18,421.36", changePercent: 0.92 },
    { symbol: "DOW", value: "42,164.31", changePercent: -0.14 }
  ],
  assets
};
