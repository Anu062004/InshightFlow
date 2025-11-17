# InsightFlow — Autonomous AI Journalist & Fact Oracle on Linera

An autonomous AI-driven fact-verification and prediction marketplace that detects breaking events, verifies them across multiple sources, publishes verifiable fact-checks to dedicated Linera microchains, and auto-creates prediction markets.

## 🎯 Project Overview

InsightFlow combines AI-powered event detection with blockchain-based verification and prediction markets. Each event gets its own microchain for scalability, enabling parallel processing of hundreds of events.

## 🏗️ Architecture

### Smart Contracts (Rust WASM)
- **event_app**: Event creation, source verification, voting, resolution
- **market_app**: Prediction market creation, trading, AMM pricing, payouts
- **reputation_app**: User reputation tracking and scoring

### Off-chain Services
- **GraphQL Service**: Bridge between frontend and Linera GraphQL endpoints
- **AI Worker**: Fetches live feeds, constructs claims, computes confidence scores
- **Faucet**: Demo wallet generator and token distribution

### Frontend
- **React + TypeScript + TailwindCSS**: Modern UI with dark/light theme, charts, and interactive components

## 🚀 Quick Start

### Docker Setup (Recommended for Buildathon Submission)

This project is aligned with the [Linera buildathon template](https://github.com/linera-io/buildathon-template).

**Using Docker Compose:**
```bash
# Build and start all services
docker compose up --force-recreate

# Access the application
# Frontend: http://localhost:5173
# GraphQL: http://localhost:4000/graphql
# Faucet: http://localhost:8080
```

The Docker setup automatically:
- Installs all dependencies (Rust, Node.js, Linera CLI)
- Builds all contracts and services
- Starts Linera localnet
- Launches all backend services and frontend

**Manual Docker Build:**
```bash
docker build -t insightflow .
docker run -p 5173:5173 -p 8080:8080 -p 9001:9001 -p 13001:13001 insightflow
```

### Prerequisites (Local Development)
- Rust toolchain (latest stable)
- Node.js 18+ and pnpm/npm
- Linera CLI (installed per [Linera docs](https://linera.io/docs))
- Docker (optional, for localnet)

### Installation

```bash
# Clone and setup
git clone <repo-url>
cd insightflow

# Install dependencies
pnpm install

# Build contracts
cd contracts/event_app && cargo build
cd ../market_app && cargo build
cd ../reputation_app && cargo build
```

### Running the Demo

**Option 1: Automated Demo Script (Unix/Mac)**
```bash
./scripts/demo/run_demo.sh
```

**Option 1: Automated Demo Script (Windows)**
```bash
# Use Git Bash or WSL
bash scripts/demo/run_demo.sh
```

**Option 2: Manual Steps**
```bash
# Start Linera localnet
make localnet-up          # or: linera net up

# Publish contracts to localnet
make publish-apps

# Start services (in separate terminals)
pnpm --filter graphql start    # Terminal 1: GraphQL service
pnpm --filter ai-worker dev    # Terminal 2: AI worker
pnpm --filter faucet start     # Terminal 3: Faucet service
pnpm --filter web dev          # Terminal 4: Frontend
```

Then open http://localhost:5173 in your browser (or http://localhost:3000 if running locally without Docker).

## 📁 Project Structure

```
insightflow/
├── contracts/
│   ├── event_app/         # Event verification contract
│   ├── market_app/        # Prediction market contract
│   └── reputation_app/    # Reputation tracking contract
├── services/
│   ├── graphql/           # GraphQL adapter service
│   ├── ai-worker/         # AI event ingestion worker
│   └── faucet/            # Demo faucet service
├── web/                   # React frontend
├── scripts/
│   ├── demo/              # Demo automation scripts
│   └── deploy/            # Deployment scripts
├── tests/
│   ├── contracts/         # Rust unit tests
│   └── integration/       # E2E tests
├── Dockerfile             # Docker container definition
├── compose.yaml           # Docker Compose configuration
├── run.bash               # Build and run script for Docker
└── README.md
```

## 🧪 Testing

```bash
# Run contract unit tests
cd contracts/event_app && cargo test
cd contracts/market_app && cargo test
cd contracts/reputation_app && cargo test

# Run integration tests
pnpm --filter tests integration
```

## 📊 Features

- ✅ Autonomous event detection via AI worker
- ✅ Multi-source verification with confidence scoring
- ✅ Per-event microchain isolation for scalability
- ✅ Community voting with staking
- ✅ Automatic prediction market creation
- ✅ Reputation system for accurate voters
- ✅ Interactive React UI with charts and timeline
- ✅ GraphQL API for easy integration

## 🎬 Demo Flow

1. **Event Ingestion**: AI worker detects and publishes candidate events
2. **Verification**: Users review evidence and vote True/False with stakes
3. **On-chain Publication**: Events published to dedicated microchains
4. **Market Creation**: Automatic market creation when consensus reached
5. **Trading**: Users trade on event outcomes
6. **Resolution**: Markets resolve based on verified facts
7. **Reputation**: Voters gain/lose reputation based on accuracy

## 🔮 Roadmap

### Wave 2
- Multi-source oracle connectors (news APIs, Chainlink)
- On-chain dispute resolution with token-weighted juries
- Real-money testnet support

### Wave 3
- Agentic market creators for derivative markets
- Governance layer and DAO for source curation
- Advanced AI models for confidence scoring

## 📝 License

MIT

## 🤝 Contributing

This is a hackathon project. Contributions welcome!

