import { NextResponse } from "next/server";

export const revalidate = 30;

const allowedChains = new Set(["solana", "ethereum", "bsc", "base"]);

type TokenProfile = {
  chainId?: string;
  tokenAddress?: string;
  description?: string;
  url?: string;
  icon?: string;
};

type Boost = {
  chainId?: string;
  tokenAddress?: string;
  amount?: number;
  totalAmount?: number;
};

type Pair = {
  chainId?: string;
  dexId?: string;
  url?: string;
  pairAddress?: string;
  priceUsd?: string;
  fdv?: number;
  liquidity?: { usd?: number };
  volume?: { h24?: number };
  baseToken?: { address?: string; name?: string; symbol?: string };
};

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { accept: "application/json", "user-agent": "smart-money-radar/0.1" },
    next: { revalidate: 30 }
  });
  if (!response.ok) throw new Error(`Provider returned HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

export async function GET() {
  const [profilesResult, boostsResult] = await Promise.allSettled([
    getJson<TokenProfile[]>("https://api.dexscreener.com/token-profiles/latest/v1"),
    getJson<Boost[]>("https://api.dexscreener.com/token-boosts/latest/v1")
  ]);

  const profiles = profilesResult.status === "fulfilled" ? profilesResult.value : [];
  const boosts = boostsResult.status === "fulfilled" ? boostsResult.value : [];
  const boostMap = new Map<string, Boost>();

  for (const boost of boosts) {
    if (boost.chainId && boost.tokenAddress) {
      boostMap.set(`${boost.chainId}:${boost.tokenAddress.toLowerCase()}`, boost);
    }
  }

  const candidates = profiles
    .filter((item) => item.chainId && allowedChains.has(item.chainId.toLowerCase()) && item.tokenAddress)
    .slice(0, 32);

  // Process lookups in small batches to respect the public provider.
  const enriched: Array<Record<string, unknown>> = [];
  for (let offset = 0; offset < candidates.length; offset += 6) {
    const batch = await Promise.all(candidates.slice(offset, offset + 6).map(async (item) => {
    const key = `${item.chainId}:${item.tokenAddress!.toLowerCase()}`;
    const boost = boostMap.get(key);
    try {
      const pairs = await getJson<Pair[]>(
        `https://api.dexscreener.com/token-pairs/v1/${encodeURIComponent(item.chainId!)}/${encodeURIComponent(item.tokenAddress!)}`
      );
      const bestPair = [...pairs].sort(
        (a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0)
      )[0];

      return {
        chain: item.chainId,
        address: item.tokenAddress,
        description: item.description ?? bestPair?.baseToken?.name ?? bestPair?.baseToken?.symbol ?? null,
        symbol: bestPair?.baseToken?.symbol ?? null,
        url: bestPair?.url ?? item.url ?? null,
        icon: item.icon ?? null,
        boostAmount: boost?.totalAmount ?? boost?.amount ?? null,
        priceUsd: bestPair?.priceUsd ?? null,
        liquidityUsd: bestPair?.liquidity?.usd ?? null,
        volume24hUsd: bestPair?.volume?.h24 ?? null,
        fdvUsd: bestPair?.fdv ?? null,
        dex: bestPair?.dexId ?? null,
        pairAddress: bestPair?.pairAddress ?? null,
        pairDataAvailable: Boolean(bestPair),
        source: "DexScreener"
      };
    } catch {
      return {
        chain: item.chainId,
        address: item.tokenAddress,
        description: item.description ?? null,
        symbol: null,
        url: item.url ?? null,
        icon: item.icon ?? null,
        boostAmount: boost?.totalAmount ?? boost?.amount ?? null,
        priceUsd: null,
        liquidityUsd: null,
        volume24hUsd: null,
        fdvUsd: null,
        dex: null,
        pairAddress: null,
        pairDataAvailable: false,
        source: "DexScreener"
      };
    }
    }));
    enriched.push(...batch);
  }

  return NextResponse.json({
    tokens: enriched,
    sources: {
      dexScreenerProfiles: profilesResult.status === "fulfilled",
      dexScreenerBoosts: boostsResult.status === "fulfilled",
      dexScreenerPairLookups: enriched.some((item) => item.pairDataAvailable)
    },
    fetchedAt: new Date().toISOString(),
    note: "Market discovery only. Boosts are promotional activity, not proof of smart money, token safety, or profitability."
  }, {
    headers: { "Cache-Control": "s-maxage=30, stale-while-revalidate=30" }
  });
}
