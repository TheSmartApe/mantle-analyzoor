export interface TvlDataPoint {
  date: number;
  tvl: number;
}

export interface Protocol {
  name: string;
  tvl: number;
  category: string;
  logo: string;
  chains: string[];
  change_1d?: number;
  change_7d?: number;
}

export interface YieldPool {
  pool: string;
  chain: string;
  project: string;
  symbol: string;
  tvlUsd: number;
  apy: number;
  apyBase?: number;
  apyReward?: number;
}

export async function getMantleTvlHistory(): Promise<TvlDataPoint[]> {
  try {
    const res = await fetch(
      "https://api.llama.fi/v2/historicalChainTvl/Mantle",
      { next: { revalidate: 300 } }
    );
    const data: TvlDataPoint[] = await res.json();
    return data.slice(-30); // last 30 days
  } catch {
    return [];
  }
}

export async function getMantleProtocols(): Promise<Protocol[]> {
  try {
    const res = await fetch("https://api.llama.fi/protocols", {
      next: { revalidate: 300 },
    });
    const data: Protocol[] = await res.json();
    return data
      .filter((p) => p.chains?.includes("Mantle") && (p.tvl || 0) > 0)
      .sort((a, b) => (b.tvl || 0) - (a.tvl || 0))
      .slice(0, 15);
  } catch {
    return [];
  }
}

export async function getMantleYields(): Promise<YieldPool[]> {
  try {
    const res = await fetch("https://yields.llama.fi/pools", {
      next: { revalidate: 300 },
    });
    const data = await res.json();
    const pools: YieldPool[] = data.data || [];
    return pools
      .filter((p) => p.chain === "Mantle" && (p.tvlUsd || 0) > 0)
      .sort((a, b) => (b.apy || 0) - (a.apy || 0));
  } catch {
    return [];
  }
}

export async function getTokenPrices(): Promise<
  Record<string, { usd: number; usd_24h_change?: number }>
> {
  try {
    const ids = "mantle,ethereum,mantle-staked-ether";
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
      { next: { revalidate: 120 } }
    );
    return await res.json();
  } catch {
    return {};
  }
}
