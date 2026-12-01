import { ArrowDownRight, ArrowUpRight, Bookmark, BookmarkCheck, X } from "lucide-react";
import Sparkline from "./Sparkline";
import type { Asset } from "../types";

interface AssetModalProps {
  asset: Asset;
  saved: boolean;
  onClose: () => void;
  onToggleSave: (symbol: string) => void;
}

export default function AssetModal({ asset, saved, onClose, onToggleSave }: AssetModalProps) {
  const positive = asset.changePercent >= 0;
  const MoveIcon = positive ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal-card asset-modal" role="dialog" aria-modal="true" aria-labelledby="asset-title">
        <div className="asset-modal-top">
          <div className="asset-avatar large">{asset.symbol.slice(0, 1)}</div>
          <button className="icon-button" onClick={onClose} aria-label="Close asset details"><X size={19} /></button>
        </div>
        <div className="asset-title-row">
          <div><h2 id="asset-title">{asset.name}</h2><p className="muted">{asset.symbol} <span className="dot-separator">·</span> {asset.category}</p></div>
          <button className={saved ? "button button-saved" : "button button-outline"} onClick={() => onToggleSave(asset.symbol)}>
            {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}{saved ? "Saved" : "Add to watchlist"}
          </button>
        </div>
        <div className="asset-price-row">
          <strong>${asset.price.toFixed(2)}</strong>
          <span className={positive ? "change positive" : "change negative"}><MoveIcon size={15} />{Math.abs(asset.changePercent).toFixed(2)}% today</span>
        </div>
        <div className="detail-chart"><Sparkline values={asset.history} positive={positive} large /></div>
        <div className="chart-labels"><span>Earlier</span><span>Sample movement · illustrative only</span><span>Now</span></div>
        <p className="asset-description">{asset.description}</p>
        <div className="asset-facts">
          <div><span className="muted">Category</span><strong>{asset.category}</strong></div>
          <div><span className="muted">Sample size</span><strong>{asset.marketCap}</strong></div>
          <div><span className="muted">Risk context</span><strong>{asset.risk}</strong></div>
        </div>
        <p className="data-disclaimer">Demo quote only — not live market data or a recommendation to buy or sell.</p>
      </section>
    </div>
  );
}
