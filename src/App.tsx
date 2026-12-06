import { useMemo, useState, type FormEvent, type CSSProperties } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpDown,
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  Clock3,
  Command,
  Copy,
  CreditCard,
  Download,
  Filter,
  LayoutDashboard,
  LineChart,
  Menu,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  TrendingDown,
  TrendingUp,
  Wallet,
  X
} from "lucide-react";

type Page = "dashboard" | "trade" | "markets" | "assets" | "private";
type Action = "Deposit" | "Withdraw" | "Swap" | "Transfer" | null;
type Asset = {
  name: string;
  symbol: string;
  price: string;
  change: number;
  color: string;
  mark: string;
  balance: string;
  value: string;
  volume: string;
  cap: string;
  spark: number[];
};

const assets: Asset[] = [
  { name: "Bitcoin", symbol: "BTC", price: "$64,280.50", change: 3.45, color: "#f7931a", mark: "₿", balance: "0.8421 BTC", value: "$54,137.84", volume: "$18.43B", cap: "$1.26T", spark: [22, 28, 25, 34, 30, 39, 35, 48, 44, 52, 46, 58] },
  { name: "Solana", symbol: "SOL", price: "$520.40", change: 36.7, color: "#8b5cf6", mark: "≋", balance: "21.340 SOL", value: "$11,106.34", volume: "$4.45B", cap: "$8.54B", spark: [18, 22, 20, 30, 27, 36, 31, 42, 45, 39, 55, 62] },
  { name: "Ethereum", symbol: "ETH", price: "$4,320.75", change: -2.89, color: "#8895ac", mark: "◆", balance: "4.250 ETH", value: "$18,313.18", volume: "$32.43B", cap: "$3.54T", spark: [62, 58, 60, 50, 54, 45, 51, 43, 47, 38, 42, 34] },
  { name: "Utrust", symbol: "UTK", price: "$0.84", change: 32.1, color: "#6475dc", mark: "U", balance: "1,250 UTK", value: "$1,050.00", volume: "$4.54B", cap: "$8.56B", spark: [12, 16, 14, 22, 18, 28, 25, 34, 31, 39, 43, 50] },
  { name: "Quant", symbol: "QNT", price: "$520.40", change: 37.4, color: "#f07535", mark: "✣", balance: "2.100 QNT", value: "$1,092.84", volume: "$45.63B", cap: "$88.44B", spark: [14, 19, 17, 25, 22, 32, 30, 35, 33, 45, 42, 56] },
  { name: "Ripple", symbol: "XRP", price: "$0.72", change: 4.2, color: "#28a6c9", mark: "✕", balance: "780 XRP", value: "$561.60", volume: "$2.18B", cap: "$38.40B", spark: [28, 25, 31, 29, 37, 33, 41, 39, 48, 44, 50, 57] },
  { name: "Cardano", symbol: "ADA", price: "$0.40", change: -0.45, color: "#21b6c7", mark: "⠿", balance: "1,200 ADA", value: "$480.00", volume: "$684M", cap: "$14.2B", spark: [46, 42, 45, 40, 43, 36, 39, 34, 38, 33, 35, 31] },
  { name: "Avalanche", symbol: "AVAX", price: "$35.80", change: -1.2, color: "#e84142", mark: "▲", balance: "5.500 AVAX", value: "$196.90", volume: "$519M", cap: "$13.6B", spark: [56, 52, 54, 48, 50, 42, 46, 40, 43, 37, 39, 34] },
  { name: "Stellar", symbol: "XLM", price: "$0.11", change: 1.87, color: "#e6e8ec", mark: "✦", balance: "420 XLM", value: "$46.20", volume: "$122M", cap: "$3.2B", spark: [25, 28, 24, 31, 30, 35, 32, 39, 36, 43, 42, 47] }
];

const marketLeaders = [
  ["61,479.60", "0.00400 BTC", "$1.5M"],
  ["61,479.21", "0.08492 BTC", "$1.5M"],
  ["61,478.98", "0.00027 BTC", "$1.5M"],
  ["61,478.51", "0.00009 BTC", "$1.5M"],
  ["61,478.28", "0.08009 BTC", "$1.5M"],
  ["61,478.00", "0.04091 BTC", "$1.5M"]
];

const lineData = [48, 52, 50, 56, 51, 58, 62, 57, 45, 53, 49, 58, 61, 55, 65, 62, 52, 59, 67, 60, 54, 62, 57, 70, 65, 61, 72, 64, 70, 66, 76, 72, 68, 78, 72, 82, 77, 83, 75, 80, 76, 86, 81, 88, 82, 85, 78, 83, 79, 91, 85, 89];

function Logo() {
  return (
    <div className="brand-lockup">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>Coinix</span>
    </div>
  );
}

function CoinIcon({ asset, small = false }: { asset: Asset; small?: boolean }) {
  return <span className={small ? "coin-icon coin-icon-small" : "coin-icon"} style={{ "--coin": asset.color } as CSSProperties}>{asset.mark}</span>;
}

function Sparkline({ values, negative = false }: { values: number[]; negative?: boolean }) {
  const points = values.map((value, index) => (index * 100) / (values.length - 1) + "," + (52 - value)).join(" ");
  return (
    <svg className="sparkline" viewBox="0 0 100 56" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke={negative ? "#e45c68" : "#24b98a"} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PortfolioChart({ period, onPeriodChange, compact = false }: { period: string; onPeriodChange: (period: string) => void; compact?: boolean }) {
  const chartPoints = lineData.map((value, index) => (18 + index * 15.1) + "," + (210 - value * 1.55)).join(" ");
  const periods = ["12H", "2H", "1D", "7D", "1M", "1Y"];
  return (
    <div className={compact ? "chart-wrap chart-wrap-compact" : "chart-wrap"}>
      <div className="chart-topline">
        <div>
          <div className="muted-label">Portfolio Value</div>
          <div className="chart-total">$83,727.90</div>
          <div className="positive tiny-change"><TrendingUp size={13} /> +3.1% <span>vs Last 24 hours</span></div>
        </div>
        <div className="periods">
          {periods.map((item) => <button key={item} className={period === item ? "period active" : "period"} onClick={() => onPeriodChange(item)}>{item}</button>)}
        </div>
      </div>
      <div className="chart-area">
        <div className="chart-grid-lines"><span /><span /><span /><span /></div>
        <svg viewBox="0 0 800 235" preserveAspectRatio="none" className="portfolio-svg" role="img" aria-label="Portfolio value trend chart">
          <defs>
            <linearGradient id="portfolio-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#179e78" stopOpacity=".17" />
              <stop offset="100%" stopColor="#179e78" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={"18,235 " + chartPoints + " 778,235"} fill="url(#portfolio-fill)" />
          <polyline points={chartPoints} fill="none" stroke="#179e78" strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round" />
          <line x1="650" y1="20" x2="650" y2="213" stroke="#16a77f" strokeDasharray="4 5" strokeWidth="1.2" opacity=".7" />
          <circle cx="650" cy="78" r="6" fill="#d9fff3" stroke="#20b88e" strokeWidth="3" />
        </svg>
        <div className="chart-tooltip"><span>June 2026</span><strong>44,008.12 BTC</strong><em>+23.48%</em></div>
      </div>
      <div className="chart-days">
        {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day, index) => <span className={index === 4 ? "selected-day" : ""} key={day}>{day}</span>)}
      </div>
    </div>
  );
}

function AssetTable({ rows, query = "", selectable = false }: { rows: Asset[]; query?: string; selectable?: boolean }) {
  const [selected, setSelected] = useState<string[]>([]);
  const visible = rows.filter((asset) => (asset.name + " " + asset.symbol).toLowerCase().includes(query.toLowerCase()));
  const toggle = (symbol: string) => setSelected((current) => current.includes(symbol) ? current.filter((item) => item !== symbol) : [...current, symbol]);
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead><tr>
          {selectable && <th className="check-cell"><span className="sr-only">Select</span></th>}
          <th>Assets <span className="sort-mark">↕</span></th><th>Price</th><th>24h Change</th><th>7d Change</th><th>Volume (24h)</th><th>24h Trend</th><th className="right-align">Market Cap</th>
        </tr></thead>
        <tbody>
          {visible.map((asset) => <tr key={asset.symbol}>
            {selectable && <td className="check-cell"><input type="checkbox" checked={selected.includes(asset.symbol)} onChange={() => toggle(asset.symbol)} aria-label={"Select " + asset.name} /></td>}
            <td><div className="asset-name"><CoinIcon asset={asset} small /><span><strong>{asset.name}</strong><small>{asset.symbol}</small></span></div></td>
            <td className="numeric">{asset.price}</td>
            <td className={asset.change >= 0 ? "positive numeric" : "negative numeric"}>{asset.change >= 0 ? "↗ +" : "↘ "}{Math.abs(asset.change).toFixed(2)}%</td>
            <td className={asset.change >= 0 ? "positive numeric" : "negative numeric"}>{asset.change >= 0 ? "↗ +" : "↘ "}{(Math.abs(asset.change) * .87).toFixed(2)}%</td>
            <td className="numeric">{asset.volume}</td>
            <td className="spark-cell"><Sparkline values={asset.spark} negative={asset.change < 0} /></td>
            <td className="numeric right-align">{asset.cap}</td>
          </tr>)}
          {visible.length === 0 && <tr><td className="empty-state" colSpan={selectable ? 9 : 8}>No assets match your search.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function BalancePanel({ onAction }: { onAction: (action: Action) => void }) {
  const actions = [
    { label: "Deposit", icon: CreditCard },
    { label: "Withdraw", icon: Download },
    { label: "Swap", icon: ArrowLeftRight },
    { label: "Transfer", icon: ArrowUpDown }
  ];
  return (
    <section className="panel balance-panel">
      <div className="panel-heading"><h2>My Balance</h2><span className="chain-pill"><span className="bnb-mark">◆</span> BNB Chain <ChevronDown size={12} /></span></div>
      <div className="balance-amount">$102,540.00</div>
      <div className="balance-meta"><span>16:12:45</span><button className="inline-button"><RefreshCw size={12} /> Refresh</button></div>
      <div className="balance-actions">{actions.map(({ label, icon: Icon }) => <button key={label} onClick={() => onAction(label as Action)}><Icon size={17} /> {label}</button>)}</div>
    </section>
  );
}

function TopAssets({ onAssetClick }: { onAssetClick: (symbol: string) => void }) {
  return (
    <section className="panel top-assets">
      <div className="panel-heading"><h2>Top Assets</h2><button className="icon-button" aria-label="More asset options"><MoreHorizontal size={19} /></button></div>
      <div className="asset-list-head"><span>Assets ↕</span><span>Price ↕</span><span>Dynamic ↕</span></div>
      {[assets[2], assets[0], assets[1], assets[8], assets[6], assets[7], assets[5], assets[4], assets[3]].map((asset) => (
        <button className="top-asset-row" key={asset.symbol} onClick={() => onAssetClick(asset.symbol)}>
          <CoinIcon asset={asset} />
          <span className="top-asset-name"><strong>{asset.name}</strong><small>{asset.symbol}</small></span>
          <span className="asset-price">{asset.price}</span>
          <span className={asset.change >= 0 ? "positive asset-dynamic" : "negative asset-dynamic"}>{asset.change >= 0 ? "+" : ""}{asset.change.toFixed(2)}%</span>
        </button>
      ))}
    </section>
  );
}

function StatCard({ name, symbol, price, change }: { name: string; symbol: string; price: string; change: number }) {
  return (
    <div className="stat-card">
      <span className="stat-title">{name}</span>
      <span className="stat-symbol">{symbol}/USDT</span>
      <span className="stat-price">{price}</span>
      <span className="stat-footer">vs Last Week <b className={change >= 0 ? "positive" : "negative"}>{change >= 0 ? "▲ +" : "▼ "}{Math.abs(change).toFixed(1)}%</b></span>
    </div>
  );
}

function RecentTransactions({ query, onSearch }: { query: string; onSearch: (value: string) => void }) {
  return (
    <section className="panel recent-panel">
      <div className="recent-heading">
        <h2>Recent transactions</h2>
        <div className="table-tools">
          <label className="table-search"><Search size={14} /><input value={query} onChange={(event) => onSearch(event.target.value)} placeholder="Search" aria-label="Search transactions" /></label>
          <div className="mini-filter"><button>1D</button><button>7D</button><button>1M</button><button className="active">1Y</button></div>
          <button className="select-filter">24H <ChevronDown size={13} /></button>
        </div>
      </div>
      <AssetTable rows={assets.slice(0, 5)} query={query} selectable />
    </section>
  );
}

function Dashboard({ onAction, onAssetClick, query, onSearch }: { onAction: (action: Action) => void; onAssetClick: (symbol: string) => void; query: string; onSearch: (value: string) => void }) {
  const [period, setPeriod] = useState("7D");
  return (
    <main className="dashboard-grid">
      <aside className="left-column"><BalancePanel onAction={onAction} /><TopAssets onAssetClick={onAssetClick} /></aside>
      <section className="main-column">
        <div className="stats-grid">
          {[
            { name: "Bitcoin", symbol: "BTC", price: "$12,540.00", change: 3.1 },
            { name: "Litecoin", symbol: "LTC", price: "$135.10", change: 0.8 },
            { name: "Ripple", symbol: "XRP", price: "$0.72", change: -1.2 },
            { name: "Ethereum", symbol: "ETH", price: "$1,040.50", change: 5.6 }
          ].map((asset) => <StatCard key={asset.symbol} {...asset} />)}
        </div>
        <section className="panel portfolio-panel"><PortfolioChart period={period} onPeriodChange={setPeriod} /></section>
        <RecentTransactions query={query} onSearch={onSearch} />
      </section>
    </main>
  );
}

function MarketLeaders() {
  return (
    <section className="panel leaders-panel">
      <div className="panel-heading"><h2>Market Leaders</h2><button className="icon-button"><MoreHorizontal size={18} /></button></div>
      <div className="leaders-head"><span>PRICE</span><span>SIZE (USD)</span><span>TOTAL (USD)</span></div>
      {marketLeaders.map((row, index) => <div className="leader-row" key={index}><b>{row[0]}</b><span>{row[1]}</span><span>{row[2]}</span></div>)}
      <div className="spread-line"><span>Spread</span><b>0.002%</b></div>
      {marketLeaders.slice(0, 3).map((row, index) => <div className="leader-row sell-row" key={"sell" + index}><b>{(61476.16 - index * 3.12).toLocaleString("en-US", { minimumFractionDigits: 2 })}</b><span>{row[1]}</span><span>32.40K</span></div>)}
    </section>
  );
}

function TradingChart() {
  const candles = [
    [178, 138, 194, 120], [164, 151, 178, 139], [183, 160, 197, 150], [146, 166, 180, 133],
    [132, 145, 155, 119], [156, 125, 163, 112], [117, 139, 148, 102], [128, 112, 137, 94],
    [98, 125, 133, 88], [112, 91, 121, 77], [85, 104, 114, 68], [102, 76, 116, 65],
    [79, 91, 106, 61], [94, 66, 103, 52], [61, 82, 93, 50], [75, 55, 87, 41],
    [54, 71, 84, 35], [67, 45, 76, 30], [42, 58, 70, 25], [54, 37, 63, 20],
    [33, 49, 60, 15], [48, 29, 57, 12], [28, 40, 50, 8], [38, 24, 48, 5]
  ];
  return (
    <div className="trading-chart">
      <div className="chart-info-row"><span>O <b>22,819.45</b></span><span>H <b>23,150.00</b></span><span>L <b>22,794.21</b></span><span>C <b className="positive">23,097.00</b></span><span className="positive">+277.55 (+1.21%)</span></div>
      <div className="candle-chart">
        <div className="candle-grid"><span>25,000.00</span><span>24,500.00</span><span>24,000.00</span><span>23,500.00</span><span>23,000.00</span><span>22,500.00</span><span>22,000.00</span><span>21,500.00</span></div>
        <svg viewBox="0 0 760 230" preserveAspectRatio="none" role="img" aria-label="Bitcoin candlestick chart">
          {candles.map(([open, close, high, low], index) => {
            const up = close >= open;
            const color = up ? "#22bc8a" : "#e45b64";
            const x = 20 + index * 29.5;
            const y = Math.min(open, close);
            const height = Math.max(8, Math.abs(close - open));
            return <g key={index} stroke={color} fill={color}><line x1={x + 5} y1={high} x2={x + 5} y2={low} strokeWidth="1.5" /><rect x={x} y={y} width="10" height={height} rx="1" /></g>;
          })}
          <line x1="0" y1="198" x2="760" y2="198" stroke="#25b88b" strokeDasharray="5 5" opacity=".8" />
        </svg>
        <div className="candle-x-axis"><span>01:00</span><span>02:00</span><span>03:00</span><span>04:00</span><span>05:00</span><span>06:00</span><span>07:00</span><span>08:00</span><span>09:00</span><span>10:00</span><span>11:00</span><span>12:00</span><span>13:00</span></div>
      </div>
    </div>
  );
}

function OrderPanel({ onOrder }: { onOrder: () => void }) {
  const [side, setSide] = useState<"BUY" | "SELL">("BUY");
  const [amount, setAmount] = useState("4.60");
  return (
    <section className="panel order-panel">
      <h2>Buy Crypto</h2>
      <div className="segmented"><button className={side === "BUY" ? "active" : ""} onClick={() => setSide("BUY")}>BUY</button><button className={side === "SELL" ? "active" : ""} onClick={() => setSide("SELL")}>SELL</button></div>
      <div className="order-fields">
        <div className="field-pair"><label>Trigger Price<input defaultValue="8,654" /></label><label>Order Price<input defaultValue="9,344" /></label></div>
        <div className="margin-row"><span>Available Margin:</span><strong>293,784 USDT</strong></div>
        <label>I'm {side === "BUY" ? "Buying" : "Selling"}<div className="input-with-icon"><input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" /><span><b className="btc-dot">₿</b> BTC <ChevronDown size={12} /></span></div></label>
        <label>I'm Spending<div className="input-with-icon"><input defaultValue="532,680" inputMode="decimal" /><span><b className="flag-dot">●</b> USD <ChevronDown size={12} /></span></div></label>
        <div className="conversion-note">1 BTC ≈ USD 115,700</div>
        <div className="pay-with"><span>Pay with</span><div><span className="bnb-mark">◆</span><span><b>Crypto Wallet</b><small>•••• 3433</small></span><button>Change</button></div></div>
        <label className="checkbox-label"><input type="checkbox" /> Take Profit / Stop Loss</label>
        <button className="primary-order" onClick={onOrder}>Place {side === "BUY" ? "Order" : "Sell Order"}</button>
      </div>
    </section>
  );
}

function TopTraders() {
  const traders = [
    ["0xcf90...5c0e", "$47.73M", "$68,859", "$79,575", "+$4.85M", "+$43.85K", "$13.79M"],
    ["0xa1b2...9f8d", "$52.41M", "$72,134", "$81,220", "+$5.68M", "+$44.75K", "$15.02M"],
    ["0xd3f4...1b7a", "$38.29M", "$64,908", "$76,120", "-$2.14M", "-$9.10K", "$11.44M"]
  ];
  return <section className="panel traders-panel"><div className="panel-heading"><h2>Top Traders</h2><div className="trader-tabs"><button className="active">All</button><button>Long <b className="positive">4034</b></button><button>Short <b className="negative">5943</b></button></div></div><div className="table-scroll"><table className="data-table trader-table"><thead><tr>{["ADDRESS", "NOTIONAL", "ENTRY", "LIQUIDATION", "UNREALIZED PNL", "FUNDING", "ACCOUNT VALUE"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{traders.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={cell} className={index === 1 ? "negative numeric" : index === 4 || index === 5 ? (cell.startsWith("+") ? "positive numeric" : "negative numeric") : "numeric"}>{cell}</td>)}</tr>)}</tbody></table></div></section>;
}

function TradePage({ onOrder }: { onOrder: () => void }) {
  const [interval, setInterval] = useState("24H");
  return (
    <main className="trade-layout">
      <aside className="trade-left"><MarketLeaders /></aside>
      <section className="trade-center">
        <section className="panel trading-panel">
          <div className="trading-title"><div className="asset-name"><CoinIcon asset={assets[0]} /><span><strong>Bitcoin</strong><small>BTC/USDT #1 <Star size={11} /></small></span></div><div className="trading-controls">{["12H", "24H", "7D", "1M", "6M", "1Y"].map((item) => <button className={interval === item ? "active" : ""} key={item} onClick={() => setInterval(item)}>{item}</button>)}<button className="trading-view">Trading View <ChevronDown size={12} /></button><button className="icon-button"><SlidersHorizontal size={15} /></button></div></div>
          <div className="trading-metrics"><div><small>MARK</small><b>$61,477.48</b></div><div><small>24H CHANGE</small><b className="positive">+1,805/+2.98%</b></div><div><small>24H VOLUME</small><b>$2.3B</b></div><div><small>OPEN INTEREST</small><b>$2.1B</b></div><div><small>FUNDING / COUNTDOWN</small><b className="positive">0.0013% <span>00:51:17</span></b></div></div>
          <TradingChart />
        </section>
        <TopTraders />
      </section>
      <aside className="trade-right"><OrderPanel onOrder={onOrder} /></aside>
    </main>
  );
}

function MarketsPage({ query, onSearch, onAssetClick }: { query: string; onSearch: (value: string) => void; onAssetClick: (symbol: string) => void }) {
  const [category, setCategory] = useState("All assets");
  const [sort, setSort] = useState("Market cap");
  const [watchlist, setWatchlist] = useState<string[]>(["BTC", "ETH"]);
  const rows = useMemo(() => {
    let result = assets.filter((asset) => (asset.name + asset.symbol).toLowerCase().includes(query.toLowerCase()));
    if (category === "Gainers") result = result.filter((asset) => asset.change > 0);
    if (category === "Losers") result = result.filter((asset) => asset.change < 0);
    if (sort === "Price") result = [...result].sort((a, b) => Number(b.price.replace(/[$,]/g, "")) - Number(a.price.replace(/[$,]/g, "")));
    if (sort === "24h change") result = [...result].sort((a, b) => b.change - a.change);
    return result;
  }, [category, query, sort]);
  return (
    <main className="page-stack">
      <div className="page-title-row"><div><div className="eyebrow">EXPLORE</div><h1>Market overview</h1><p>Track prices and discover opportunities across the market.</p></div><button className="outline-button"><Filter size={15} /> Filters</button></div>
      <div className="market-overview-cards"><div className="panel market-overview-card"><span>Total market cap</span><b>$2.48T</b><em className="positive">↗ 2.34% today</em></div><div className="panel market-overview-card"><span>24h trading volume</span><b>$86.21B</b><em className="positive">↗ 8.12% today</em></div><div className="panel market-overview-card"><span>BTC dominance</span><b>52.8%</b><em className="negative">↘ 0.42% today</em></div><div className="panel market-overview-card"><span>Active assets</span><b>12,480</b><em className="muted">Across 620 exchanges</em></div></div>
      <section className="panel market-table-panel">
        <div className="market-toolbar"><div className="segmented market-categories">{["All assets", "Gainers", "Losers"].map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="table-search market-search"><Search size={14} /><input value={query} onChange={(event) => onSearch(event.target.value)} placeholder="Search assets" /></label><select className="sort-select" value={sort} onChange={(event) => setSort(event.target.value)}><option>Market cap</option><option>Price</option><option>24h change</option></select></div>
        <div className="table-scroll"><table className="data-table market-table"><thead><tr><th>#</th><th>Asset</th><th>Price</th><th>24h Change</th><th>7d Change</th><th>Volume (24h)</th><th>Market Cap</th><th>Last 7 days</th><th>Watchlist</th></tr></thead><tbody>{rows.map((asset, index) => <tr key={asset.symbol} onClick={() => onAssetClick(asset.symbol)}><td className="muted">{index + 1}</td><td><div className="asset-name"><CoinIcon asset={asset} small /><span><strong>{asset.name}</strong><small>{asset.symbol}</small></span></div></td><td className="numeric">{asset.price}</td><td className={asset.change >= 0 ? "positive numeric" : "negative numeric"}>{asset.change >= 0 ? "+" : ""}{asset.change.toFixed(2)}%</td><td className={asset.change >= 0 ? "positive numeric" : "negative numeric"}>{asset.change >= 0 ? "+" : ""}{(asset.change * .87).toFixed(2)}%</td><td className="numeric">{asset.volume}</td><td className="numeric">{asset.cap}</td><td className="spark-cell"><Sparkline values={asset.spark} negative={asset.change < 0} /></td><td><button className={watchlist.includes(asset.symbol) ? "watch-button watched" : "watch-button"} aria-label={"Toggle " + asset.name + " watchlist"} onClick={(event) => { event.stopPropagation(); setWatchlist((current) => current.includes(asset.symbol) ? current.filter((item) => item !== asset.symbol) : [...current, asset.symbol]); }}><Star size={16} fill={watchlist.includes(asset.symbol) ? "currentColor" : "none"} /></button></td></tr>)}</tbody></table></div>
      </section>
    </main>
  );
}

function AssetsPage({ onAction, onAssetClick }: { onAction: (action: Action) => void; onAssetClick: (symbol: string) => void }) {
  const [period, setPeriod] = useState("7D");
  return (
    <main className="page-stack">
      <div className="page-title-row"><div><div className="eyebrow">PORTFOLIO</div><h1>My Assets</h1><p>Manage your crypto holdings and track your portfolio performance.</p></div><div className="title-actions"><button className="outline-button" onClick={() => onAction("Withdraw")}><Download size={15} /> Withdraw</button><button className="primary-button" onClick={() => onAction("Deposit")}><Plus size={15} /> Deposit</button></div></div>
      <div className="assets-summary-grid"><section className="panel assets-value-card"><span>Total balance</span><strong>$102,540.00</strong><div className="positive"><TrendingUp size={14} /> +$3,824.50 (3.87%) <small>this week</small></div><div className="assets-mini-chart"><PortfolioChart period={period} onPeriodChange={setPeriod} compact /></div></section><section className="panel allocation-card"><div className="panel-heading"><h2>Asset allocation</h2><button className="icon-button"><MoreHorizontal size={18} /></button></div><div className="allocation-bar"><i /><i /><i /><i /><i /></div><div className="allocation-legend"><span><i className="legend-dot btc" />Bitcoin <b>52.8%</b></span><span><i className="legend-dot eth" />Ethereum <b>24.1%</b></span><span><i className="legend-dot sol" />Solana <b>10.8%</b></span><span><i className="legend-dot other" />Other <b>12.3%</b></span></div></section></div>
      <section className="panel holdings-panel"><div className="panel-heading"><h2>Your holdings</h2><button className="outline-button compact-button" onClick={() => onAction("Swap")}><ArrowLeftRight size={14} /> Swap assets</button></div><div className="table-scroll"><table className="data-table holdings-table"><thead><tr><th>Asset</th><th>Price</th><th>Balance</th><th>Value</th><th>24h Change</th><th>Last 7 days</th><th /></tr></thead><tbody>{assets.slice(0, 8).map((asset) => <tr key={asset.symbol} onClick={() => onAssetClick(asset.symbol)}><td><div className="asset-name"><CoinIcon asset={asset} small /><span><strong>{asset.name}</strong><small>{asset.symbol}</small></span></div></td><td className="numeric">{asset.price}</td><td className="numeric">{asset.balance}</td><td className="numeric">{asset.value}</td><td className={asset.change >= 0 ? "positive numeric" : "negative numeric"}>{asset.change >= 0 ? "+" : ""}{asset.change.toFixed(2)}%</td><td className="spark-cell"><Sparkline values={asset.spark} negative={asset.change < 0} /></td><td><button className="row-arrow" aria-label={"View " + asset.name}><ArrowUpRight size={16} /></button></td></tr>)}</tbody></table></div></section>
    </main>
  );
}

function ActionModal({ action, onClose }: { action: Action; onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const [asset, setAsset] = useState("BTC");
  const [submitted, setSubmitted] = useState(false);
  if (!action) return null;
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setSubmitted(true); };
  const descriptions: Record<Exclude<Action, null>, string> = {
    Deposit: "Add funds to your Coinix wallet using a supported payment method.",
    Withdraw: "Move assets from your Coinix wallet to an external address.",
    Swap: "Preview an exchange between two supported assets.",
    Transfer: "Move funds between your Coinix wallets."
  };
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="action-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><div><div className="eyebrow">WALLET</div><h2 id="modal-title">{action} funds</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></div>
        {submitted ? <div className="success-state"><span><Check size={24} /></span><h3>{action} request prepared</h3><p>This is a demo interface. No transaction has been sent.</p><button className="primary-button full-button" onClick={onClose}>Done</button></div> : <form onSubmit={submit}><p className="modal-description">{descriptions[action]}</p><label className="form-label">Asset<select value={asset} onChange={(event) => setAsset(event.target.value)}><option>BTC</option><option>ETH</option><option>USDT</option><option>SOL</option></select></label><label className="form-label">Amount<div className="amount-input"><input value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" required inputMode="decimal" /><span>{asset}</span></div></label><div className="available-row"><span>Available balance</span><b>{asset === "BTC" ? "0.8421 BTC" : asset === "ETH" ? "4.250 ETH" : asset === "SOL" ? "21.340 SOL" : "12,480.00 USDT"}</b></div><button className="primary-button full-button" type="submit">Continue <ArrowUpRight size={15} /></button><p className="secure-note"><ShieldCheck size={13} /> Secure demo flow · Review before confirming</p></form>}
      </section>
    </div>
  );
}

function OrderPreviewModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="action-modal" role="dialog" aria-modal="true" aria-labelledby="order-preview-title">
        <div className="modal-heading"><div><div className="eyebrow">SPOT TRADING</div><h2 id="order-preview-title">Order preview</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></div>
        <div className="success-state">
          <span><Check size={24} /></span>
          <h3>Your order is ready to review</h3>
          <p>This is a demo trading interface. No order has been submitted and no funds have moved.</p>
          <button className="primary-button full-button" onClick={onClose}>Done</button>
        </div>
      </section>
    </div>
  );
}

function AssetDetail({ asset, onClose, onAction }: { asset: Asset | undefined; onClose: () => void; onAction: (action: Action) => void }) {
  if (!asset) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="asset-detail-modal" role="dialog" aria-modal="true">
        <div className="modal-heading"><div className="asset-name"><CoinIcon asset={asset} /><span><h2>{asset.name}</h2><small>{asset.symbol} · Digital asset</small></span></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></div>
        <div className="detail-price">{asset.price}</div><div className={asset.change >= 0 ? "positive" : "negative"}>{asset.change >= 0 ? "+" : ""}{asset.change.toFixed(2)}% <span className="muted">in the last 24 hours</span></div>
        <div className="detail-chart"><Sparkline values={asset.spark} negative={asset.change < 0} /></div>
        <div className="detail-stats"><div><span>Your balance</span><b>{asset.balance}</b></div><div><span>Asset value</span><b>{asset.value}</b></div><div><span>24h volume</span><b>{asset.volume}</b></div></div>
        <div className="detail-actions"><button className="primary-button" onClick={() => onAction("Deposit")}><Plus size={15} /> Buy</button><button className="outline-button" onClick={() => onAction("Swap")}><ArrowLeftRight size={15} /> Swap</button><button className="outline-button" onClick={() => onAction("Withdraw")}><ArrowUpRight size={15} /> Send</button></div>
      </section>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [action, setAction] = useState<Action>(null);
  const [orderPreviewOpen, setOrderPreviewOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | undefined>();
  const [search, setSearch] = useState("");
  const [tradeMenu, setTradeMenu] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const openAsset = (symbol: string) => setSelectedAsset(assets.find((asset) => asset.symbol === symbol));
  const navItems: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "markets", label: "Markets", icon: BarChart3 },
    { id: "assets", label: "My Assets", icon: Wallet },
    { id: "private", label: "Private", icon: ShieldCheck }
  ];
  const title = page === "dashboard" ? "Dashboard" : page === "trade" ? "Spot Trading" : page === "markets" ? "Markets" : page === "assets" ? "My Assets" : "Private";
  if (page === "private") {
    return (
      <main className="private-screen">
        <input
          className="private-password"
          type="password"
          aria-label="Password"
          autoComplete="off"
          autoFocus
          onKeyDown={(event) => {
            if (event.key === "Escape") setPage("dashboard");
          }}
        />
      </main>
    );
  }
  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="mobile-menu-button icon-button" onClick={() => setMobileNavOpen(!mobileNavOpen)} aria-label="Toggle navigation"><Menu size={19} /></button>
        <button className="brand-button" onClick={() => setPage("dashboard")} aria-label="Coinix home"><Logo /></button>
        <nav className={mobileNavOpen ? "main-nav mobile-open" : "main-nav"} aria-label="Main navigation">
          <button className={page === "dashboard" ? "nav-link active" : "nav-link"} onClick={() => { setPage("dashboard"); setMobileNavOpen(false); }}>Dashboard</button>
          <div className="nav-dropdown-wrap"><button className={page === "trade" ? "nav-link active" : "nav-link"} onClick={() => setTradeMenu(!tradeMenu)}>Trade <ChevronDown size={13} /></button>
            {tradeMenu && <div className="trade-dropdown"><button onClick={() => { setPage("trade"); setTradeMenu(false); }}><span className="dropdown-icon"><LineChart size={17} /></span><span><b>Spot Trading</b><small>Trade crypto instantly with advanced market tools.</small></span></button><button onClick={() => { setPage("trade"); setTradeMenu(false); }}><span className="dropdown-icon"><BarChart3 size={17} /></span><span><b>Stock Trading</b><small>Invest in stocks and ETFs using crypto assets.</small></span></button><button onClick={() => { setPage("trade"); setTradeMenu(false); }}><span className="dropdown-icon"><Activity size={17} /></span><span><b>Margin Trading</b><small>Boost your trading power with leveraged positions.</small></span></button><button onClick={() => { setPage("markets"); setTradeMenu(false); }}><span className="dropdown-icon"><ArrowLeftRight size={17} /></span><span><b>P2P Marketplace</b><small>Buy and sell crypto through local payment methods.</small></span></button><button onClick={() => { setPage("trade"); setTradeMenu(false); }}><span className="dropdown-icon"><Settings size={17} /></span><span><b>Trading Bots</b><small>Automate trades with smart strategies.</small></span></button></div>}
          </div>
          {navItems.filter((item) => item.id !== "dashboard").map(({ id, label }) => <button key={id} className={page === id ? "nav-link active" : "nav-link"} onClick={() => { setPage(id); setMobileNavOpen(false); }}>{label}</button>)}
        </nav>
        <div className="topbar-spacer" />
        <label className="global-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search here..." /><span className="search-shortcut"><kbd>K</kbd><kbd><Command size={10} /></kbd></span></label>
        <button className="deposit-top" onClick={() => setAction("Deposit")}><Download size={17} /><span>Deposit</span></button>
        <button className="currency-pill" onClick={() => setPage("assets")}>$4,890 <span>USD</span></button>
        <div className="notification-wrap"><button className="icon-button notification-button" onClick={() => setNotificationsOpen(!notificationsOpen)} aria-label="Notifications"><Bell size={17} /><i /></button>{notificationsOpen && <div className="notification-popover"><b>Notifications</b><p>Your weekly portfolio report is ready.</p><p>BTC is up 3.45% in the last 24 hours.</p><button onClick={() => setNotificationsOpen(false)}>Mark as read</button></div>}</div>
        <button className="profile-button"><span className="avatar">O</span><span>Oripio</span><ChevronDown size={13} /></button>
      </header>
      <div className="mobile-page-label">{title}</div>
      {page === "dashboard" && <Dashboard onAction={setAction} onAssetClick={openAsset} query={search} onSearch={setSearch} />}
      {page === "trade" && <TradePage onOrder={() => setOrderPreviewOpen(true)} />}
      {page === "markets" && <MarketsPage query={search} onSearch={setSearch} onAssetClick={openAsset} />}
      {page === "assets" && <AssetsPage onAction={setAction} onAssetClick={openAsset} />}
      <footer className="app-footer"><span>© 2026 Coinix</span><span><i className="status-dot" /> All systems operational</span><span>Prices are illustrative demo data</span></footer>
      <ActionModal action={action} onClose={() => setAction(null)} />
      <OrderPreviewModal open={orderPreviewOpen} onClose={() => setOrderPreviewOpen(false)} />
      <AssetDetail asset={selectedAsset} onClose={() => setSelectedAsset(undefined)} onAction={(nextAction) => { setSelectedAsset(undefined); setAction(nextAction); }} />
    </div>
  );
}
