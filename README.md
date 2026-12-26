# SMART MONEY RADAR

Independent, read-only multi-chain on-chain intelligence dashboard.

## Scope
- Discover recently surfaced tokens and DEX pairs across Solana, Ethereum, BNB Chain, and Base.
- Include Uniswap v2/v3/v4 pools as a first-class DEX source on chains with supported Uniswap deployments.
- Display verifiable market/liquidity data from public data providers.
- Build wallet-performance scoring only from traceable on-chain transaction history.
- Flag token risks and explain missing/unavailable checks.
- Alert on overlapping buys by independently vetted wallets.
- Never connect a user wallet, sign transactions, or execute trades.

## Data integrity rules
- No fabricated tokens, wallets, trades, prices, P&L, or safety results.
- Every metric must include its source and retrieval time.
- Unknown data is shown as unavailable, not zero or safe.
- A buy signal is a monitoring alert, not a recommendation.
- Distinguish DexScreener-reported Uniswap pairs from a direct Uniswap subgraph connection.

## Development
Node.js 20+, pnpm recommended.

```bash
pnpm install
pnpm dev
```

The initial version uses public DexScreener endpoints for market discovery, including Uniswap pools when the pair feed identifies them. Direct Uniswap subgraph indexing through The Graph is planned and requires a Graph API key. Reliable historical wallet P&L and contract-risk analysis require chain-specific indexer/explorer providers; provider adapters must be configured before those checks can be marked verified.
