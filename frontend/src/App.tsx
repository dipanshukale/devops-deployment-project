import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, BookOpen, Check,
  ChevronDown, CircleHelp, Compass, Search, ShieldCheck, Sparkles, Star, Trash2,
  TrendingUp, Wallet, X
} from "lucide-react";
import { api } from "./api";
import AssetModal from "./components/AssetModal";
import GoalModal from "./components/GoalModal";
import Sparkline from "./components/Sparkline";
import type { Asset, Holding, MarketOverview } from "./types";

type Page = "Overview" | "Watchlist" | "Portfolio" | "Learn";
const navigation: { name: Page; icon: typeof Compass }[] = [
  { name: "Overview", icon: Compass },
  { name: "Watchlist", icon: Star },
  { name: "Portfolio", icon: Wallet },
  { name: "Learn", icon: BookOpen }
];

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

function getGreeting(date: Date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}

function App() {
  const [now, setNow] = useState(() => new Date());
  const [page, setPage] = useState<Page>("Overview");
  const [overview, setOverview] = useState<MarketOverview | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showGoal, setShowGoal] = useState(false);
  const [goal, setGoal] = useState(() => localStorage.getItem("northstar-compass") ?? "");
  const [showHoldingForm, setShowHoldingForm] = useState(false);
  const [holdingSymbol, setHoldingSymbol] = useState("VTI");
  const [holdingShares, setHoldingShares] = useState("1");
  const [monthlyAmount, setMonthlyAmount] = useState(300);
  const [years, setYears] = useState(10);
  const [returnRate, setReturnRate] = useState(6);

  useEffect(() => {
    const updateTime = () => setNow(new Date());
    const intervalId = window.setInterval(updateTime, 60_000);
    window.addEventListener("focus", updateTime);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", updateTime);
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.overview(), api.watchlist(), api.portfolio()])
      .then(([market, saved, portfolio]) => {
        if (!active) return;
        setOverview(market);
        setWatchlist(saved.symbols);
        setHoldings(portfolio.holdings);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "The dashboard could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const visibleAssets = useMemo(() => {
    if (!overview) return [];
    const source = page === "Watchlist"
      ? overview.assets.filter((asset) => watchlist.includes(asset.symbol))
      : overview.assets;
    const normalized = query.trim().toLowerCase();
    if (!normalized) return source;
    return source.filter((asset) => `${asset.symbol} ${asset.name} ${asset.category}`.toLowerCase().includes(normalized));
  }, [overview, page, query, watchlist]);

  const assetBySymbol = useMemo(() => new Map(overview?.assets.map((asset) => [asset.symbol, asset]) ?? []), [overview]);
  const portfolioValue = holdings.reduce((sum, holding) => sum + (holding.marketValue ?? 0), 0);
  const months = years * 12;
  const monthlyRate = returnRate / 100 / 12;
  const projectedValue = monthlyRate === 0
    ? monthlyAmount * months
    : monthlyAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);

  async function toggleWatchlist(symbol: string) {
    const currentlySaved = watchlist.includes(symbol);
    try {
      const result = await api.toggleWatchlist(symbol, currentlySaved);
      setWatchlist(result.symbols);
      setNotice(currentlySaved ? `${symbol} removed from your watchlist.` : `${symbol} saved to your watchlist.`);
      window.setTimeout(() => setNotice(""), 3000);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your watchlist could not be updated.");
    }
  }

  async function saveHolding(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const result = await api.saveHolding(holdingSymbol, Number(holdingShares));
      const refreshed = await api.portfolio();
      setHoldings(refreshed.holdings);
      setShowHoldingForm(false);
      setNotice(`${holdingSymbol} holding saved.`);
      window.setTimeout(() => setNotice(""), 3000);
      return result;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your holding could not be saved.");
    }
  }

  async function removeHolding(symbol: string) {
    try {
      await api.removeHolding(symbol);
      setHoldings((current) => current.filter((holding) => holding.symbol !== symbol));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your holding could not be removed.");
    }
  }

  function saveGoal(summary: string) {
    localStorage.setItem("northstar-compass", summary);
    setGoal(summary);
    setShowGoal(false);
    setNotice("Your investing compass is ready. Come back to it whenever you need a reset.");
    window.setTimeout(() => setNotice(""), 4500);
  }

  const today = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(now);
  const currentTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(now);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage("Overview"); }}>
          <span className="brand-mark"><Compass size={21} strokeWidth={2.2} /></span>
          <span className="brand-copy"><strong>northstar</strong><small>YOUR MARKET COMPANION</small></span>
        </a>
        <div className="sidebar-label">YOUR SPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map(({ name, icon: Icon }) => (
            <button className={page === name ? "nav-link active" : "nav-link"} key={name} aria-label={name} onClick={() => { setPage(name); setQuery(""); }}>
              <Icon size={18} strokeWidth={1.8} /><span>{name}</span>
              {name === "Watchlist" && watchlist.length > 0 && <span className="nav-count">{watchlist.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-prompt">
            <span className="sidebar-prompt-icon"><Sparkles size={16} /></span>
            <strong>A little more clarity?</strong>
            <p>Set a personal compass for the way you want to invest.</p>
            <button onClick={() => setShowGoal(true)}>Build my compass <ArrowRight size={14} /></button>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">D</div>
            <div><strong>Dipanshu Kale</strong><span>Curious investor</span></div>
            <ChevronDown size={16} className="profile-chevron" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark"><Compass size={19} /></span><strong>northstar</strong></div>
          <div className="breadcrumb"><span>My space</span><span className="breadcrumb-slash">/</span><strong>{page}</strong></div>
          <div className="topbar-right">
            <span className="date-label">{today} · {currentTime}</span>
            <button className="help-button" onClick={() => setPage("Learn")} aria-label="Open learning center"><CircleHelp size={18} /></button>
          </div>
        </header>

        <div className="page-content">
          {error && <div className="alert-banner" role="alert"><span>{error}</span><button className="icon-button" aria-label="Dismiss error" onClick={() => setError("")}><X size={17} /></button></div>}
          {notice && <div className="toast-banner" role="status"><Check size={16} />{notice}<button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice("")}><X size={15} /></button></div>}

          {loading && <div className="loading-state"><div className="loader" />Setting up your market space…</div>}
          {!loading && overview && <>
            <div className="page-heading">
              <div><p className="eyebrow">{page === "Overview" ? today.toUpperCase() : "YOUR PERSONAL SPACE"}</p><h1>{page === "Overview" ? `${getGreeting(now)}, Dipanshu Kale` : page}</h1>
                <p className="heading-subtitle">{page === "Overview" ? "A clearer view of the market starts here." : pageCopy(page)}</p></div>
              {(page === "Overview" || page === "Watchlist") && <label className="search-box"><Search size={17} /><input aria-label="Search markets" placeholder="Search companies, ETFs…" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>⌘ K</kbd></label>}
            </div>

            {page === "Overview" && <Overview
              overview={overview}
              visibleAssets={visibleAssets}
              watchlist={watchlist}
              onOpenAsset={setSelectedAsset}
              onToggleWatchlist={toggleWatchlist}
              goal={goal}
              onOpenGoal={() => setShowGoal(true)}
              monthlyAmount={monthlyAmount}
              years={years}
              returnRate={returnRate}
              projectedValue={projectedValue}
              setMonthlyAmount={setMonthlyAmount}
              setYears={setYears}
              setReturnRate={setReturnRate}
            />}
            {page === "Watchlist" && <Watchlist
              assets={visibleAssets}
              search={query}
              onOpenAsset={setSelectedAsset}
              onToggleWatchlist={toggleWatchlist}
              onExplore={() => { setPage("Overview"); setQuery(""); }}
            />}
            {page === "Portfolio" && <Portfolio
              holdings={holdings}
              value={portfolioValue}
              onAdd={() => setShowHoldingForm(true)}
              onRemove={removeHolding}
              onOpenAsset={(symbol) => { const asset = assetBySymbol.get(symbol); if (asset) setSelectedAsset(asset); }}
            />}
            {page === "Learn" && <Learn onOpenGoal={() => setShowGoal(true)} />}
          </>}
        </div>
        <footer className="page-footer"><span><ShieldCheck size={15} /> Built for thoughtful decisions, not quick trades.</span><span>Illustrative demo data · Not financial advice</span></footer>
      </main>

      {selectedAsset && <AssetModal asset={selectedAsset} saved={watchlist.includes(selectedAsset.symbol)} onClose={() => setSelectedAsset(null)} onToggleSave={(symbol) => void toggleWatchlist(symbol)} />}
      {showGoal && <GoalModal onClose={() => setShowGoal(false)} onComplete={saveGoal} />}
      {showHoldingForm && overview && <HoldingModal
        assets={overview.assets}
        symbol={holdingSymbol}
        shares={holdingShares}
        onSymbolChange={setHoldingSymbol}
        onSharesChange={setHoldingShares}
        onClose={() => setShowHoldingForm(false)}
        onSubmit={saveHolding}
      />}
    </div>
  );
}

function pageCopy(page: Page) {
  if (page === "Watchlist") return "Keep an eye on the companies and funds you care about.";
  if (page === "Portfolio") return "A simple snapshot of the holdings you choose to track.";
  return "Learn at your own pace. Small steps make confident habits.";
}

interface OverviewProps {
  overview: MarketOverview;
  visibleAssets: Asset[];
  watchlist: string[];
  onOpenAsset: (asset: Asset) => void;
  onToggleWatchlist: (symbol: string) => void;
  goal: string;
  onOpenGoal: () => void;
  monthlyAmount: number;
  years: number;
  returnRate: number;
  projectedValue: number;
  setMonthlyAmount: (value: number) => void;
  setYears: (value: number) => void;
  setReturnRate: (value: number) => void;
}

function Overview(props: OverviewProps) {
  const { overview, visibleAssets, watchlist, onOpenAsset, onToggleWatchlist, goal, onOpenGoal } = props;
  return <>
    <section className="welcome-strip">
      <div className="welcome-icon"><Sparkles size={21} /></div>
      <div className="welcome-text"><strong>{goal ? "Your compass is set. Keep investing in understanding." : "You don’t have to figure it all out today."}</strong>
        <span>{goal ? goal : "Build a personal starting point — no jargon, no pressure, just a few thoughtful questions."}</span></div>
      <button className="welcome-action" onClick={onOpenGoal}>{goal ? "Review compass" : "Find my starting point"} <ArrowRight size={16} /></button>
    </section>

    <section className="market-hero">
      <div className="hero-main">
        <div className="hero-top"><span className="eyebrow-light"><span className="live-dot" /> MARKET SNAPSHOT</span><span className="demo-pill">DEMO DATA</span></div>
        <div className="hero-title-line"><div><h2>A moment to get your bearings.</h2><p>Markets move every day. Understanding your why can help you stay grounded.</p></div><div className="hero-decoration"><Activity size={40} strokeWidth={1.2} /></div></div>
        <div className="index-row">{overview.indices.map((index) => <div className="index-item" key={index.symbol}>
          <span>{index.symbol}</span><strong>{index.value}</strong><small className={index.changePercent >= 0 ? "index-up" : "index-down"}>{index.changePercent >= 0 ? "+" : ""}{index.changePercent.toFixed(2)}%</small>
        </div>)}</div>
        <div className="hero-note">Sample index values only · Not live quotes</div>
      </div>
      <div className="hero-side"><span className="hero-side-mark"><Compass size={24} /></span><span className="eyebrow-light">A THOUGHT TO KEEP</span><p>“A plan you understand can feel steadier than a prediction you don’t.”</p><span className="hero-side-byline">Your Northstar reminder</span></div>
    </section>

    <div className="section-title-row"><div><p className="eyebrow">EXPLORE AT YOUR PACE</p><h2>Start with curiosity</h2></div>
      <span className="section-note"><span className="subtle-dot" /> All quotes are illustrative</span></div>
    <section className="asset-grid" aria-label="Explore assets">
      {visibleAssets.map((asset) => <AssetCard key={asset.symbol} asset={asset} saved={watchlist.includes(asset.symbol)} onOpen={() => onOpenAsset(asset)} onToggle={() => onToggleWatchlist(asset.symbol)} />)}
      {visibleAssets.length === 0 && <EmptyState title="No matches yet" text="Try another company or fund name." />}
    </section>

    <section className="bottom-grid">
      <ScenarioCard {...props} />
      <div className="reflection-card">
        <div className="reflection-icon"><ShieldCheck size={21} /></div><p className="eyebrow">BEFORE YOU DECIDE</p>
        <h3>A pause can be powerful.</h3><p className="muted">A few good questions can turn a reaction into a considered choice.</p>
        <ul className="check-list"><li><Check size={15} /> What is my time horizon?</li><li><Check size={15} /> What could change my mind?</li><li><Check size={15} /> Is this part of a plan?</li></ul>
        <button className="text-button" onClick={onOpenGoal}>Create my personal compass <ArrowRight size={15} /></button>
      </div>
    </section>
  </>;
}

interface AssetCardProps {
  asset: Asset;
  saved: boolean;
  onOpen: () => void;
  onToggle: () => void;
}

function AssetCard({ asset, saved, onOpen, onToggle }: AssetCardProps) {
  const positive = asset.changePercent >= 0;
  return <article className="asset-card">
    <div className="asset-card-top"><button className="asset-identity" onClick={onOpen}><span className="asset-avatar">{asset.symbol.slice(0, 1)}</span><span><strong>{asset.symbol}</strong><small>{asset.category}</small></span></button>
      <button className={saved ? "bookmark-button saved" : "bookmark-button"} onClick={onToggle} aria-label={saved ? `Remove ${asset.symbol} from watchlist` : `Add ${asset.symbol} to watchlist`}><Star size={16} fill={saved ? "currentColor" : "none"} /></button></div>
    <button className="asset-card-body" onClick={onOpen}><span className="asset-name">{asset.name}</span><div className="asset-price-line"><strong>{money(asset.price)}</strong><span className={positive ? "change positive" : "change negative"}>{positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{Math.abs(asset.changePercent).toFixed(2)}%</span></div>
      <div className="asset-sparkline"><Sparkline values={asset.history} positive={positive} /></div><span className="asset-card-foot">Illustrative sample <ArrowRight size={14} /></span></button>
  </article>;
}

function ScenarioCard(props: OverviewProps) {
  const { monthlyAmount, years, returnRate, projectedValue, setMonthlyAmount, setYears, setReturnRate } = props;
  return <section className="scenario-card">
    <div className="scenario-head"><div className="scenario-icon"><BarChart3 size={19} /></div><span className="eyebrow">A WHAT-IF, NOT A FORECAST</span><span className="scenario-badge">PLAY WITH A SCENARIO</span></div>
    <h3>What could consistency look like?</h3><p className="muted">Explore how regular contributions can add up over time.</p>
    <div className="scenario-controls">
      <SliderControl label="Monthly contribution" value={monthlyAmount} min={50} max={2000} step={50} display={money(monthlyAmount)} onChange={setMonthlyAmount} />
      <SliderControl label="Time horizon" value={years} min={1} max={30} step={1} display={`${years} years`} onChange={setYears} />
      <SliderControl label="Hypothetical annual return" value={returnRate} min={0} max={12} step={0.5} display={`${returnRate}%`} onChange={setReturnRate} />
    </div>
    <div className="scenario-result"><div><span>Illustrative future value</span><strong>{money(projectedValue)}</strong></div><small>Before fees, taxes, inflation, and market variability. Not a forecast.</small></div>
  </section>;
}

function SliderControl({ label, value, min, max, step, display, onChange }: { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (value: number) => void }) {
  return <label className="slider-control"><span>{label}<strong>{display}</strong></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}

function Watchlist({ assets, search, onOpenAsset, onToggleWatchlist, onExplore }: { assets: Asset[]; search: string; onOpenAsset: (asset: Asset) => void; onToggleWatchlist: (symbol: string) => void; onExplore: () => void }) {
  if (!assets.length) return <EmptyState title={search ? "No matches in your watchlist" : "Your watchlist is a blank page."} text={search ? "Try another search." : "Save companies and funds that you want to understand better."} action={!search ? "Explore the market" : undefined} onAction={onExplore} />;
  return <div className="list-panel"><div className="list-panel-head"><span>ASSET</span><span>LAST PRICE</span><span>CHANGE</span><span>RECENT SAMPLE MOVEMENT</span><span /></div>
    {assets.map((asset) => <div className="watch-row" key={asset.symbol}><button className="watch-asset" onClick={() => onOpenAsset(asset)}><span className="asset-avatar">{asset.symbol.slice(0, 1)}</span><span><strong>{asset.symbol}</strong><small>{asset.name}</small></span></button><strong>{money(asset.price)}</strong><span className={asset.changePercent >= 0 ? "change positive" : "change negative"}>{asset.changePercent >= 0 ? "+" : ""}{asset.changePercent.toFixed(2)}%</span><div className="watch-chart"><Sparkline values={asset.history} positive={asset.changePercent >= 0} /></div><button className="icon-button remove-button" aria-label={`Remove ${asset.symbol}`} onClick={() => onToggleWatchlist(asset.symbol)}><X size={17} /></button></div>)}
    <p className="table-footnote">All displayed prices and movements are fictional demo data.</p>
  </div>;
}

function Portfolio({ holdings, value, onAdd, onRemove, onOpenAsset }: { holdings: Holding[]; value: number; onAdd: () => void; onRemove: (symbol: string) => void; onOpenAsset: (symbol: string) => void }) {
  return <>
    <section className="portfolio-summary"><div><p className="eyebrow">TRACKED HOLDINGS · DEMO QUOTES</p><h2>{money(value)}</h2><p className="muted">Illustrative value using sample prices — not a brokerage balance.</p></div><button className="button button-primary" onClick={onAdd}><span className="plus">+</span> Add a holding</button></section>
    {holdings.length ? <div className="list-panel"><div className="list-panel-head portfolio-list-head"><span>HOLDING</span><span>SHARES</span><span>SAMPLE PRICE</span><span>ILLUSTRATIVE VALUE</span><span /></div>
      {holdings.map((holding) => <div className="watch-row portfolio-row" key={holding.symbol}><button className="watch-asset" onClick={() => onOpenAsset(holding.symbol)}><span className="asset-avatar">{holding.symbol.slice(0, 1)}</span><span><strong>{holding.symbol}</strong><small>{holding.name}</small></span></button><strong>{holding.shares}</strong><span>{money(holding.price ?? 0)}</span><strong>{money(holding.marketValue ?? 0)}</strong><button className="icon-button remove-button" aria-label={`Remove ${holding.symbol} holding`} onClick={() => onRemove(holding.symbol)}><Trash2 size={16} /></button></div>)}
      <p className="table-footnote">Personal tracking only. Northstar is not connected to a brokerage account.</p></div>
      : <EmptyState title="A portfolio, your way." text="Add a holding to keep a simple personal snapshot. Nothing is connected to a brokerage." action="Add a holding" onAction={onAdd} />}
    <div className="privacy-callout"><ShieldCheck size={18} /><span><strong>Demo tracker, not a financial account.</strong> This prototype has no sign-in; anyone using the same instance can see these sample holdings. Don’t enter real account details.</span></div>
  </>;
}

function Learn({ onOpenGoal }: { onOpenGoal: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const lessons = [
    { id: "risk", number: "01", title: "Risk & reward", time: "4 MIN READ", description: "Every investment involves uncertainty. Risk tolerance is personal: it can depend on your goals, time horizon, and how you may feel during market swings.", prompt: "Ask yourself: if this fell in value for a while, what would I need to feel comfortable staying with my plan?" },
    { id: "diversification", number: "02", title: "The case for diversification", time: "5 MIN READ", description: "Holding different types of investments can help reduce reliance on the outcome of any one company or sector. It cannot eliminate risk or guarantee a profit.", prompt: "Explore: what do the things I own have in common, and where might I be concentrated?" },
    { id: "horizon", number: "03", title: "Time horizon, made simple", time: "3 MIN READ", description: "Your time horizon is when you expect to need the money. Shorter horizons generally leave less time to recover from market declines.", prompt: "Reflect: when might I need this money, and how flexible is that date?" }
  ];
  return <>
    <div className="learn-intro"><div className="learn-intro-icon"><BookOpen size={22} /></div><div><h2>Small steps. Stronger foundations.</h2><p>Plain-language ideas to help you ask better questions — not tell you what to buy.</p></div></div>
    <div className="lesson-list">{lessons.map((lesson) => <article className={expanded === lesson.id ? "lesson-card expanded" : "lesson-card"} key={lesson.id}>
      <div className="lesson-number">{lesson.number}</div><div className="lesson-content"><div className="lesson-meta"><span>{lesson.time}</span><span className="lesson-tag">A NORTHSTAR NOTE</span></div><h3>{lesson.title}</h3><p>{lesson.description}</p>
        {expanded === lesson.id && <div className="lesson-prompt"><Sparkles size={16} /><span>{lesson.prompt}</span></div>}
      </div><button className="lesson-toggle" onClick={() => setExpanded(expanded === lesson.id ? null : lesson.id)}>{expanded === lesson.id ? "Close" : "Explore"}<ArrowRight size={15} /></button>
    </article>)}</div>
    <section className="learn-bottom"><div><span className="eyebrow">MAKE IT PERSONAL</span><h3>Your goals deserve your own plan.</h3><p>Use a few reflection prompts to create a personal compass. No account or financial details needed.</p></div><button className="button button-primary" onClick={onOpenGoal}>Build my compass <ArrowRight size={16} /></button></section>
  </>;
}

function EmptyState({ title, text, action, onAction }: { title: string; text: string; action?: string; onAction?: () => void }) {
  return <div className="empty-state"><div className="empty-icon"><TrendingUp size={22} /></div><h3>{title}</h3><p>{text}</p>{action && onAction && <button className="button button-primary" onClick={onAction}>{action} <ArrowRight size={16} /></button>}</div>;
}

function HoldingModal({ assets, symbol, shares, onSymbolChange, onSharesChange, onClose, onSubmit }: { assets: Asset[]; symbol: string; shares: string; onSymbolChange: (value: string) => void; onSharesChange: (value: string) => void; onClose: () => void; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="modal-card holding-modal" role="dialog" aria-modal="true" aria-labelledby="holding-title" onSubmit={onSubmit}>
      <div className="asset-modal-top"><div><span className="eyebrow">PERSONAL TRACKER</span><h2 id="holding-title">Add a holding</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
      <p className="muted">Use sample demo values to explore how tracking works. This is not linked to an account.</p>
      <label className="form-field">Company or fund<select value={symbol} onChange={(event) => onSymbolChange(event.target.value)}>{assets.map((asset) => <option key={asset.symbol} value={asset.symbol}>{asset.symbol} — {asset.name}</option>)}</select></label>
      <label className="form-field">Number of shares<input type="number" min="0.000001" max="1000000" step="any" value={shares} onChange={(event) => onSharesChange(event.target.value)} required /></label>
      <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit">Save holding <Check size={16} /></button></div>
    </form>
  </div>;
}

export default App;
