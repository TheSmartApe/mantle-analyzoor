"use client";
import { useEffect, useState } from "react";
import { Card, StatBox } from "./Card";
import { TvlChart } from "./TvlChart";
import { OracleSection } from "./OracleSection";
import { ConnectButton } from "@rainbow-me/rainbowkit";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DashboardData = any;

function formatUsd(n: number): string {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

function formatNumber(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function apyColor(apy: number): string {
  if (apy >= 10) return "text-green-yield";
  if (apy >= 3) return "text-yellow-yield";
  return "text-mantle-text";
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/data")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">🔮</div>
          <div className="text-mantle-cyan text-lg font-semibold">
            Loading Mantle Oracle...
          </div>
          <div className="text-mantle-muted text-sm mt-2">
            Fetching live ecosystem data
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center text-mantle-muted">
        Failed to load data. Please refresh.
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-mantle-border bg-mantle-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🔮</span>
            <div>
              <h1 className="text-xl font-bold text-white">
                Mantle Oracle
              </h1>
              <p className="text-xs text-mantle-muted">
                AI-Powered Ecosystem Intelligence
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-mantle-muted">
            <span className="hidden md:inline">Block: {data.chainInfo?.blockNumber || "N/A"}</span>
            <span className="hidden md:inline">Gas: {data.chainInfo?.gasPrice || "N/A"}</span>
            <span className="text-mantle-cyan">● Live</span>
            <ConnectButton />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Section 1: Ask Mantle Oracle */}
        <OracleSection dashboardData={data} />

        {/* Row 2: CeDeFi Flywheel + mETH Intelligence */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* CeDeFi Flywheel Tracker */}
          <Card title="CeDeFi Flywheel Tracker" icon="🏦">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <StatBox
                label="Mantle Vault AUM"
                value={data.cedefiStats?.mantleVaultAUM || "N/A"}
                small
              />
              <StatBox
                label="Aave Market Size"
                value={data.cedefiStats?.aaveMarketSize || "N/A"}
                small
              />
              <StatBox
                label="Bybit Users"
                value={data.cedefiStats?.bybitUsers || "N/A"}
                small
              />
              <StatBox
                label="Native Assets on Bybit Alpha"
                value={String(data.cedefiStats?.nativeAssetsOnBybitAlpha || 0)}
                small
              />
            </div>
            <div className="bg-mantle-dark/50 rounded-lg p-3 text-xs text-mantle-muted">
              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                  Bybit CeFi
                </span>
                <span className="text-mantle-cyan">→</span>
                <span className="bg-mantle-cyan/20 text-mantle-cyan px-2 py-1 rounded">
                  Mantle Chain
                </span>
                <span className="text-mantle-cyan">→</span>
                <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded">
                  DeFi Yield
                </span>
                <span className="text-mantle-cyan">→</span>
                <span className="text-yellow-400">📈</span>
              </div>
              <p className="text-center mt-2">
                Capital flows from CeFi → on-chain yield → ecosystem growth
              </p>
            </div>
          </Card>

          {/* mETH / cmETH Intelligence */}
          <Card title="mETH / cmETH Intelligence" icon="🥩">
            <div className="grid grid-cols-2 gap-3">
              <StatBox
                label="Total ETH Staked"
                value={data.methStats?.totalStaked || "N/A"}
              />
              <StatBox
                label="cmETH Bridged"
                value={data.methStats?.cmethBridged || "N/A"}
              />
              <StatBox
                label="Bybit mETH Holdings"
                value={data.methStats?.bybitHoldings || "N/A"}
                change={data.methStats?.bybitMoMGrowth}
              />
              <StatBox
                label="Buffer Pool Inflows"
                value={data.methStats?.bufferPoolInflows || "N/A"}
              />
              <StatBox
                label="Validators in Queue"
                value={String(data.methStats?.validatorsInQueue || "N/A")}
                small
              />
              <StatBox
                label="mETH Protocol TVL"
                value="$685M"
                change="on Ethereum L1"
                small
              />
            </div>
          </Card>
        </div>

        {/* Row 2: Yield Finder */}
        <Card title="Yield Finder" icon="💰" className="col-span-full">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-mantle-muted text-xs border-b border-mantle-border">
                  <th className="text-left py-2 px-2">Protocol</th>
                  <th className="text-left py-2 px-2">Asset</th>
                  <th className="text-right py-2 px-2">APY</th>
                  <th className="text-right py-2 px-2">TVL</th>
                </tr>
              </thead>
              <tbody>
                {(data.yields || []).slice(0, 15).map(
                  (
                    y: { pool: string; project: string; symbol: string; apy: number; tvlUsd: number },
                    i: number
                  ) => (
                    <tr
                      key={y.pool || i}
                      className="border-b border-mantle-border/50 hover:bg-mantle-dark/30"
                    >
                      <td className="py-2 px-2 capitalize">
                        {y.project.replace(/-/g, " ")}
                      </td>
                      <td className="py-2 px-2 font-mono text-xs">
                        {y.symbol}
                      </td>
                      <td
                        className={`py-2 px-2 text-right font-bold ${apyColor(y.apy || 0)}`}
                      >
                        {(y.apy || 0).toFixed(2)}%
                      </td>
                      <td className="py-2 px-2 text-right text-mantle-muted">
                        {formatUsd(y.tvlUsd || 0)}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
          {(data.yields || []).length === 0 && (
            <div className="text-center text-mantle-muted py-4">
              No yield data available
            </div>
          )}
        </Card>

        {/* Row 3: Ecosystem Pulse + Aave Markets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ecosystem Pulse */}
          <Card title="Ecosystem Pulse" icon="📊">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <StatBox
                label="Total TVL"
                value={formatUsd(data.currentTvl || 0)}
                change={`${(data.tvlChange7d || 0).toFixed(1)}% (7d)`}
              />
              <StatBox
                label="Stablecoin Market Cap"
                value="~$980M"
                change="ATH"
                small
              />
            </div>
            <TvlChart data={data.tvlHistory || []} />
            <div className="mt-4 space-y-1">
              <div className="text-xs text-mantle-muted mb-2">
                Top Protocols by TVL
              </div>
              {(data.protocols || [])
                .slice(0, 6)
                .map(
                  (p: { name: string; tvl: number; category: string }, i: number) => (
                    <div
                      key={i}
                      className="flex justify-between text-xs py-1 border-b border-mantle-border/30"
                    >
                      <span className="text-white">{p.name}</span>
                      <span className="text-mantle-muted">
                        {formatUsd(p.tvl || 0)} · {p.category}
                      </span>
                    </div>
                  )
                )}
            </div>
          </Card>

          {/* Aave V3 Markets (on-chain) */}
          <Card title="Aave V3 Markets (Live On-Chain)" icon="⛓️">
            <div className="space-y-2">
              {(data.aaveMarkets || []).map(
                (
                  r: {
                    symbol: string;
                    totalSupply: string;
                    totalBorrow: string;
                    supplyAPY: string;
                    borrowAPY: string;
                  },
                  i: number
                ) => (
                  <div
                    key={i}
                    className="bg-mantle-dark/50 rounded-lg p-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-white text-sm">
                        {r.symbol}
                      </div>
                      <div className="text-xs text-mantle-muted">
                        Supply: {formatNumber(parseFloat(r.totalSupply))} ·
                        Borrow: {formatNumber(parseFloat(r.totalBorrow))}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-yield text-sm font-bold">
                        {r.supplyAPY}% <span className="text-xs font-normal text-mantle-muted">supply</span>
                      </div>
                      <div className="text-mantle-red text-xs">
                        {r.borrowAPY}% borrow
                      </div>
                    </div>
                  </div>
                )
              )}
              {(data.aaveMarkets || []).length === 0 && (
                <div className="text-center text-mantle-muted py-4 text-sm">
                  Loading Aave markets...
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Row 4: Core Assets */}
        <Card title="Core Assets Monitor" icon="🪙">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {data.prices?.mantle && (
              <StatBox
                label="MNT"
                value={`$${data.prices.mantle.usd?.toFixed(4) || "N/A"}`}
                change={
                  data.prices.mantle.usd_24h_change
                    ? `${data.prices.mantle.usd_24h_change.toFixed(2)}% (24h)`
                    : undefined
                }
                small
              />
            )}
            {data.prices?.ethereum && (
              <StatBox
                label="ETH"
                value={`$${data.prices.ethereum.usd?.toFixed(2) || "N/A"}`}
                change={
                  data.prices.ethereum.usd_24h_change
                    ? `${data.prices.ethereum.usd_24h_change.toFixed(2)}% (24h)`
                    : undefined
                }
                small
              />
            )}
            {data.prices?.["mantle-staked-ether"] && (
              <StatBox
                label="mETH"
                value={`$${data.prices["mantle-staked-ether"].usd?.toFixed(2) || "N/A"}`}
                change={
                  data.prices["mantle-staked-ether"].usd_24h_change
                    ? `${data.prices["mantle-staked-ether"].usd_24h_change.toFixed(2)}% (24h)`
                    : undefined
                }
                small
              />
            )}
            <StatBox label="cmETH" value="—" small />
            <StatBox label="COOK" value="—" small />
          </div>
        </Card>

        {/* Footer */}
        <footer className="text-center text-xs text-mantle-muted py-8 border-t border-mantle-border">
          <p>
            🔮 Mantle Oracle — Built by{" "}
            <a
              href="https://x.com/Pudgy3588"
              target="_blank"
              className="text-mantle-cyan hover:underline"
            >
              @Pudgy3588
            </a>{" "}
            for the Mantle Squad Bounty
          </p>
          <p className="mt-1">
            Powered by{" "}
            <a
              href="https://github.com/mantle-xyz/mantle-agent-scaffold"
              target="_blank"
              className="text-mantle-cyan hover:underline"
            >
              mantle-mcp
            </a>{" "}
            ·{" "}
            <a
              href="https://github.com/mantle-xyz/mantle-skills"
              target="_blank"
              className="text-mantle-cyan hover:underline"
            >
              mantle-skills
            </a>{" "}
            · ERC-8004
          </p>
          <p className="mt-1">
            Last updated: {new Date(data.updatedAt).toLocaleString()}
          </p>
        </footer>
      </main>


    </div>
  );
}
