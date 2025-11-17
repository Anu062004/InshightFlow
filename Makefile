.PHONY: localnet-up localnet-down publish-apps build test demo clean

localnet-up:
	@echo "Starting Linera localnet..."
	@./scripts/deploy/localnet_up.sh

localnet-down:
	@echo "Stopping Linera localnet..."
	@./scripts/deploy/localnet_down.sh

publish-apps:
	@echo "Publishing Linera apps..."
	@./scripts/deploy/publish_all.sh

build:
	@echo "Building contracts..."
	@cd contracts/event_app && cargo build --release
	@cd contracts/market_app && cargo build --release
	@cd contracts/reputation_app && cargo build --release
	@echo "Building services..."
	@pnpm --filter graphql build
	@pnpm --filter ai-worker build
	@pnpm --filter web build

test:
	@echo "Running contract tests..."
	@cd contracts/event_app && cargo test
	@cd contracts/market_app && cargo test
	@cd contracts/reputation_app && cargo test
	@echo "Running integration tests..."
	@pnpm --filter tests integration

demo:
	@./scripts/demo/run_demo.sh

clean:
	@echo "Cleaning build artifacts..."
	@cd contracts/event_app && cargo clean
	@cd contracts/market_app && cargo clean
	@cd contracts/reputation_app && cargo clean
	@rm -rf node_modules
	@rm -rf services/*/node_modules
	@rm -rf web/node_modules

