<div align="center">
<img src="public/img/logo.png" alt="SafeTrust logo" width="80" />

# frontend-SafeTrust

**Decentralized P2P escrow for rentals · Stellar · Trustless Work**

[![CI](https://github.com/safetrustcr/frontend-SafeTrust/actions/workflows/ci.yml/badge.svg)](https://github.com/safetrustcr/frontend-SafeTrust/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](https://opensource.org/licenses/MIT)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![Stellar](https://img.shields.io/badge/Stellar-Blockchain-7B2BF9?logo=stellar)](https://stellar.org)
[![Trustless Work](https://img.shields.io/badge/Trustless_Work-Escrow-00C2A8)](https://docs.trustlesswork.com)

</div>

SafeTrust holds rental payments in escrow smart contracts on the **Stellar network**, created through the **[Trustless Work API](https://docs.trustlesswork.com)**. The host is paid when the stay completes, with no intermediary holding the money.

This repository is the web app. It **runs on its own**: with demo mode on, you don't need `backend-SafeTrust`, Hasura or Docker.

## Quick start

**Requirements:** Node.js 20.18–22.x (`.nvmrc` selects 22), npm 10.9.2, and a Stellar wallet such as [Freighter](https://freighter.app) for escrow flows.

```bash
git clone https://github.com/<your-user>/frontend-SafeTrust
cd frontend-SafeTrust
git remote add upstream https://github.com/safetrustcr/frontend-SafeTrust
npm install
nvm use && npm install --global npm@10.9.2   # only if your npm differs
npm ci
cp .env.example .env.local
```

In `.env.local`, set at least:

```dotenv
NEXT_PUBLIC_DEMO_MODE=true          # demo listings, messages and dashboards; no backend needed
NEXT_PUBLIC_FIREBASE_API_KEY=…      # plus the other five NEXT_PUBLIC_FIREBASE_* values
NEXT_PUBLIC_TRUSTLESS_NETWORK=testnet
```

```bash
npm run dev    # http://localhost:3000
```

Every other variable, and how to get the Firebase, Trustless Work and wallet-auth values, is in **[docs/ENVIRONMENT.md](docs/ENVIRONMENT.md)**.

> [!WARNING]
> Use `testnet` for development. A production build without `NEXT_PUBLIC_TRUSTLESS_NETWORK` defaults to **mainnet** (real funds).

## Commands

| Command                           | What it does                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server on port 3000 (`dev:turbo` for Turbopack)                                             |
| `npm run build` / `npm start`     | Production build / serve it                                                                     |
| `npm run check`                   | **Run before every PR:** lint, typecheck, unit tests with coverage, Knip, build, bundle budgets |
| `npm test`                        | Jest unit and integration tests                                                                 |
| `npm run test:e2e`                | Playwright on mobile and desktop (`test:e2e:ui` for the UI)                                     |
| `npm run lint` · `lint:fix`       | ESLint, zero warnings (also checks thin pages)                                                  |
| `npm run typecheck`               | TypeScript, no output                                                                           |
| `npm run format` · `format:check` | Prettier                                                                                        |
| `npm run knip`                    | Unused files, exports and dependencies                                                          |

How the test suites work, and how to debug a CI failure: **[docs/TESTING.md](docs/TESTING.md)**.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Firebase Authentication · Stellar Wallets Kit (Freighter, Albedo, LOBSTR, xBull) · Trustless Work · Hasura GraphQL (optional backend) · Sentry (optional) · Jest · Playwright

## Documentation

| Topic                                                  | Document                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------- |
| Environment variables and service setup                | [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md)                 |
| Testing and CI                                         | [docs/TESTING.md](docs/TESTING.md)                         |
| Contributing: rules, PR checklist, branch names        | [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)               |
| Layers, module boundaries, import rules                | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)               |
| How escrow works (UI, wallet, Trustless Work, Stellar) | [docs/ESCROW_ARCHITECTURE.md](docs/ESCROW_ARCHITECTURE.md) |
| Mock → backend integration plan                        | [docs/INTEGRATION_ROADMAP.md](docs/INTEGRATION_ROADMAP.md) |
| Theme tokens                                           | [docs/design/theme-tokens.md](docs/design/theme-tokens.md) |
| User-facing Help articles (`/help`)                    | [docs/help/](docs/help/README.md)                          |

**Related repositories:** [`backend-SafeTrust`](https://github.com/safetrustcr/backend-SafeTrust) (Hasura, Postgres, webhooks) · `dApp-SafeTrust` (frontend and backend together, for full-stack work).

## Contributing

1. Pick an issue and branch from `main`, as described in [CONTRIBUTING](docs/CONTRIBUTING.md#branch-naming).
2. Use [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `docs:`…). Husky runs lint-staged and commitlint for you.
3. Run `npm run check`, then open a PR against `main` that links the issue it closes.

## License

[MIT](https://opensource.org/license/MIT) © 2026 SafeTrust
