"use client";
import { useEffect, useState } from "react";
import { Card, StatBox } from "./Card";
import { TvlChart } from "./TvlChart";
import { OracleSection } from "./OracleSection";
import { AgentPortfolio } from "./AgentPortfolio";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  IconVault,
  IconStake,
  IconYield,
  IconPulse,
  IconChain,
  IconToken,
  IconArrowRight,
  LogoMantle,
} from "./icons";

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
  if (apy >= 10) return "text-green-up";
  if (apy >= 3) return "text-mantle-primary-light";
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
          <div className="mb-4">
            <LogoMantle className="w-12 h-12 mx-auto animate-pulse" />
          </div>
          <div className="text-mantle-primary text-lg font-semibold">
            Loading ANALYZOOOR...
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
      <header className="border-b border-mantle-border bg-mantle-card/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoMantle className="w-8 h-8" />
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">
                Mantle <span className="text-mantle-primary">ANALYZOOOR</span>
              </h1>
              <p className="text-[11px] text-mantle-muted tracking-wide">
                AI-Powered Ecosystem Intelligence
              </p>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <div className="hidden md:flex items-center gap-4 text-[11px] text-mantle-dim font-mono">
              <span>Block {data.chainInfo?.blockNumber || "—"}</span>
              <span className="text-mantle-border">|</span>
              <span>{data.chainInfo?.gasPrice || "—"}</span>
              <span className="text-mantle-border">|</span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-up animate-pulse" />
                Live
              </span>
            </div>
            <ConnectButton />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Section 1: Agent Portfolio */}
        <AgentPortfolio />

        {/* Section 2: Ask ANALYZOOOR */}
        <OracleSection dashboardData={data} />

        {/* Row 2: CeDeFi Flywheel + mETH Intelligence */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="CeDeFi Flywheel Tracker" icon={<IconVault />}>
            <div className="grid grid-cols-2 gap-3 mb-5">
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
                label="Bybit Alpha Assets"
                value={String(data.cedefiStats?.nativeAssetsOnBybitAlpha || 0)}
                small
              />
            </div>
            <div className="bg-mantle-bg/60 rounded-xl p-4 border border-mantle-border/50">
              <div className="flex items-center justify-center gap-3 text-sm">
                <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-lg text-xs font-medium">
                  Bybit CeFi
                </span>
                <IconArrowRight className="w-4 h-4 text-mantle-primary" />
                <span className="bg-mantle-primary/10 text-mantle-primary border border-mantle-primary/20 px-3 py-1.5 rounded-lg text-xs font-medium">
                  Mantle Chain
                </span>
                <IconArrowRight className="w-4 h-4 text-mantle-primary" />
                <span className="bg-green-up/10 text-green-up border border-green-up/20 px-3 py-1.5 rounded-lg text-xs font-medium">
                  DeFi Yield
                </span>
              </div>
              <p className="text-center mt-3 text-[11px] text-mantle-dim">
                Capital flows: CeFi → on-chain yield → ecosystem growth
              </p>
            </div>
          </Card>

          <Card title="mETH / cmETH Intelligence" icon={<IconStake />}>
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

        {/* Row 3: Yield Finder */}
        <Card title="Yield Finder" icon={<IconYield />} className="col-span-full">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-mantle-dim text-[11px] uppercase tracking-wider border-b border-mantle-border">
                  <th className="text-left py-2.5 px-3">Protocol</th>
                  <th className="text-left py-2.5 px-3">Asset</th>
                  <th className="text-right py-2.5 px-3">APY</th>
                  <th className="text-right py-2.5 px-3">TVL</th>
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
                      className="border-b border-mantle-border/30 hover:bg-mantle-surface/50 transition-colors"
                    >
                      <td className="py-2.5 px-3 capitalize text-mantle-text">
                        {y.project.replace(/-/g, " ")}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-mantle-muted">
                        {y.symbol}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-bold tabular-nums ${apyColor(y.apy || 0)}`}
                      >
                        {(y.apy || 0).toFixed(2)}%
                      </td>
                      <td className="py-2.5 px-3 text-right text-mantle-dim tabular-nums">
                        {formatUsd(y.tvlUsd || 0)}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
          {(data.yields || []).length === 0 && (
            <div className="text-center text-mantle-muted py-8">
              No yield data available
            </div>
          )}
        </Card>

        {/* Row 4: Ecosystem Pulse + Aave Markets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Ecosystem Pulse" icon={<IconPulse />}>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <StatBox
                label="Total TVL"
                value={formatUsd(data.currentTvl || 0)}
                change={`${(data.tvlChange7d || 0).toFixed(1)}% (7d)`}
              />
              <StatBox
                label="Stablecoin Mkt Cap"
                value="~$980M"
                change="ATH"
                small
              />
            </div>
            <TvlChart data={data.tvlHistory || []} />
            <div className="mt-5 space-y-0">
              <div className="text-[11px] text-mantle-dim uppercase tracking-wider mb-2.5">
                Top Protocols by TVL
              </div>
              {(data.protocols || [])
                .slice(0, 6)
                .map(
                  (p: { name: string; tvl: number; category: string }, i: number) => (
                    <div
                      key={i}
                      className="flex justify-between text-xs py-2 border-b border-mantle-border/20"
                    >
                      <span className="text-mantle-text">{p.name}</span>
                      <span className="text-mantle-dim tabular-nums">
                        {formatUsd(p.tvl || 0)} · <span className="text-mantle-muted">{p.category}</span>
                      </span>
                    </div>
                  )
                )}
            </div>
          </Card>

          <Card title="Aave V3 Markets (Live On-Chain)" icon={<IconChain />}>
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
                    className="bg-mantle-bg/60 rounded-xl p-3.5 flex items-center justify-between border border-mantle-border/30 hover:border-mantle-border/60 transition-colors"
                  >
                    <div>
                      <div className="font-semibold text-white text-sm">
                        {r.symbol}
                      </div>
                      <div className="text-[11px] text-mantle-dim mt-0.5 tabular-nums">
                        Supply: {formatNumber(parseFloat(r.totalSupply))} · Borrow: {formatNumber(parseFloat(r.totalBorrow))}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-up text-sm font-bold tabular-nums">
                        {r.supplyAPY}%{" "}
                        <span className="text-[10px] font-normal text-mantle-dim">supply</span>
                      </div>
                      <div className="text-red-down text-[11px] tabular-nums">
                        {r.borrowAPY}% borrow
                      </div>
                    </div>
                  </div>
                )
              )}
              {(data.aaveMarkets || []).length === 0 && (
                <div className="text-center text-mantle-muted py-8 text-sm">
                  Loading Aave markets...
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Row 5: Core Assets */}
        <Card title="Core Assets Monitor" icon={<IconToken />}>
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
        <footer className="text-center text-[11px] text-mantle-dim py-10 border-t border-mantle-border/50 space-y-2">
          <p>
            Mantle ANALYZOOOR — Built by{" "}
            <a
              href="https://x.com/Pudgy3588"
              target="_blank"
              className="text-mantle-primary hover:text-mantle-primary-light transition-colors"
            >
              @Pudgy3588
            </a>{" "}
            for the Mantle Squad Bounty
          </p>
          <p>
            Powered by{" "}
            <a
              href="https://github.com/mantle-xyz/mantle-agent-scaffold"
              target="_blank"
              className="text-mantle-primary hover:text-mantle-primary-light transition-colors"
            >
              mantle-mcp
            </a>{" "}
            ·{" "}
            <a
              href="https://github.com/mantle-xyz/mantle-skills"
              target="_blank"
              className="text-mantle-primary hover:text-mantle-primary-light transition-colors"
            >
              mantle-skills
            </a>{" "}
            · ERC-8004
          </p>
          <p className="text-mantle-dim/60">
            Last updated: {new Date(data.updatedAt).toLocaleString()}
          </p>
        </footer>
      </main>
    </div>
  );
}
