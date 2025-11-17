# Development Notes

## Linera Contract Structure

The Rust contracts in this project use a simplified structure. In production, you'll need to:

1. **Adjust Linera SDK Usage**: The actual Linera SDK API may differ. Refer to:
   - Official Linera documentation: https://linera.io/docs
   - Linera SDK examples and templates

2. **Contract Compilation**: Ensure contracts compile to WASM:
   ```bash
   cargo build --release --target wasm32-unknown-unknown
   ```

3. **Publishing**: Use Linera CLI to publish:
   ```bash
   linera project publish-and-create --wasm <path-to-wasm>
   ```

## Current Implementation Status

### ✅ Completed
- Project structure and configuration
- Rust contract skeletons (event_app, market_app, reputation_app)
- GraphQL service with full schema
- AI worker with mock event generation
- React frontend with all pages
- Deployment scripts
- Demo automation

### ⚠️ Needs Adjustment
- **Linera SDK Integration**: Contract code needs adjustment based on actual Linera SDK API
- **WASM Compilation**: Ensure proper WASM target and compilation flags
- **GraphQL → Linera**: Currently uses mock data; needs real Linera GraphQL integration
- **Wallet Integration**: Mock wallets need real Linera wallet signing

### 🔄 To Do for Production
1. Replace mock data stores with Linera GraphQL queries
2. Implement proper wallet signing and transaction submission
3. Add error handling and retry logic
4. Implement proper AMM pricing algorithm
5. Add comprehensive test coverage
6. Set up CI/CD pipeline

## Testing the Demo

1. **Start Services**:
   ```bash
   ./scripts/demo/run_demo.sh
   ```

2. **Open Browser**: http://localhost:3000

3. **Demo Flow**:
   - Wait for AI worker to publish events (30 seconds)
   - Connect a mock wallet
   - Click on an event to view details
   - Cast a vote with stake
   - View vote results
   - (Admin) Resolve event
   - Create market (if auto-creation not implemented)
   - Place bets
   - Resolve market

## Troubleshooting

- **Port conflicts**: Change ports in service `.env` files
- **Linera CLI**: Ensure installed and in PATH
- **Build errors**: Check Rust toolchain and WASM target
- **Service errors**: Check logs in `.linera/` directory

