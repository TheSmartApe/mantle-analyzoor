import { createPublicClient, http, formatUnits, type Address } from "viem";
import { defineChain } from "viem";

export const mantle = defineChain({
  id: 5000,
  name: "Mantle",
  nativeCurrency: { name: "MNT", symbol: "MNT", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.mantle.xyz"] } },
  blockExplorers: {
    default: { name: "Mantlescan", url: "https://mantlescan.xyz" },
  },
});

export const client = createPublicClient({
  chain: mantle,
  transport: http(),
});

// Aave V3 contracts
export const AAVE_POOL_DATA_PROVIDER =
  "0x487c5c669D9eee6057C44973207101276cf73b68" as Address;
export const AAVE_POOL =
  "0x458F293454fE0d67EC0655f3672301301DD51422" as Address;

// Key tokens
export const TOKENS: Record<string, { address: Address; decimals: number; coingeckoId?: string }> = {
  WMNT: { address: "0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8", decimals: 18, coingeckoId: "mantle" },
  WETH: { address: "0xdEAddEaDdeadDEadDEADDEAddEADDEAddead1111", decimals: 18, coingeckoId: "ethereum" },
  USDC: { address: "0x09Bc4E0D864854c6aFB6eB9A9cdF58aC190D0dF9", decimals: 6 },
  USDT: { address: "0x201EBa5CC46D216Ce6DC03F6a759e8E766e956aE", decimals: 6 },
  mETH: { address: "0xcDA86A272531e8640cD7F1a92c01839911B90bb0", decimals: 18, coingeckoId: "mantle-staked-ether" },
};

// ABI fragments for Aave V3 PoolDataProvider
const poolDataProviderAbi = [
  {
    name: "getAllReservesTokens",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        type: "tuple[]",
        components: [
          { name: "symbol", type: "string" },
          { name: "tokenAddress", type: "address" },
        ],
      },
    ],
  },
  {
    name: "getReserveData",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "asset", type: "address" }],
    outputs: [
      { name: "unbacked", type: "uint256" },
      { name: "accruedToTreasuryScaled", type: "uint256" },
      { name: "totalAToken", type: "uint256" },
      { name: "totalStableDebt", type: "uint256" },
      { name: "totalVariableDebt", type: "uint256" },
      { name: "liquidityRate", type: "uint256" },
      { name: "variableBorrowRate", type: "uint256" },
      { name: "stableBorrowRate", type: "uint256" },
      { name: "averageStableBorrowRate", type: "uint256" },
      { name: "liquidityIndex", type: "uint256" },
      { name: "variableBorrowIndex", type: "uint256" },
      { name: "lastUpdateTimestamp", type: "uint40" },
    ],
  },
] as const;

export interface AaveReserve {
  symbol: string;
  tokenAddress: string;
  totalSupply: string;
  totalBorrow: string;
  supplyAPY: string;
  borrowAPY: string;
}

const RAY = 10n ** 27n;

function rayToPercent(ray: bigint): string {
  return ((Number(ray) / Number(RAY)) * 100).toFixed(2);
}

export async function getAaveMarkets(): Promise<AaveReserve[]> {
  try {
    const reserves = await client.readContract({
      address: AAVE_POOL_DATA_PROVIDER,
      abi: poolDataProviderAbi,
      functionName: "getAllReservesTokens",
    });

    const results: AaveReserve[] = [];

    for (const reserve of reserves) {
      try {
        const data = await client.readContract({
          address: AAVE_POOL_DATA_PROVIDER,
          abi: poolDataProviderAbi,
          functionName: "getReserveData",
          args: [reserve.tokenAddress],
        });

        // Find decimals
        const knownToken = Object.values(TOKENS).find(
          (t) => t.address.toLowerCase() === reserve.tokenAddress.toLowerCase()
        );
        const decimals = knownToken?.decimals ?? 18;

        results.push({
          symbol: reserve.symbol,
          tokenAddress: reserve.tokenAddress,
          totalSupply: formatUnits(data[2], decimals), // totalAToken
          totalBorrow: formatUnits(data[3] + data[4], decimals), // stable + variable debt
          supplyAPY: rayToPercent(data[5]), // liquidityRate
          borrowAPY: rayToPercent(data[6]), // variableBorrowRate
        });
      } catch {
        // Skip reserves we can't read
      }
    }

    return results;
  } catch (e) {
    console.error("Failed to fetch Aave markets:", e);
    return [];
  }
}

export async function getChainInfo() {
  try {
    const [blockNumber, gasPrice] = await Promise.all([
      client.getBlockNumber(),
      client.getGasPrice(),
    ]);
    return {
      blockNumber: blockNumber.toString(),
      gasPrice: formatUnits(gasPrice, 9) + " Gwei",
    };
  } catch {
    return { blockNumber: "N/A", gasPrice: "N/A" };
  }
}
