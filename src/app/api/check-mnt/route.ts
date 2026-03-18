import { NextResponse } from "next/server";
import { createPublicClient, http, formatUnits, type Address } from "viem";
import { mainnet } from "viem/chains";
import { mantle } from "@/lib/mantle";

const MNT_THRESHOLD = 10_000;

// MNT token address on Ethereum mainnet
const MNT_ETH_ADDRESS = "0x3c3a81e81dc49A522A592e7622A7E711c06bf354" as Address;

const erc20Abi = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

const mantleClient = createPublicClient({
  chain: mantle,
  transport: http("https://rpc.mantle.xyz"),
});

const ethClient = createPublicClient({
  chain: mainnet,
  transport: http("https://eth.llamarpc.com"),
});

export async function POST(req: Request) {
  try {
    const { address } = await req.json();

    if (!address) {
      return NextResponse.json({ eligible: false, balance: 0 });
    }

    const addr = address as Address;

    // Check MNT balance on multiple chains in parallel
    const [mantleNativeBalance, ethMntBalance] = await Promise.allSettled([
      // Mantle: MNT is the native token
      mantleClient.getBalance({ address: addr }),
      // Ethereum: MNT is an ERC-20
      ethClient.readContract({
        address: MNT_ETH_ADDRESS,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [addr],
      }),
    ]);

    let totalMnt = 0;

    if (mantleNativeBalance.status === "fulfilled") {
      totalMnt += parseFloat(formatUnits(mantleNativeBalance.value, 18));
    }
    if (ethMntBalance.status === "fulfilled") {
      totalMnt += parseFloat(formatUnits(ethMntBalance.value, 18));
    }

    return NextResponse.json({
      eligible: totalMnt >= MNT_THRESHOLD,
      balance: totalMnt,
      threshold: MNT_THRESHOLD,
    });
  } catch (error) {
    console.error("MNT check error:", error);
    return NextResponse.json({ eligible: false, balance: 0, error: "Failed to check balance" });
  }
}
