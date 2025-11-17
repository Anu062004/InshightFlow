# InsightFlow Deployment Guide

## Prerequisites

1. **Rust Toolchain**
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   rustup target add wasm32-unknown-unknown
   ```

2. **Node.js 18+ and pnpm**
   ```bash
   npm install -g pnpm
   ```

3. **Linera CLI**
   Follow the official Linera documentation to install the CLI:
   https://linera.io/docs

## Quick Start

### Option 1: Automated Demo Script

```bash
# Make scripts executable (Unix/Mac)
chmod +x scripts/demo/run_demo.sh
chmod +x scripts/demo/stop_demo.sh
chmod +x scripts/deploy/*.sh

# Run the demo
./scripts/demo/run_demo.sh
```

This will:
- Start Linera localnet
- Publish all contracts
- Start GraphQL service
- Start AI worker
- Start faucet service
- Start frontend
- Open browser at http://localhost:3000

### Option 2: Manual Setup

1. **Start Linera Localnet**
   ```bash
   make localnet-up
   # or
   linera net up
   ```

2. **Build Contracts**
   ```bash
   make build
   ```

3. **Publish Apps**
   ```bash
   make publish-apps
   ```

4. **Start Services** (in separate terminals)
   ```bash
   # Terminal 1: GraphQL
   cd services/graphql
   pnpm install
   pnpm start

   # Terminal 2: AI Worker
   cd services/ai-worker
   pnpm install
   pnpm dev

   # Terminal 3: Faucet
   cd services/faucet
   pnpm install
   pnpm start

   # Terminal 4: Frontend
   cd web
   pnpm install
   pnpm dev
   ```

## Environment Variables

Create `.env` files in each service directory:

**services/graphql/.env**
```
PORT=4000
LINERA_GRAPHQL_URL=http://localhost:8080/graphql
```

**services/ai-worker/.env**
```
GRAPHQL_URL=http://localhost:4000/graphql
POLL_INTERVAL=30000
```

**services/faucet/.env**
```
PORT=5000
```

## Testing

### Contract Tests
```bash
cd contracts/event_app && cargo test
cd contracts/market_app && cargo test
cd contracts/reputation_app && cargo test
```

### Integration Tests
```bash
pnpm --filter tests integration
```

## Troubleshooting

### Port Already in Use
If ports 3000, 4000, or 5000 are in use:
- Kill existing processes: `lsof -ti:3000 | xargs kill -9`
- Or change ports in service `.env` files

### Linera CLI Not Found
- Install Linera CLI per official documentation
- Ensure `linera` is in your PATH

### Contract Build Errors
- Ensure Rust toolchain is up to date: `rustup update`
- Install WASM target: `rustup target add wasm32-unknown-unknown`

## Production Deployment

For production deployment:
1. Replace mock data stores with real Linera GraphQL queries
2. Configure proper wallet signing
3. Set up proper error handling and logging
4. Configure CORS for production domains
5. Set up monitoring and alerting

