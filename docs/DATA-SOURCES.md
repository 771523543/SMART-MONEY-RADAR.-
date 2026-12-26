# Data sources and verification boundaries

## Connected in the first milestone
- DexScreener latest token profiles: discovery feed.
- DexScreener latest token boosts: promotional activity metadata only.
- DexScreener token-pairs lookup: best available pair selected by reported USD liquidity; displays price, liquidity, 24h volume, FDV and DEX when returned.

Official API reference: https://docs.dexscreener.com/api/reference

## Not yet connected
These checks must remain visibly unavailable until a real provider is configured and tested:
- Historical wallet transaction indexing and realized P&L.
- Solana wallet history and token transfer decoding.
- EVM wallet history across Ethereum, BNB Chain and Base.
- Contract owner privileges, mint/freeze authority and honeypot simulation.
- Holder concentration and liquidity lock/burn verification.
- Durable alert delivery and historical signal tracking.

## Candidate provider integrations
- Solana: Helius or another indexed Solana transaction provider.
- EVM chains: explorer/indexer APIs such as Etherscan-family APIs, Alchemy or Moralis.
- Contract risk: chain-specific contract inspection plus independent honeypot/simulation sources.

Provider selection must consider chain coverage, API limits, historical depth, pricing and whether realized P&L can be reconstructed reliably.

## Alert policy
A token alert should only be promoted to "vetted-wallet overlap" after:
1. Wallet histories are available over a meaningful sample.
2. Realized P&L includes fees where possible and does not count unrealized mark-to-market gains as realized.
3. Wallets pass minimum activity, sample-size and risk filters.
4. At least three distinct vetted wallets buy the same token inside the configured time window.
5. The token's contract and liquidity checks are completed, with unknown fields clearly marked.

No wallet connection, transaction signing, automatic buying, or copy trading is part of this application.
