#!/bin/bash

set -e

echo "🎬 Starting InsightFlow Demo..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Start localnet
echo -e "${BLUE}Step 1: Starting Linera localnet...${NC}"
if [ -f "scripts/deploy/localnet_up.sh" ]; then
    bash scripts/deploy/localnet_up.sh
else
    echo "⚠️  Skipping localnet (script not found)"
fi
sleep 3

# Step 2: Publish apps
echo -e "${BLUE}Step 2: Publishing apps...${NC}"
if [ -f "scripts/deploy/publish_all.sh" ]; then
    bash scripts/deploy/publish_all.sh
else
    echo "⚠️  Skipping app publishing (script not found)"
fi
sleep 2

# Step 3: Start services
echo -e "${BLUE}Step 3: Starting services...${NC}"

# Start GraphQL service
echo "  → Starting GraphQL service..."
cd services/graphql
pnpm install --silent 2>/dev/null || npm install --silent
pnpm start > ../../.linera/graphql.log 2>&1 &
GRAPHQL_PID=$!
cd ../..
sleep 3

# Start AI worker
echo "  → Starting AI worker..."
cd services/ai-worker
pnpm install --silent 2>/dev/null || npm install --silent
pnpm dev > ../../.linera/ai-worker.log 2>&1 &
AI_WORKER_PID=$!
cd ../..
sleep 2

# Start faucet
echo "  → Starting faucet service..."
cd services/faucet
pnpm install --silent 2>/dev/null || npm install --silent
pnpm start > ../../.linera/faucet.log 2>&1 &
FAUCET_PID=$!
cd ../..
sleep 2

# Step 4: Start frontend
echo -e "${BLUE}Step 4: Starting frontend...${NC}"
cd web
pnpm install --silent 2>/dev/null || npm install --silent
pnpm dev > ../.linera/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..
sleep 5

# Save PIDs for cleanup
echo $GRAPHQL_PID > .linera/pids.txt
echo $AI_WORKER_PID >> .linera/pids.txt
echo $FAUCET_PID >> .linera/pids.txt
echo $FRONTEND_PID >> .linera/pids.txt

echo ""
echo -e "${GREEN}✅ Demo started successfully!${NC}"
echo ""
echo "📊 Services running:"
echo "  • GraphQL:     http://localhost:4000/graphql"
echo "  • AI Worker:   (background process)"
echo "  • Faucet:      http://localhost:5000"
echo "  • Frontend:    http://localhost:3000"
echo ""
echo -e "${YELLOW}💡 Open http://localhost:3000 in your browser${NC}"
echo ""
echo "🛑 To stop all services, run: ./scripts/demo/stop_demo.sh"
echo ""

# Wait for user interrupt
trap "echo ''; echo 'Stopping services...'; bash scripts/demo/stop_demo.sh; exit" INT TERM

# Keep script running
wait

