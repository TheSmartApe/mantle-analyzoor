# 🔮 Mantle Oracle

**AI-Powered Ecosystem Intelligence for Mantle Network**

Live dashboard with an integrated AI agent that provides actionable intelligence about the Mantle ecosystem — CeDeFi flows, mETH staking, yields, protocol data, and more.

Built by [@Pudgy3588](https://x.com/Pudgy3588) for the **Mantle Squad Bounty: When AI Meets Mantle**.

## Features

- **🏦 CeDeFi Flywheel Tracker** — Track the Bybit ↔ Mantle capital flow
- **🥩 mETH / cmETH Intelligence** — Staking stats, buffer pool, Bybit holdings
- **💰 Yield Finder** — Best yields across Mantle protocols, sorted by APY
- **📊 Ecosystem Pulse** — TVL trends, top protocols, stablecoin metrics
- **🪙 Core Assets Monitor** — MNT, mETH, cmETH, COOK prices
- **🤖 Ask Mantle Oracle** — AI chat grounded in live dashboard data

## Stack

- **Next.js 15** (App Router)
- **viem** — Direct on-chain calls to Mantle (Aave V3, DEXs)
- **Vercel AI SDK** + Anthropic Claude — AI chat
- **Tailwind CSS v4** — Styling
- **Recharts** — Charts
- **DefiLlama API** — TVL, yields, protocol data
- **CoinGecko API** — Token prices

## Mantle Integration

Built on top of [mantle-mcp](https://github.com/mantle-xyz/mantle-agent-scaffold) architecture and [mantle-skills](https://github.com/mantle-xyz/mantle-skills) patterns:

- Direct on-chain reads via Aave V3 contracts on Mantle mainnet
- Same data sources as mantle-mcp (19 tools)
- AI agent behavior guided by mantle-skills patterns (defi-operator, portfolio-analyst, data-indexer)
- ERC-8004 compatible agent identity concept

## Getting Started

```bash
npm install
cp .env.local.example .env.local
# Add your ANTHROPIC_API_KEY
npm run dev
```

## Deploy

```bash
vercel
```

## License

MIT
