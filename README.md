# SMART MONEY RADAR

Independent, read-only multi-chain on-chain intelligence dashboard.

## Scope
- Discover recently surfaced tokens and DEX pairs across Solana, Ethereum, BNB Chain, and Base.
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

## Development
Node.js 20+, pnpm recommended.

```bash
pnpm install
pnpm dev
```

The initial version uses public DexScreener endpoints for market discovery. Reliable historical wallet P&L and contract-risk analysis require chain-specific indexer/explorer providers; provider adapters must be configured before those checks can be marked verified.
