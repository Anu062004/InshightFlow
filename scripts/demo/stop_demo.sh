#!/bin/bash

echo "🛑 Stopping InsightFlow demo services..."

if [ -f ".linera/pids.txt" ]; then
    while read pid; do
        if kill -0 $pid 2>/dev/null; then
            kill $pid 2>/dev/null || true
            echo "  ✓ Stopped process $pid"
        fi
    done < .linera/pids.txt
    rm .linera/pids.txt
fi

# Also try to kill by port (fallback)
for port in 3000 4000 5000; do
    lsof -ti:$port | xargs kill -9 2>/dev/null || true
done

echo "✅ All services stopped"

