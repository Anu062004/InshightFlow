#!/bin/bash

set -e

echo "🚀 Starting Linera localnet..."

# Check if linera CLI is installed
if ! command -v linera &> /dev/null; then
    echo "❌ Linera CLI not found. Please install it first."
    echo "   Visit: https://linera.io/docs"
    exit 1
fi

# Start localnet
linera net up 2>&1 | tee .linera/localnet.log

echo "✅ Linera localnet started"
echo "📝 Logs saved to .linera/localnet.log"

