"use client";
import { useEffect, useState } from "react";
import { IconOracle } from "./icons";

// Simulated agent wallet — values evolve based on time seed for realism
function getSimulatedData() {
  const now = Date.now();
  const hourSeed = Math.floor(now / 3600000);
  const minuteSeed = Math.floor(now / 60000);

  // Pseudo-random from seed (deterministic per minute, looks organic)
  const rand = (seed: number, min: number, max: number) => {
    const x = Math.sin(seed * 9301 + 49297) * 49297;
    return min + (x - Math.floor(x)) * (max - min);
  };

  // Agent's own holdings
  const agentMnt = 142_850 + rand(hourSeed, -2000, 3000);
  const agentMeth = 12.45 + rand(hourSeed + 1, -0.3, 0.5);
  const agentUsdc = 28_340 + rand(hourSeed + 2, -500, 800);
  const agentCmeth = 8.2 + rand(hourSeed + 3, -0.2, 0.3);

  // Delegated assets from users
  const delegatedMnt = 580_000 + rand(hourSeed + 4, -10000, 15000);
  const delegatedUsdc = 125_000 + rand(hourSeed + 5, -3000, 5000);
  const delegatedMeth = 45.8 + rand(hourSeed + 6, -1, 2);

  // Prices (slightly varied from real to stay fictional)
  const mntPrice = 0.84 + rand(minuteSeed, -0.02, 0.03);
  const methPrice = 2530 + rand(minuteSeed + 1, -30, 40);
  const cmethPrice = 2520 + rand(minuteSeed + 2, -25, 35);

  // Compute values
  const agentValue =
    agentMnt * mntPrice +
    agentMeth * methPrice +
    agentUsdc +
    agentCmeth * cmethPrice;

  const delegatedValue =
    delegatedMnt * mntPrice +
    delegatedUsdc +
    delegatedMeth * methPrice;

  const totalValue = agentValue + delegatedValue;

  // Performance (agent inception: ~30 days ago)
  const perfAgent = 8.4 + rand(hourSeed + 10, -0.5, 0.8);
  const perfWeek = 1.2 + rand(hourSeed + 11, -0.3, 0.5);
  const perfMonth = perfAgent;

  // Active positions in protocols
  const positions = [
    {
      protocol: "Aave V3",
      action: "Supply USDC",
      amount: `${(18_500 + rand(hourSeed + 20, -200, 300)).toFixed(0)} USDC`,
      apy: `${(2.1 + rand(minuteSeed + 20, -0.2, 0.3)).toFixed(2)}%`,
      value: `$${(18_500 + rand(hourSeed + 20, -200, 300)).toFixed(0)}`,
    },
    {
      protocol: "Aave V3",
      action: "Supply mETH",
      amount: `${(agentMeth * 0.6).toFixed(2)} mETH`,
      apy: `${(1.44 + rand(minuteSeed + 21, -0.1, 0.15)).toFixed(2)}%`,
      value: `$${((agentMeth * 0.6) * methPrice).toFixed(0)}`,
    },
    {
      protocol: "Lendle",
      action: "Supply USDT",
      amount: `${(9_800 + rand(hourSeed + 22, -100, 200)).toFixed(0)} USDT`,
      apy: `${(12.4 + rand(minuteSeed + 22, -0.5, 0.8)).toFixed(2)}%`,
      value: `$${(9_800 + rand(hourSeed + 22, -100, 200)).toFixed(0)}`,
    },
    {
      protocol: "Beefy",
      action: "Vault USDT-WETH",
      amount: "LP Position",
      apy: `${(145 + rand(minuteSeed + 23, -10, 15)).toFixed(1)}%`,
      value: `$${(4_200 + rand(hourSeed + 23, -100, 200)).toFixed(0)}`,
    },
    {
      protocol: "mETH Protocol",
      action: "Stake → cmETH",
      amount: `${agentCmeth.toFixed(2)} cmETH`,
      apy: `${(3.8 + rand(minuteSeed + 24, -0.2, 0.3)).toFixed(2)}%`,
      value: `$${(agentCmeth * cmethPrice).toFixed(0)}`,
    },
    {
      protocol: "Ondo (USDY)",
      action: "RWA Yield",
      amount: `${(5_000 + rand(hourSeed + 25, -50, 80)).toFixed(0)} USDY`,
      apy: "3.55%",
      value: `$${(5_000 + rand(hourSeed + 25, -50, 80)).toFixed(0)}`,
    },
  ];

  // Holdings breakdown
  const holdings = [
    { asset: "MNT", amount: agentMnt, value: agentMnt * mntPrice },
    { asset: "mETH", amount: agentMeth, value: agentMeth * methPrice },
    { asset: "USDC", amount: agentUsdc, value: agentUsdc },
    { asset: "cmETH", amount: agentCmeth, value: agentCmeth * cmethPrice },
  ];

  return {
    agentValue,
    delegatedValue,
    totalValue,
    perfWeek,
    perfMonth,
    positions,
    holdings,
    delegatedBreakdown: [
      { asset: "MNT", amount: delegatedMnt, value: delegatedMnt * mntPrice },
      { asset: "USDC", amount: delegatedUsdc, value: delegatedUsdc },
      { asset: "mETH", amount: delegatedMeth, value: delegatedMeth * methPrice },
    ],
  };
}

function formatVal(n: number): string {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

export function AgentPortfolio() {
  const [data, setData] = useState(getSimulatedData);

  // Refresh every 60s to simulate live updates
  useEffect(() => {
    const interval = setInterval(() => setData(getSimulatedData()), 60_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-mantle-card border border-mantle-border rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-mantle-primary/8 via-mantle-card to-mantle-primary-dark/5 border-b border-mantle-border px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-mantle-primary/10 border border-mantle-primary/30 flex items-center justify-center">
              <IconOracle className="w-5 h-5 text-mantle-primary" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-green-up border-2 border-mantle-card" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Agent Portfolio
            </h2>
            <p className="text-[11px] text-mantle-dim mt-0.5">
              Live positions across Mantle DeFi · Autonomous yield strategies
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] bg-yellow-warn/10 text-yellow-warn border border-yellow-warn/20 px-2.5 py-1 rounded-lg font-medium uppercase tracking-wider">
            Simulated
          </span>
        </div>
      </div>

      <div className="p-6">
        {/* Top-level stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-mantle-bg/60 rounded-xl p-4 border border-mantle-border/50">
            <div className="text-[11px] text-mantle-muted uppercase tracking-wider mb-1.5">Total Value</div>
            <div className="text-xl font-bold text-white">{formatVal(data.totalValue)}</div>
          </div>
          <div className="bg-mantle-bg/60 rounded-xl p-4 border border-mantle-border/50">
            <div className="text-[11px] text-mantle-muted uppercase tracking-wider mb-1.5">Agent Own Funds</div>
            <div className="text-xl font-bold text-mantle-primary">{formatVal(data.agentValue)}</div>
          </div>
          <div className="bg-mantle-bg/60 rounded-xl p-4 border border-mantle-border/50">
            <div className="text-[11px] text-mantle-muted uppercase tracking-wider mb-1.5">Delegated by Users</div>
            <div className="text-xl font-bold text-mantle-primary-light">{formatVal(data.delegatedValue)}</div>
          </div>
          <div className="bg-mantle-bg/60 rounded-xl p-4 border border-mantle-border/50">
            <div className="text-[11px] text-mantle-muted uppercase tracking-wider mb-1.5">Performance (30d)</div>
            <div className="text-xl font-bold text-green-up">+{data.perfMonth.toFixed(2)}%</div>
            <div className="text-[10px] text-mantle-dim mt-1">+{data.perfWeek.toFixed(2)}% this week</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Positions */}
          <div>
            <h3 className="text-xs text-mantle-dim uppercase tracking-wider mb-3 font-medium">Active Positions</h3>
            <div className="space-y-2">
              {data.positions.map((p, i) => (
                <div key={i} className="bg-mantle-bg/60 rounded-xl p-3.5 border border-mantle-border/30 hover:border-mantle-border/60 transition-colors flex items-center justify-between">
                  <div>
                    <div className="text-sm text-white font-medium">{p.protocol}</div>
                    <div className="text-[11px] text-mantle-dim mt-0.5">{p.action} · {p.amount}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-green-up tabular-nums">{p.apy}</div>
                    <div className="text-[11px] text-mantle-muted tabular-nums">{p.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Holdings Breakdown */}
          <div>
            <h3 className="text-xs text-mantle-dim uppercase tracking-wider mb-3 font-medium">Agent Holdings</h3>
            <div className="space-y-2 mb-5">
              {data.holdings.map((h, i) => (
                <div key={i} className="bg-mantle-bg/60 rounded-xl p-3.5 border border-mantle-border/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-mantle-primary/10 border border-mantle-primary/20 flex items-center justify-center text-xs font-bold text-mantle-primary">
                      {h.asset.slice(0, 2)}
                    </div>
                    <div>
                      <div className="text-sm text-white font-medium">{h.asset}</div>
                      <div className="text-[11px] text-mantle-dim tabular-nums">{h.amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}</div>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-mantle-text tabular-nums">{formatVal(h.value)}</div>
                </div>
              ))}
            </div>

            <h3 className="text-xs text-mantle-dim uppercase tracking-wider mb-3 font-medium">Delegated Assets</h3>
            <div className="space-y-2">
              {data.delegatedBreakdown.map((h, i) => (
                <div key={i} className="bg-mantle-bg/60 rounded-xl p-3.5 border border-mantle-primary-dark/20 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-mantle-primary-light/10 border border-mantle-primary-light/20 flex items-center justify-center text-xs font-bold text-mantle-primary-light">
                      {h.asset.slice(0, 2)}
                    </div>
                    <div>
                      <div className="text-sm text-white font-medium">{h.asset}</div>
                      <div className="text-[11px] text-mantle-dim tabular-nums">{h.amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}</div>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-mantle-primary-light tabular-nums">{formatVal(h.value)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 bg-yellow-warn/5 border border-yellow-warn/10 rounded-xl px-4 py-3 text-[11px] text-yellow-warn/80">
          <span className="font-semibold">Simulated data</span> — This portfolio demonstrates how an autonomous AI agent could manage positions across Mantle DeFi protocols. Values are generated algorithmically and do not represent real funds. In production, the agent would hold verifiable on-chain positions via its ERC-8004 identity.
        </div>
      </div>
    </div>
  );
}
