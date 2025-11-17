# InsightFlow Backend Architecture

## 🏗️ System Overview

InsightFlow uses a **hybrid architecture** combining:
- **On-chain**: Linera smart contracts (Rust WASM)
- **Off-chain**: Node.js/TypeScript services
- **Bridge**: GraphQL API layer

```
┌─────────────┐
│   Frontend  │ (React - Port 5173)
└──────┬──────┘
       │ HTTP/GraphQL
       ▼
┌─────────────────────────────────────────────────┐
│         GraphQL Service (Port 4000)            │
│  - Apollo Server                                │
│  - Express.js                                   │
│  - In-memory data store (mock)                  │
│  - Future: Linera GraphQL client               │
└──────┬──────────────────────┬───────────────────┘
       │                      │
       │                      │
       ▼                      ▼
┌──────────────┐      ┌──────────────┐
│  AI Worker   │      │   Faucet     │
│  (Background)│      │  (Port 8080) │
└──────────────┘      └──────────────┘
       │
       │ Publishes events
       ▼
┌─────────────────────────────────────────────────┐
│         Linera Blockchain                       │
│  ┌──────────────┐  ┌──────────────┐            │
│  │  event_app   │  │  market_app  │            │
│  │  (WASM)      │  │  (WASM)      │            │
│  └──────────────┘  └──────────────┘            │
│  ┌──────────────┐                               │
│  │reputation_app│                               │
│  │  (WASM)      │                               │
│  └──────────────┘                               │
└─────────────────────────────────────────────────┘
```

## 📦 Backend Services

### 1. GraphQL Service (`services/graphql/`)

**Purpose**: API gateway between frontend and blockchain

**Technology**:
- Apollo Server (GraphQL)
- Express.js (HTTP server)
- TypeScript

**Responsibilities**:
- ✅ Expose GraphQL API for frontend
- ✅ Handle queries (events, markets, votes, reputation)
- ✅ Handle mutations (create events, cast votes, place bets)
- ✅ Currently uses in-memory storage (mock)
- 🔄 Future: Query Linera GraphQL endpoint (`LINERA_GRAPHQL_URL`)

**Key Endpoints**:
- `POST /graphql` - GraphQL queries/mutations
- `GET /health` - Health check

**Data Flow**:
```
Frontend → GraphQL Mutation → In-memory store → Return response
                                    ↓
                            (Future: Linera blockchain)
```

**Current Implementation**:
- Uses in-memory arrays: `events[]`, `markets[]`, `votes[]`, `bets[]`
- Mock data for demonstration
- Ready to integrate with Linera GraphQL when available

---

### 2. AI Worker (`services/ai-worker/`)

**Purpose**: Autonomous event detection and ingestion

**Technology**:
- Node.js/TypeScript
- Runs as background process

**Responsibilities**:
- ✅ Poll for new events (every 30 seconds)
- ✅ Analyze news sources
- ✅ Calculate confidence scores
- ✅ Publish events to GraphQL service
- 🔄 Future: Integrate with real news APIs (RSS, Twitter, etc.)

**Current Implementation**:
- Uses mock news sources (`MOCK_NEWS_SOURCES`)
- Simple confidence calculation:
  ```typescript
  confidence = average(source.confidence) + agreement_bonus
  ```
- Publishes 3 initial events on startup
- Polls every 30 seconds for new events

**Data Flow**:
```
AI Worker → Fetch/Generate Event → Calculate Confidence → 
  GraphQL Mutation → GraphQL Service → In-memory store
```

**Future Enhancements**:
- Real news API integration
- NLP analysis for fact-checking
- Cross-source verification
- Advanced confidence algorithms

---

### 3. Faucet Service (`services/faucet/`)

**Purpose**: Demo token distribution

**Technology**:
- Express.js
- In-memory wallet storage

**Responsibilities**:
- ✅ Fund test wallets with tokens
- ✅ Check wallet balances
- ✅ Health check endpoint

**Endpoints**:
- `POST /faucet` - Fund a wallet
  ```json
  { "address": "0x123..." }
  → { "success": true, "balance": "1000" }
  ```
- `GET /balance/:address` - Get balance
- `GET /health` - Health check

**Current Implementation**:
- Mock wallet storage (Map)
- Always funds with 1000 tokens
- No real blockchain integration (demo only)

---

## 🔗 Smart Contracts (On-Chain)

### 1. Event App (`contracts/event_app/`)

**Purpose**: Event verification and voting

**Key Functions**:
- `create_event()` - Create new event
- `cast_vote()` - Vote True/False with stake
- `resolve_event()` - Mark event as verified/disputed
- `get_event()` - Query event details

**Data Structure**:
```rust
struct Event {
    id: String,
    title: String,
    summary: String,
    sources: Vec<Source>,
    ai_confidence: f64,
    status: EventStatus, // PENDING, VERIFIED, DISPUTED
    votes: Vec<Vote>,
}
```

**Current Status**: Simplified mock implementation (not full Linera SDK)

---

### 2. Market App (`contracts/market_app/`)

**Purpose**: Prediction market creation and trading

**Key Functions**:
- `create_market()` - Create prediction market
- `place_bet()` - Bet on outcome (Yes/No)
- `resolve_market()` - Resolve with winning outcome
- `get_market()` - Query market state

**Data Structure**:
```rust
struct Market {
    id: String,
    event_id: String,
    outcome_question: String,
    yes_pool: u64,
    no_pool: u64,
    liquidity: u64,
    resolved: bool,
    winning_outcome: Option<bool>,
}
```

**Current Status**: Simplified mock implementation

---

### 3. Reputation App (`contracts/reputation_app/`)

**Purpose**: User reputation tracking

**Key Functions**:
- `update_reputation()` - Update user score based on vote accuracy
- `get_reputation()` - Query user reputation

**Data Structure**:
```rust
struct Reputation {
    user: String,
    score: i64,
    history: Vec<i64>, // Vote accuracy deltas
}
```

**Current Status**: Simplified mock implementation

---

## 🔄 Data Flow Examples

### Example 1: Event Creation Flow

```
1. AI Worker detects news
   └─> Generates event with sources
   
2. AI Worker → GraphQL Service
   └─> POST /graphql (createEvent mutation)
   
3. GraphQL Service
   └─> Stores in events[] array
   └─> Returns event to AI Worker
   
4. Frontend queries events
   └─> GET /graphql (events query)
   └─> GraphQL returns events[]
```

### Example 2: Voting Flow

```
1. User clicks "Vote" in Frontend
   └─> Frontend → GraphQL (castVote mutation)
   
2. GraphQL Service
   └─> Creates vote object
   └─> Stores in votes[] array
   └─> Updates event.voteCount
   
3. Frontend refreshes
   └─> Sees updated vote count
```

### Example 3: Market Trading Flow

```
1. Event reaches consensus
   └─> Admin creates market (createMarket mutation)
   
2. User places bet
   └─> Frontend → GraphQL (placeBet mutation)
   
3. GraphQL Service
   └─> Updates market.yesPool or market.noPool
   └─> Updates market.liquidity
   └─> Stores bet in bets[] array
   
4. Frontend shows updated odds
```

---

## 🔮 Future Integration with Linera

Currently, the backend uses **in-memory storage** for demonstration. In production:

### GraphQL Service → Linera Integration

```typescript
// Future implementation
async function queryLinera(query: string, variables: any) {
  const response = await fetch(LINERA_GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  return response.json();
}

// In resolvers:
Query: {
  events: async () => {
    const result = await queryLinera(`
      query {
        events {
          id
          title
          status
        }
      }
    `);
    return result.data.events;
  },
}
```

### Smart Contract Deployment

Contracts are compiled to WASM and can be deployed to Linera:

```bash
# Build contract
cargo build --release --target wasm32-unknown-unknown

# Deploy to Linera
linera project publish-and-create \
  contracts/event_app/target/wasm32-unknown-unknown/release/event_app.wasm \
  event_app \
  <publisher_id>
```

---

## 📊 Current vs. Production Architecture

| Component | Current (Demo) | Production |
|-----------|---------------|------------|
| **Data Storage** | In-memory arrays | Linera blockchain |
| **AI Worker** | Mock news sources | Real news APIs + NLP |
| **GraphQL** | Direct in-memory | Linera GraphQL client |
| **Faucet** | Mock wallet storage | Real token distribution |
| **Contracts** | Simplified mock | Full Linera SDK |

---

## 🛠️ Development Notes

### Running Services Locally

```bash
# Terminal 1: GraphQL
cd services/graphql
pnpm start

# Terminal 2: AI Worker
cd services/ai-worker
pnpm dev

# Terminal 3: Faucet
cd services/faucet
pnpm start
```

### Environment Variables

**GraphQL Service** (`.env`):
```
PORT=4000
LINERA_GRAPHQL_URL=http://localhost:8080/graphql
```

**AI Worker** (`.env`):
```
GRAPHQL_URL=http://localhost:4000/graphql
POLL_INTERVAL=30000
```

**Faucet** (`.env`):
```
PORT=8080
```

---

## 📝 Summary

The backend architecture is designed for:
1. **Scalability**: Microservices architecture
2. **Flexibility**: Easy to swap mock implementations with real ones
3. **Development**: Works without full Linera setup
4. **Production Ready**: Clear path to Linera integration

All services communicate via HTTP/GraphQL, making them easy to test, debug, and deploy independently.

