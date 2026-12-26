 "use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, ArrowUpRight, Bell, Blocks, Database, ExternalLink, RefreshCw, Search, ShieldCheck, Wallet } from "lucide-react";

type Token = {
  chain: string;
  address: string;
  description: string | null;
  url: string | null;
  icon: string | null;
  boostAmount: number | null;
  symbol: string | null;
  priceUsd: string | null;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  fdvUsd: number | null;
  dex: string | null;
  pairAddress: string | null;
  pairDataAvailable: boolean;
  source: string;
  fetchedAt: string;
};

type Feed = {
  tokens: Token[];
  sources: { dexScreenerProfiles: boolean; dexScreenerBoosts: boolean };
  fetchedAt: string;
  note: string;
};

const chains = [
  { id: "all", label: "All chains" },
  { id: "solana", label: "Solana" },
  { id: "ethereum", label: "Ethereum" },
  { id: "base", label: "Base" },
  { id: "bsc", label: "BNB Chain" }
];

function shortAddress(value: string) {
  return value.length > 18 ? `${value.slice(0, 8)}…${value.slice(-6)}` : value;
}

export default function Home() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chain, setChain] = useState("all");
  const [query, setQuery] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/discover", { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load discovery feed.");
      const data = (await response.json()) as Feed;
      setFeed(data);
      setLastUpdated(new Date(data.fetchedAt).toLocaleTimeString());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unexpected data error.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  const visibleTokens = useMemo(() => {
    if (!feed) return [];
    return feed.tokens.filter((token) => {
      const matchesChain = chain === "all" || token.chain.toLowerCase() === chain;
      const haystack = `${token.address} ${token.description ?? ""} ${token.chain}`.toLowerCase();
      return matchesChain && haystack.includes(query.toLowerCase());
    });
  }, [feed, chain, query]);

  return (
    <main className="min-h-screen">
      <header className="border-b border-line bg-[#10192a]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-2 text-emerald-300"><Activity size={22}/></div>
            <div>
              <div className="text-sm font-bold tracking-[0.18em]">SMART MONEY RADAR</div>
              <div className="mt-1 text-xs text-slate-400">MULTI-CHAIN ON-CHAIN INTELLIGENCE</div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400"/>
            READ ONLY · NO TRADING
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8">
        <section className="mb-7 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-line bg-panel p-6">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-widest text-emerald-300"><Blocks size={15}/> ON-CHAIN DISCOVERY</div>
            <h1 className="max-w-2xl text-3xl font-bold leading-tight md:text-4xl">Spot early token activity.<br/><span className="text-emerald-300">Verify before you act.</span></h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400">Track newly surfaced token profiles across Solana, Ethereum, BNB Chain and Base. Wallet reputation, realized P&amp;L and contract-risk checks will remain unverified until their chain data providers are connected.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {chains.slice(1).map((item) => <span key={item.id} className="rounded-lg border border-line bg-[#111b2c] px-3 py-2 text-xs text-slate-300">{item.label}</span>)}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-2xl border border-line bg-panel p-5">
              <div className="flex items-center justify-between text-slate-400"><span className="text-xs">DISCOVERED PROFILES</span><Database size={17}/></div>
              <div className="mt-3 text-3xl font-semibold">{feed ? feed.tokens.length : "—"}</div>
              <div className="mt-1 text-xs text-slate-500">Matching supported chains in current provider feed</div>
            </div>
            <div className="rounded-2xl border border-line bg-panel p-5">
              <div className="flex items-center justify-between text-slate-400"><span className="text-xs">WALLET REPUTATION</span><Wallet size={17}/></div>
              <div className="mt-3 text-xl font-semibold text-amber-300">NOT CONNECTED</div>
              <div className="mt-1 text-xs text-slate-500">No wallet scores or P&amp;L are fabricated</div>
            </div>
          </div>
        </section>

        <section className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="text-xs font-semibold tracking-widest text-slate-500">LIVE DATA FEED</div>
            <h2 className="mt-1 text-xl font-semibold">Latest token profiles</h2>
            <p className="mt-1 text-xs text-slate-500">Discovery: DexScreener · Uniswap pools surfaced when indexed by the feed · {lastUpdated ? `Updated ${lastUpdated}` : "Waiting for first response"}</p>
          </div>
          <button onClick={() => void load()} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-panel px-4 py-2.5 text-sm hover:border-emerald-400/50 disabled:opacity-50">
            <RefreshCw size={15} className={loading ? "animate-spin" : ""}/> Refresh feed
          </button>
        </section>

        <section className="mb-4 flex flex-col gap-3 rounded-2xl border border-line bg-panel p-3 md:flex-row">
          <div className="flex flex-wrap gap-2">
            {chains.map((item) => <button key={item.id} onClick={() => setChain(item.id)} className={`rounded-lg px-3 py-2 text-xs ${chain === item.id ? "bg-emerald-400 text-slate-950" : "bg-[#0d1626] text-slate-400 hover:text-white"}`}>{item.label}</button>)}
          </div>
          <div className="relative min-w-0 flex-1 md:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search address or description" className="w-full rounded-lg border border-line bg-[#0d1626] py-2 pl-9 pr-3 text-xs outline-none focus:border-emerald-400/60"/>
          </div>
        </section>

        {error && <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300"><AlertTriangle size={17}/>{error}</div>}
        {loading && !feed && <div className="rounded-2xl border border-line bg-panel p-10 text-center text-sm text-slate-400">Loading verified provider response…</div>}
        {!loading && feed && visibleTokens.length === 0 && <div className="rounded-2xl border border-line bg-panel p-10 text-center text-sm text-slate-400">No profiles match this filter in the current feed.</div>}

        {visibleTokens.length > 0 && <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibleTokens.map((token) => (
            <article key={`${token.chain}:${token.address}`} className="rounded-2xl border border-line bg-panel p-4 transition hover:border-emerald-400/30">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {token.icon ? <img src={token.icon} alt="" className="h-10 w-10 rounded-full bg-slate-800 object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }}/> : <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#243149] text-emerald-300"><Blocks size={18}/></div>}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{token.description || "Unlabelled token profile"}</div>
                    <div className="mt-1 text-xs capitalize text-slate-500">{token.chain}</div>
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-slate-600/60 px-2 py-1 text-[10px] text-slate-400">PROFILE</span>
              </div>
              <div className="mt-4 rounded-lg bg-[#0d1626] p-3">
                <div className="text-[10px] text-slate-500">TOKEN ADDRESS</div>
                <div className="mt-1 break-all font-mono text-xs text-slate-300">{shortAddress(token.address)}</div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-[#0d1626] p-2"><div className="text-[10px] text-slate-500">PRICE USD</div><div className="mt-1 text-xs text-slate-200">{token.priceUsd ? `${Number(token.priceUsd).toPrecision(5)}` : "Unavailable"}</div></div>
                <div className="rounded-lg bg-[#0d1626] p-2"><div className="text-[10px] text-slate-500">LIQUIDITY</div><div className="mt-1 text-xs text-slate-200">{token.liquidityUsd === null ? "Unavailable" : `${token.liquidityUsd.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}</div></div>
                <div className="rounded-lg bg-[#0d1626] p-2"><div className="text-[10px] text-slate-500">24H VOLUME</div><div className="mt-1 text-xs text-slate-200">{token.volume24hUsd === null ? "Unavailable" : `${token.volume24hUsd.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}</div></div>
                <div className="rounded-lg bg-[#0d1626] p-2"><div className="text-[10px] text-slate-500">FULLY DILUTED VALUE</div><div className="mt-1 text-xs text-slate-200">{token.fdvUsd === null ? "Unavailable" : `${token.fdvUsd.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}</div></div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">{token.dex ? `DEX · ${token.dex}` : "DEX pair"}{token.dex?.toLowerCase().includes("uniswap") ? " · UNISWAP POOL" : ""}</span>
                <span className="text-slate-400">{token.boostAmount === null ? "No boost data" : `Boost ${token.boostAmount}`}</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <span className="inline-flex items-center gap-1 text-[11px] text-amber-300"><AlertTriangle size={13}/> {token.pairDataAvailable ? "Not safety-checked" : "Pair data unavailable"}</span>
                {token.url && <a href={token.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-emerald-300 hover:text-emerald-200">Open pair <ArrowUpRight size={14}/></a>}
              </div>
            </article>
          ))}
        </div>}

        <section className="mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-line bg-panel p-4"><div className="flex items-center gap-2 text-sm font-medium"><Database size={16} className="text-emerald-300"/> Discovery provider</div><p className="mt-2 text-xs text-slate-400">DexScreener profile and latest boost endpoints.</p><p className={`mt-3 text-xs ${feed?.sources.dexScreenerProfiles ? "text-emerald-300" : "text-amber-300"}`}>{feed?.sources.dexScreenerProfiles ? "Connected · response received" : "Waiting / unavailable"}</p></div>
          <div className="rounded-xl border border-line bg-panel p-4"><div className="flex items-center gap-2 text-sm font-medium"><Blocks size={16} className="text-emerald-300"/> Uniswap pools</div><p className="mt-2 text-xs text-slate-400">Uniswap v2/v3/v4 pools are included when returned by the DEX pair feed. Direct Uniswap subgraph indexing is a separate integration.</p><p className="mt-3 text-xs text-amber-300">Direct indexer pending · The Graph API key required</p></div>
          <div className="rounded-xl border border-line bg-panel p-4"><div className="flex items-center gap-2 text-sm font-medium"><ShieldCheck size={16} className="text-amber-300"/> Token safety</div><p className="mt-2 text-xs text-slate-400">Honeypot, owner privileges, holder concentration and liquidity locks.</p><p className="mt-3 text-xs text-amber-300">Provider integration pending</p></div>
          <div className="rounded-xl border border-line bg-panel p-4"><div className="flex items-center gap-2 text-sm font-medium"><Bell size={16} className="text-amber-300"/> Smart money alerts</div><p className="mt-2 text-xs text-slate-400">Three or more vetted wallets buying the same token in a short window.</p><p className="mt-3 text-xs text-amber-300">Wallet history integration pending</p></div>
        </section>

        <footer className="mt-8 flex flex-col gap-2 border-t border-line py-5 text-[11px] text-slate-500 md:flex-row md:items-center md:justify-between">
          <span>SMART MONEY RADAR · INDEPENDENT PROJECT</span>
          <span className="inline-flex items-center gap-1"><ShieldCheck size={13}/> Read-only monitoring. No wallet connection or trade execution.</span>
        </footer>
        {feed?.note && <p className="mt-2 text-center text-[10px] text-slate-600">{feed.note}</p>}
      </div>
    </main>
  );
}
