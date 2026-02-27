# 🗳️ Solana Voting dApp

A decentralized voting application built on Solana using the [Anchor](https://www.anchor-lang.com/) framework and a [React](https://react.dev/) + [Vite](https://vite.dev/) frontend.

Users can buy voting tokens, register proposals, cast votes, and declare winners — all on-chain.

---

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Running Locally](#running-locally)
  - [1. Deploy the Smart Contract](#1-deploy-the-smart-contract)
  - [2. Configure and Run the Frontend](#2-configure-and-run-the-frontend)
- [Using the dApp](#using-the-dapp)
- [Deploying to Devnet](#deploying-to-devnet)
- [Tech Stack](#tech-stack)

---

## Features

- **Treasury Management** — Admin initializes a treasury with a SOL price and token supply.
- **Buy Tokens** — Users pay SOL to receive voting tokens (SPL tokens).
- **Voter Registration** — Wallets register to participate in governance.
- **Proposal Registration** — Users stake tokens to create proposals.
- **Voting** — Token holders cast votes by staking tokens on proposals.
- **Pick Winner** — After a proposal deadline, the winner can be declared on-chain.
- **SOL Withdrawal** — Admin can withdraw accumulated SOL from the vault.

---

## Prerequisites

Ensure you have the following installed before proceeding:

| Tool | Version | Install |
|------|---------|---------|
| [Rust](https://www.rust-lang.org/tools/install) | stable | `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \| sh` |
| [Solana CLI](https://docs.solana.com/cli/install-solana-cli-tools) | ≥ 1.18 | `sh -c "$(curl -sSfL https://release.solana.com/stable/install)"` |
| [Anchor CLI](https://www.anchor-lang.com/docs/installation) | ≥ 0.32 | `cargo install --git https://github.com/coral-xyz/anchor avm --locked && avm install latest && avm use latest` |
| [Node.js](https://nodejs.org/) | ≥ 18 | [nodejs.org](https://nodejs.org/) |
| [Yarn](https://yarnpkg.com/) | ≥ 1.22 | `npm install -g yarn` |
| [Phantom Wallet](https://phantom.app/) | latest | Browser extension |

---

## Project Structure

```
Solona-Project/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # UI components (Vote, BuyTokens, etc.)
│   │   ├── constants/      # PDA seed constants
│   │   ├── idl/            # Anchor IDL (generated after build)
│   │   ├── App.jsx         # Root component with wallet connection
│   │   └── main.jsx        # Entry point
│   └── package.json
└── vote_app/               # Anchor smart contract
    ├── programs/
    │   └── vote_app/src/   # Rust program source
    ├── tests/              # Integration tests (TypeScript)
    └── Anchor.toml         # Anchor config
```

---

## Running Locally

### 1. Deploy the Smart Contract

#### a. Start a local Solana validator

Open a terminal and run:

```bash
solana-test-validator
```

Keep this terminal running in the background.

#### b. Configure Solana CLI for localnet

```bash
solana config set --url localhost
```

#### c. Create a local wallet (if you don't have one)

```bash
solana-keygen new --outfile ~/.config/solana/id.json
```

Check your balance and airdrop SOL:

```bash
solana balance
solana airdrop 10
```

#### d. Build and deploy the program

```bash
cd vote_app
yarn install
anchor build
anchor deploy
```

After deploying, note the **Program ID** printed in the output. It looks like:
```
Program Id: GDBsWYr5VuhAADd9NwvDu7Q2Ri35qWaaenVVwYy81JdC
```

#### e. Copy the IDL to the frontend

```bash
cp target/idl/vote_app.json ../client/src/idl/idl.json
```

#### f. Run the smart contract tests (optional)

```bash
anchor test
```

---

### 2. Configure and Run the Frontend

#### a. Update the Program ID

Open `client/src/App.jsx` and update the `programID` constant with the **Program ID** from the deploy step:

```js
// client/src/App.jsx
const programID = new PublicKey("YOUR_PROGRAM_ID_HERE");
```

#### b. Set the network (if needed)

The frontend is configured to use localnet by default:

```js
// client/src/App.jsx
const network = "http://127.0.0.1:8899"; // localnet
```

To connect to devnet instead, change it to:

```js
const network = "https://api.devnet.solana.com";
```

#### c. Install dependencies and start the dev server

```bash
cd client
npm install
npm run dev
```

The app will be available at **http://localhost:5173**.

---

## Using the dApp

1. **Connect your Phantom wallet** — Click "Connect Phantom Wallet" on the home screen. Make sure Phantom is set to **Localnet** (Settings → Developer Settings → Change Network → Localhost).

2. **Admin: Initialize Treasury** — Switch to the **Admin** tab. Enter a SOL price (cost per purchase) and tokens per purchase, then click "Initialize Treasury".

3. **Buy Tokens** — On the **Voting** tab, find the "Buy Tokens" card and click the button to purchase voting tokens with SOL.

4. **Register as Voter** — Click "Register Voter" to register your wallet for governance participation.

5. **Create a Proposal** — Fill in the proposal description, set a deadline, and stake tokens to submit a proposal.

6. **Vote** — Enter the proposal ID and token amount you want to stake, then cast your vote.

7. **Pick Winner** — After the proposal deadline passes, click "Pick Winner" to declare the winning proposal on-chain.

8. **Close Proposal / Close Voter** — Reclaim rent lamports by closing finished proposals or your voter account when done.

---

## Deploying to Devnet

1. Switch Solana CLI to devnet:
   ```bash
   solana config set --url devnet
   ```

2. Airdrop SOL for deployment fees:
   ```bash
   solana airdrop 2
   ```

3. Update `vote_app/Anchor.toml`:
   ```toml
   [provider]
   cluster = "devnet"
   ```

4. Build and deploy:
   ```bash
   cd vote_app
   anchor build
   anchor deploy
   ```

5. Copy the new IDL and update the Program ID in `client/src/App.jsx` and change the network to `"https://api.devnet.solana.com"`.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | [Anchor](https://www.anchor-lang.com/) (Rust) on Solana |
| Token Standard | [SPL Token](https://spl.solana.com/token) |
| Frontend | [React 19](https://react.dev/) + [Vite](https://vite.dev/) |
| Wallet | [Phantom](https://phantom.app/) via `window.solana` |
| Web3 Client | [@coral-xyz/anchor](https://www.npmjs.com/package/@coral-xyz/anchor) + [@solana/web3.js](https://solana-labs.github.io/solana-web3.js/) |
