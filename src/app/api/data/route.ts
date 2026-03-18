import { NextResponse } from "next/server";
import { getAaveMarkets, getChainInfo } from "@/lib/mantle";
import {
  getMantleTvlHistory,
  getMantleProtocols,
  getMantleYields,
  getTokenPrices,
} from "@/lib/defillama";

export const revalidate = 60;

export async function GET() {
  const [aaveMarkets, chainInfo, tvlHistory, protocols, yields, prices] =
    await Promise.all([
      getAaveMarkets(),
      getChainInfo(),
      getMantleTvlHistory(),
      getMantleProtocols(),
      getMantleYields(),
      getTokenPrices(),
    ]);

  // Compute total Aave market size
  const aaveTotalSupply = aaveMarkets.reduce(
    (sum, r) => sum + parseFloat(r.totalSupply || "0"),
    0
  );

  const currentTvl = tvlHistory.length > 0 ? tvlHistory[tvlHistory.length - 1].tvl : 0;
  const weekAgoTvl = tvlHistory.length > 7 ? tvlHistory[tvlHistory.length - 8].tvl : currentTvl;
  const tvlChange7d = weekAgoTvl > 0 ? ((currentTvl - weekAgoTvl) / weekAgoTvl) * 100 : 0;

  return NextResponse.json({
    chainInfo,
    aaveMarkets,
    aaveTotalSupply,
    tvlHistory,
    currentTvl,
    tvlChange7d,
    protocols,
    yields,
    prices,
    // mETH static data (from mETH Protocol reports)
    methStats: {
      totalStaked: "910,000 ETH",
      cmethBridged: "$320M+",
      bybitHoldings: "149,615 mETH",
      bybitMoMGrowth: "+2.01%",
      bufferPoolInflows: "77,500+ ETH cumulative",
      validatorsInQueue: 689,
    },
    // CeDeFi static data
    cedefiStats: {
      mantleVaultAUM: "$150M+",
      aaveMarketSize: "$1.25B+",
      bybitUsers: "80M+",
      nativeAssetsOnBybitAlpha: 4,
    },
    updatedAt: new Date().toISOString(),
  });
}
