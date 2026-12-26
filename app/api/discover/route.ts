import { NextResponse } from "next/server";

export const revalidate = 30;

const allowedChains = new Set(["solana", "ethereum", "bsc", "base"]);

type TokenProfile = {
  chainId?: string;
  tokenAddress?: string;
  description?: string;
  url?: string;
  icon?: string;
  header?: string;
  links?: Array<{ type?: string; label?: string; url?: string }>;
};

type Boost = {
  chainId?: string;
  tokenAddress?: string;
  amount?: number;
  totalAmount?: number;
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

  const tokens = profiles
    .filter((item) => item.chainId && allowedChains.has(item.chainId.toLowerCase()) && item.tokenAddress)
    .map((item) => {
      const key = `${item.chainId}:${item.tokenAddress!.toLowerCase()}`;
      const boost = boostMap.get(key);
      return {
        chain: item.chainId,
        address: item.tokenAddress,
        description: item.description ?? null,
        url: item.url ?? null,
        icon: item.icon ?? null,
        boostAmount: boost?.totalAmount ?? boost?.amount ?? null,
        source: "DexScreener",
        fetchedAt: new Date().toISOString()
      };
    });

  return NextResponse.json({
    tokens,
    sources: {
      dexScreenerProfiles: profilesResult.status === "fulfilled",
      dexScreenerBoosts: boostsResult.status === "fulfilled"
    },
    fetchedAt: new Date().toISOString(),
    note: "Discovery feed only. A listed profile or boost is not proof of safety, wallet quality, or profitability."
  }, {
    headers: { "Cache-Control": "s-maxage=30, stale-while-revalidate=30" }
  });
}
