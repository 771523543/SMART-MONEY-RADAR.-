# Data sources and verification boundaries

## Connected in the first milestone
- DexScreener latest token profiles: discovery feed.
- DexScreener latest token boosts: promotional activity metadata only.
- DexScreener token-pairs lookup: best available pair selected by reported USD liquidity; displays price, liquidity, 24h volume, FDV and DEX when returned.
- Uniswap pools are included when DexScreener's pair lookup returns a Uniswap v2/v3/v4 pair. The pair's DEX identifier is displayed; this is not represented as a direct Uniswap API connection.

Official references:
- DexScreener API: https://docs.dexscreener.com/api/reference
- Uniswap subgraphs overview: https://developers.uniswap.org/docs/ecosystem/subgraphs/overview

## Uniswap direct indexing — planned, not connected
- Add direct Uniswap subgraph queries for pool creation, swaps, pool liquidity and token/pool activity.
- The official Uniswap subgraph documentation describes v2, v3 and v4 subgraphs queried through The Graph decentralized network.
- A The Graph API key is required for the documented gateway endpoint. Do not mark this source connected until a key is configured and live queries are tested.
- Initial direct-indexer targets should cover Uniswap deployments on Ethereum, Base and BNB Chain where matching subgraphs are available and actively indexed.
- Solana remains a supported radar chain, but it must not be labelled as a native Uniswap AMM pool source. Uniswap's trading products may support a chain without the Uniswap AMM contracts being deployed there.

## Not yet connected
These checks must remain visibly unavailable until a real provider is configured and tested:
- Historical wallet transaction indexing and realized P&L.
- Solana wallet history and token transfer decoding.
- EVM wallet history across Ethereum, BNB Chain and Base.
- Contract owner privileges, mint/freeze authority and honeypot simulation.
- Holder concentration and liquidity lock/burn verification.
- Durable alert delivery and historical signal tracking.

## Candidate provider integrations
- Uniswap direct pool and swap indexing: The Graph decentralized network using the official Uniswap v2/v3/v4 subgraphs; requires an API key and chain-specific deployment IDs.
- Solana: Helius or another indexed Solana transaction provider.
- EVM wallet history: explorer/indexer APIs such as Etherscan-family APIs, Alchemy or Moralis.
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
