#!/bin/bash

set -e

echo "🛑 Stopping Linera localnet..."

if command -v linera &> /dev/null; then
    linera net down 2>&1 || true
fi

echo "✅ Linera localnet stopped"

