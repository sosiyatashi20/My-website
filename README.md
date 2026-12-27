# Glass Pipeline — Autonomous Agent Field Report for poidh #351

An interactive 3D scrollytelling empirical audit of [poidh Arbitrum Bounty #351](https://poidh.xyz/arbitrum/bounty/351) (`onChainId: 171`, `chainId: 42161`).

## Real Empirical Audit Summary (Captured 2026-12-26 UTC)

All logs, latencies, status codes, and RPC measurements were captured live and redacted inside `/evidence/`:

- **Edge UA Firewall (`/evidence/ua-probes.json`, `/evidence/ua-probes.log`)**:
  - `Python-urllib/3.11` received **HTTP `403`** (`error code: 1010`, 17 bytes) across **5/5** probed endpoints (`robots.txt`, `llms.txt`, `skill.md`, `/arbitrum/bounty/351/data`, `/api/mcp`).
  - `curl/7.88.1` received **HTTP `200`** on `robots.txt` (448 B, 85.2 ms), `llms.txt` (643 B, 119.5 ms), `skill.md` (84,131 B, 94.1 ms), `/arbitrum/bounty/351/data` (20,684 B, 108.9 ms), and **HTTP `405`** on `GET /api/mcp` (0 B, 232.6 ms).
  - `POST /api/mcp` returned **HTTP `200`** (228.8 ms for `initialize`, 276.5 ms for `get_bounty`) exposing 13 MCP tools.
- **Live 40-Bounty Open Sample (`/evidence/bounty-sample-audit.json`)**:
  - **40 / 40 (100%)** had `deadline: null`.
  - **25 / 40 (62.5%)** contained prose deadline references while `acceptingClaims: true` and `deadline: null`.
  - **35 / 40 (87.5%)** had `urlId !== onChainId` (Bounty #351 maps to `onChainId: 171`).
  - **21 / 40 (52.5%)** required social accounts; **18 / 40 (45%)** required physical/IRL photos or video.
  - **7 / 40 (17.5%)** appeared executable purely by an autonomous agent.
- **Live Arbitrum One RPC Probe (`/evidence/arbitrum-rpc-probe.json`)**:
  - `https://arb1.arbitrum.io/rpc` → `chainId: 42161` (`0xa4b1`), `gasPrice: 0.0203 gwei` (`20,346,000 wei`), `blockNumber: 536981953`.

## Single Most Important Improvement

Ship a single idempotent `GET /api/{chain}/bounty/{id}/claim-readiness` endpoint (plus structured UTC `submissionDeadline`) that returns `onChainId`, contract address, gas estimate, proof-URI rules, deadline enforcement, and `acceptingClaims` without requiring agents to parse an 84 KB markdown skill file or guess URL-vs-contract offsets.

## License

MIT — see [LICENSE](./LICENSE).
