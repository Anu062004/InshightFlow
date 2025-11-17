# InsightFlow - Linera Buildathon Dockerfile
# Based on linera-io/buildathon-template

FROM ubuntu:22.04

# Avoid interactive prompts during package installation
ENV DEBIAN_FRONTEND=noninteractive

# Install system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    git \
    build-essential \
    pkg-config \
    libssl-dev \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install Rust
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
ENV PATH="/root/.cargo/bin:${PATH}"
RUN rustup target add wasm32-unknown-unknown

# Install Node.js 18+
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get install -y nodejs

# Install pnpm
RUN npm install -g pnpm

# Install Linera CLI (if available via cargo)
# Note: In production, you may need to build from source or use pre-built binaries
RUN cargo install --locked linera-cli linera-storage-service || echo "Linera CLI installation skipped (may need manual setup)"

# Set working directory
WORKDIR /build

# Copy package files first for better caching
COPY package.json pnpm-workspace.yaml ./
COPY web/package.json ./web/
COPY services/*/package.json ./services/*/

# Install dependencies (allow lockfile generation if missing)
# Note: We don't use --frozen-lockfile since lockfile may not exist in all environments
RUN pnpm install

# Copy all source files
COPY . .

# Build contracts
RUN cd contracts/event_app && cargo build --release --target wasm32-unknown-unknown || echo "Contract build skipped"
RUN cd contracts/market_app && cargo build --release --target wasm32-unknown-unknown || echo "Contract build skipped"
RUN cd contracts/reputation_app && cargo build --release --target wasm32-unknown-unknown || echo "Contract build skipped"

# Build services
RUN pnpm --filter @insightflow/graphql build || echo "GraphQL build skipped"
RUN pnpm --filter @insightflow/ai-worker build || echo "AI worker build skipped"
RUN pnpm --filter @insightflow/faucet build || echo "Faucet build skipped"

# Build frontend
RUN pnpm --filter web build || echo "Frontend build skipped"

# Expose ports
EXPOSE 5173 8080 9001 13001

# Healthcheck - wait for frontend to be available
HEALTHCHECK --interval=10s --timeout=3s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:5173 || exit 1

# Default command (will be overridden by compose.yaml or run.bash)
CMD ["/bin/bash", "run.bash"]

