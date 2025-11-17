import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const GRAPHQL_URL = process.env.GRAPHQL_URL || 'http://localhost:4000/graphql';
const POLL_INTERVAL = parseInt(process.env.POLL_INTERVAL || '30000', 10); // 30 seconds

interface Source {
  url: string;
  text: string;
  confidence: number;
}

interface Event {
  id: string;
  title: string;
  summary: string;
  sources: Source[];
  confidence: number;
}

// Mock news sources (in production, integrate with real APIs)
const MOCK_NEWS_SOURCES = [
  {
    title: "Major Tech Company Announces AI Breakthrough",
    summary: "A leading tech company has announced a significant breakthrough in AI model efficiency, reducing computational costs by 50%.",
    sources: [
      { url: "https://example.com/news1", text: "Tech company press release confirms breakthrough", confidence: 0.85 },
      { url: "https://example.com/news2", text: "Industry analysts verify claims", confidence: 0.75 },
    ],
  },
  {
    title: "New Cryptocurrency Regulation Proposed",
    summary: "Regulatory body proposes new framework for cryptocurrency trading and custody services.",
    sources: [
      { url: "https://example.com/reg1", text: "Official regulatory announcement", confidence: 0.90 },
      { url: "https://example.com/reg2", text: "Multiple news outlets confirm", confidence: 0.80 },
    ],
  },
  {
    title: "Climate Summit Reaches Historic Agreement",
    summary: "International climate summit concludes with unprecedented commitment to carbon neutrality by 2040.",
    sources: [
      { url: "https://example.com/climate1", text: "Official summit communique", confidence: 0.95 },
      { url: "https://example.com/climate2", text: "Multiple country confirmations", confidence: 0.85 },
    ],
  },
];

// Simple confidence calculation based on source quality and agreement
function calculateConfidence(sources: Source[]): number {
  if (sources.length === 0) return 0;
  
  const avgConfidence = sources.reduce((sum, s) => sum + s.confidence, 0) / sources.length;
  const agreementBonus = sources.length > 1 ? 0.1 : 0;
  
  return Math.min(1.0, avgConfidence + agreementBonus);
}

async function publishEvent(event: Event) {
  const mutation = `
    mutation CreateEvent($id: ID!, $title: String!, $summary: String!, $sources: [SourceInput!]!, $confidence: Float!) {
      createEvent(
        id: $id
        title: $title
        summary: $summary
        sources: $sources
        confidence: $confidence
      ) {
        id
        title
        status
      }
    }
  `;

  try {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: mutation,
        variables: {
          id: event.id,
          title: event.title,
          summary: event.summary,
          sources: event.sources,
          confidence: event.confidence,
        },
      }),
    });

    const result = await response.json();
    if (result.errors) {
      console.error('Error publishing event:', result.errors);
    } else {
      console.log('✅ Published event:', result.data.createEvent);
    }
  } catch (error) {
    console.error('Failed to publish event:', error);
  }
}

async function fetchAndProcessEvents() {
  console.log('🔍 Scanning for new events...');

  // In production, this would:
  // 1. Fetch from multiple news APIs
  // 2. Run NLP analysis
  // 3. Cross-reference sources
  // 4. Calculate confidence scores

  // For demo, use mock data
  const mockEvent = MOCK_NEWS_SOURCES[
    Math.floor(Math.random() * MOCK_NEWS_SOURCES.length)
  ];

  const event: Event = {
    id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title: mockEvent.title,
    summary: mockEvent.summary,
    sources: mockEvent.sources,
    confidence: calculateConfidence(mockEvent.sources),
  };

  await publishEvent(event);
}

// Start polling
console.log('🤖 AI Worker started');
console.log(`📡 GraphQL endpoint: ${GRAPHQL_URL}`);
console.log(`⏱️  Poll interval: ${POLL_INTERVAL}ms`);

// Publish initial events
setTimeout(() => {
  fetchAndProcessEvents();
  fetchAndProcessEvents();
  fetchAndProcessEvents();
}, 2000);

// Poll for new events
setInterval(fetchAndProcessEvents, POLL_INTERVAL);

