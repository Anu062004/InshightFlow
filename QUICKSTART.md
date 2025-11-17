# InsightFlow Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Prerequisites

```bash
# Install Rust (if not installed)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup target add wasm32-unknown-unknown

# Install Node.js 18+ and pnpm
npm install -g pnpm

# Install Linera CLI (follow official docs)
# https://linera.io/docs
```

### Step 2: Clone and Install

```bash
cd insightflow
pnpm install
```

### Step 3: Run the Demo

**Unix/Mac:**
```bash
./scripts/demo/run_demo.sh
```

**Windows (Git Bash/WSL):**
```bash
bash scripts/demo/run_demo.sh
```

**Or manually:**
```bash
# Terminal 1: GraphQL
cd services/graphql && pnpm start

# Terminal 2: AI Worker
cd services/ai-worker && pnpm dev

# Terminal 3: Faucet
cd services/faucet && pnpm start

# Terminal 4: Frontend
cd web && pnpm dev
```

### Step 4: Open Browser

Navigate to **http://localhost:3000**

## 🎬 Demo Checklist

- [ ] Services started (check terminal outputs)
- [ ] Browser opens to http://localhost:3000
- [ ] Event stream shows events (wait ~30 seconds for AI worker)
- [ ] Connect a mock wallet
- [ ] Click an event to view details
- [ ] Cast a vote with stake
- [ ] View vote results
- [ ] (Admin) Resolve event
- [ ] Create/View market
- [ ] Place bets
- [ ] Check reputation in Profile

## 🐛 Troubleshooting

**Port already in use?**
```bash
# Kill processes on ports 3000, 4000, 5000
# Unix/Mac:
lsof -ti:3000 | xargs kill -9
lsof -ti:4000 | xargs kill -9
lsof -ti:5000 | xargs kill -9

# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Services not starting?**
- Check Node.js version: `node --version` (should be 18+)
- Check pnpm: `pnpm --version`
- Install dependencies: `pnpm install` in each service directory

**Linera CLI not found?**
- Install Linera CLI per official documentation
- Ensure `linera` command is in PATH

## 📚 Next Steps

- Read `README.md` for full documentation
- Check `DEPLOYMENT.md` for production setup
- See `JUDGE_PITCH.md` for demo presentation
- Review `NOTES.md` for development adjustments

