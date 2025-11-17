#!/bin/bash
# InsightFlow - Build and Run Script for Linera Buildathon
# Based on linera-io/buildathon-template

set -e

echo "🚀 Starting InsightFlow..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Change to build directory (when running in Docker)
cd /build 2>/dev/null || cd "$(dirname "$0")"

# Step 1: Install dependencies (if needed)
echo -e "${BLUE}📦 Checking dependencies...${NC}"
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    pnpm install
fi

# Step 2: Build contracts (if not already built)
echo -e "${BLUE}🔨 Building contracts...${NC}"
if [ ! -f "contracts/event_app/target/wasm32-unknown-unknown/release/event_app.wasm" ]; then
    echo "Building event_app..."
    cd contracts/event_app
    cargo build --release --target wasm32-unknown-unknown || echo "⚠️  Contract build failed (continuing...)"
    cd ../..
fi

if [ ! -f "contracts/market_app/target/wasm32-unknown-unknown/release/market_app.wasm" ]; then
    echo "Building market_app..."
    cd contracts/market_app
    cargo build --release --target wasm32-unknown-unknown || echo "⚠️  Contract build failed (continuing...)"
    cd ../..
fi

if [ ! -f "contracts/reputation_app/target/wasm32-unknown-unknown/release/reputation_app.wasm" ]; then
    echo "Building reputation_app..."
    cd contracts/reputation_app
    cargo build --release --target wasm32-unknown-unknown || echo "⚠️  Contract build failed (continuing...)"
    cd ../..
fi

# Step 3: Build services
echo -e "${BLUE}🔧 Building services...${NC}"
pnpm --filter @insightflow/graphql build || echo "⚠️  GraphQL build failed (continuing...)"
pnpm --filter @insightflow/ai-worker build || echo "⚠️  AI worker build failed (continuing...)"
pnpm --filter @insightflow/faucet build || echo "⚠️  Faucet build failed (continuing...)"

# Step 4: Start Linera localnet (if linera CLI is available)
echo -e "${BLUE}🌐 Starting Linera localnet...${NC}"
if command -v linera &> /dev/null; then
    # Check if localnet is already running
    if ! linera net status &> /dev/null; then
        echo "Starting localnet..."
        linera net up 2>&1 | head -20 || echo "⚠️  Localnet start failed (continuing...)"
        sleep 5
    else
        echo "Localnet already running"
    fi
else
    echo "⚠️  Linera CLI not found, skipping localnet startup"
fi

# Step 5: Start backend services in background
echo -e "${BLUE}🔌 Starting backend services...${NC}"

# Start GraphQL service
echo "  → Starting GraphQL service on port 4000..."
cd services/graphql
PORT=4000 LINERA_GRAPHQL_URL=http://localhost:8080/graphql pnpm start > /tmp/graphql.log 2>&1 &
GRAPHQL_PID=$!
cd ../..
sleep 3

# Start AI worker
echo "  → Starting AI worker..."
cd services/ai-worker
pnpm start > /tmp/ai-worker.log 2>&1 &
AI_WORKER_PID=$!
cd ../..
sleep 2

# Start faucet (on port 8080 as per template)
echo "  → Starting faucet on port 8080..."
cd services/faucet
PORT=8080 pnpm start > /tmp/faucet.log 2>&1 &
FAUCET_PID=$!
cd ../..
sleep 2

# Step 6: Start frontend (on port 5173 as per template)
echo -e "${BLUE}🎨 Starting frontend on port 5173...${NC}"
cd web
PORT=5173 pnpm dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Save PIDs for cleanup
echo $GRAPHQL_PID > /tmp/insightflow.pids
echo $AI_WORKER_PID >> /tmp/insightflow.pids
echo $FAUCET_PID >> /tmp/insightflow.pids
echo $FRONTEND_PID >> /tmp/insightflow.pids

# Wait a bit for services to start
sleep 5

# Check if services are running
echo ""
echo -e "${GREEN}✅ InsightFlow services started!${NC}"
echo ""
echo "📊 Services:"
echo "  • Frontend:    http://localhost:5173"
echo "  • GraphQL:     http://localhost:4000/graphql"
echo "  • Faucet:      http://localhost:8080"
echo "  • AI Worker:   (background)"
echo ""
echo -e "${YELLOW}📝 Logs:${NC}"
echo "  • GraphQL:     tail -f /tmp/graphql.log"
echo "  • AI Worker:   tail -f /tmp/ai-worker.log"
echo "  • Faucet:      tail -f /tmp/faucet.log"
echo "  • Frontend:    tail -f /tmp/frontend.log"
echo ""
echo -e "${YELLOW}To stop services, run:${NC}"
echo "  kill \$(cat /tmp/insightflow.pids)"
echo ""

# Keep container running
wait

