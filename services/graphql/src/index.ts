import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { makeExecutableSchema } from '@graphql-tools/schema';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 4000;
const LINERA_GRAPHQL_URL = process.env.LINERA_GRAPHQL_URL || 'http://localhost:8080/graphql';

// Mock data store (in production, this would query Linera GraphQL)
const events: any[] = [];
const markets: any[] = [];
const votes: any[] = [];
const bets: any[] = [];

// GraphQL Schema
const typeDefs = `
  type Source {
    url: String!
    text: String!
    confidence: Float!
  }

  type Event {
    id: ID!
    title: String!
    summary: String!
    createdAt: String!
    sources: [Source!]!
    aiConfidence: Float!
    status: String!
    votes: [Vote!]!
    voteCount: Int!
  }

  type Vote {
    eventId: ID!
    voter: String!
    vote: Boolean!
    stake: String!
    timestamp: String!
  }

  type Market {
    id: ID!
    eventId: ID!
    outcomeQuestion: String!
    deadline: String!
    yesPool: String!
    noPool: String!
    liquidity: String!
    resolved: Boolean!
    winningOutcome: Boolean
  }

  type Reputation {
    user: String!
    score: Int!
    history: [Int!]!
  }

  type Query {
    events: [Event!]!
    event(id: ID!): Event
    markets: [Market!]!
    market(id: ID!): Market
    votes(eventId: ID!): [Vote!]!
    reputation(user: String!): Reputation
  }

  type Mutation {
    createEvent(
      id: ID!
      title: String!
      summary: String!
      sources: [SourceInput!]!
      confidence: Float!
    ): Event!
    
    castVote(
      eventId: ID!
      voter: String!
      vote: Boolean!
      stake: String!
    ): Vote!
    
    createMarket(
      marketId: ID!
      eventId: ID!
      outcomeQuestion: String!
      deadline: String!
    ): Market!
    
    resolveEvent(
      eventId: ID!
      result: Boolean!
    ): Event!
    
    resolveMarket(
      marketId: ID!
      winningOutcome: Boolean!
    ): Market!
    
    placeBet(
      marketId: ID!
      outcome: Boolean!
      amount: String!
    ): Bet!
  }

  type Bet {
    marketId: ID!
    bettor: String!
    outcome: Boolean!
    amount: String!
    timestamp: String!
  }

  input SourceInput {
    url: String!
    text: String!
    confidence: Float!
  }
`;

// Resolvers
const resolvers = {
  Query: {
    events: () => events,
    event: (_: any, { id }: { id: string }) => {
      const event = events.find(e => e.id === id);
      if (event) {
        return {
          ...event,
          votes: votes.filter(v => v.eventId === id),
          voteCount: votes.filter(v => v.eventId === id).length,
        };
      }
      return null;
    },
    markets: () => markets,
    market: (_: any, { id }: { id: string }) => markets.find(m => m.id === id),
    votes: (_: any, { eventId }: { eventId: string }) => 
      votes.filter(v => v.eventId === eventId),
    reputation: (_: any, { user }: { user: string }) => ({
      user,
      score: 100, // Mock
      history: [10, -5, 20],
    }),
  },
  Mutation: {
    createEvent: (_: any, args: any) => {
      const event = {
        ...args,
        createdAt: new Date().toISOString(),
        status: 'PENDING',
        votes: [],
        voteCount: 0,
      };
      events.push(event);
      return event;
    },
    castVote: (_: any, args: any) => {
      const vote = {
        ...args,
        timestamp: new Date().toISOString(),
      };
      votes.push(vote);
      return vote;
    },
    createMarket: (_: any, args: any) => {
      const market = {
        ...args,
        yesPool: '0',
        noPool: '0',
        liquidity: '0',
        resolved: false,
        winningOutcome: null,
      };
      markets.push(market);
      return market;
    },
    resolveEvent: (_: any, { eventId, result }: { eventId: string; result: boolean }) => {
      const event = events.find(e => e.id === eventId);
      if (event) {
        event.status = result ? 'VERIFIED' : 'DISPUTED';
        return event;
      }
      throw new Error('Event not found');
    },
    resolveMarket: (_: any, { marketId, winningOutcome }: { marketId: string; winningOutcome: boolean }) => {
      const market = markets.find(m => m.id === marketId);
      if (market) {
        market.resolved = true;
        market.winningOutcome = winningOutcome;
        return market;
      }
      throw new Error('Market not found');
    },
    placeBet: (_: any, { marketId, outcome, amount }: { marketId: string; outcome: boolean; amount: string }) => {
      const market = markets.find(m => m.id === marketId);
      if (!market) {
        throw new Error('Market not found');
      }
      if (market.resolved) {
        throw new Error('Market already resolved');
      }

      // Update pool
      const amountNum = parseInt(amount);
      if (outcome) {
        market.yesPool = (parseInt(market.yesPool) + amountNum).toString();
      } else {
        market.noPool = (parseInt(market.noPool) + amountNum).toString();
      }
      market.liquidity = (parseInt(market.liquidity) + amountNum).toString();

      const bet = {
        marketId,
        bettor: '0x0000...0000', // In real implementation, get from context
        outcome,
        amount,
        timestamp: new Date().toISOString(),
      };
      bets.push(bet);
      return bet;
    },
  },
};

async function startServer() {
  const app = express();
  app.use(
    cors({
      origin: '*',
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', '*');
    res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  app.use(express.json());

  const schema = makeExecutableSchema({ typeDefs, resolvers });
  const server = new ApolloServer({ schema });

  await server.start();

  app.use('/graphql', expressMiddleware(server));

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'graphql' });
  });

  app.listen(PORT, () => {
    console.log(`🚀 GraphQL service running on http://localhost:${PORT}/graphql`);
  });
}

startServer().catch(console.error);

