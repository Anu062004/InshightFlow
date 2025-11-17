#!/bin/bash

set -e

echo "📦 Publishing Linera apps..."

# Build contracts first
echo "🔨 Building contracts..."
cd contracts/event_app && cargo build --release
cd ../market_app && cargo build --release
cd ../reputation_app && cargo build --release
cd ../..

# Get WASM files (adjust paths based on actual Linera project structure)
EVENT_WASM="target/wasm32-unknown-unknown/release/event_app.wasm"
MARKET_WASM="target/wasm32-unknown-unknown/release/market_app.wasm"
REPUTATION_WASM="target/wasm32-unknown-unknown/release/reputation_app.wasm"

# Note: Actual Linera publish commands may vary
# This is a template - adjust based on Linera CLI documentation

echo "📤 Publishing event_app..."
# linera project publish-and-create --json-argument "{}" --wasm $EVENT_WASM

echo "📤 Publishing market_app..."
# linera project publish-and-create --json-argument "{}" --wasm $MARKET_WASM

echo "📤 Publishing reputation_app..."
# linera project publish-and-create --json-argument "{}" --wasm $REPUTATION_WASM

echo "✅ Apps published (mock - adjust commands based on Linera CLI)"

