# InsightFlow - Judge Pitch (30-45 seconds)

## Elevator Pitch

"InsightFlow is an autonomous AI journalist on Linera microchains — it detects breaking events, verifies them via multi-source evidence, publishes verifiable fact-checks on isolated microchains, and spawns prediction markets where the community can put their money where their belief is. Everything is instant, auditable, and scales horizontally: each investigation gets its own microchain so hundreds of events can be processed in parallel. Today we demonstrate a fully functional localnet end-to-end flow: detection → on-chain publication → voting → market creation → resolution. We focus on real-world impact — reducing misinformation, enabling quick dispute resolution, and creating an economic incentive for truth."

## Key Highlights

1. **Autonomous AI Detection**: AI worker continuously scans and verifies events
2. **Microchain-per-Event**: Each event gets its own isolated microchain for scalability
3. **Community Verification**: Users vote and stake on event veracity
4. **Prediction Markets**: Automatic market creation for verified events
5. **Reputation System**: Rewards accurate voters, penalizes misinformation
6. **Full Stack**: Rust contracts, GraphQL API, React frontend with charts and analytics

## Demo Flow

1. AI worker publishes candidate events to the stream
2. Users review evidence and cast votes with stakes
3. Events published to dedicated microchains
4. Markets auto-created when consensus reached
5. Trading simulation with volume tracking
6. Resolution and reputation updates

## Technical Stack

- **Smart Contracts**: Rust/WASM on Linera (event_app, market_app, reputation_app)
- **Backend**: GraphQL service, AI worker (Node.js/TypeScript)
- **Frontend**: React + TypeScript + TailwindCSS
- **Infrastructure**: Linera localnet, automated deployment scripts

## Innovation Points

- **Horizontal Scalability**: Microchain-per-event design enables parallel processing
- **Economic Incentives**: Prediction markets align financial incentives with truth
- **AI + Human Verification**: Combines AI confidence scoring with community consensus
- **Transparent & Auditable**: All verification steps on-chain

## Future Roadmap

- Multi-source oracle connectors (news APIs, Chainlink)
- On-chain dispute resolution with token-weighted juries
- Real-money testnet support
- Agentic market creators for derivative markets
- Governance layer and DAO for source curation

