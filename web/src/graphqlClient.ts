const ENDPOINT = import.meta.env.VITE_LINERA_GRAPHQL_URL || 'http://localhost:4000/graphql';

type GraphQLResponse<T> = {
  data?: T;
  error?: string;
};

async function sendRequest<T>(
  payload: { query: string; variables?: Record<string, unknown> },
  attempt = 0
): Promise<GraphQLResponse<T>> {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const message = `GraphQL responded with ${res.status}`;
      if (attempt === 0) {
        return sendRequest<T>(payload, attempt + 1);
      }
      return { error: message };
    }

    const json = await res.json();

    if (json.errors?.length) {
      return { error: json.errors[0].message || 'GraphQL error' };
    }

    return { data: json.data as T };
  } catch (error) {
    if (attempt === 0) {
      return sendRequest<T>(payload, attempt + 1);
    }
    return { error: 'Failed to fetch — backend unreachable' };
  }
}

export function query<T = unknown>(q: string, variables: Record<string, unknown> = {}) {
  return sendRequest<T>({ query: q, variables });
}

export function mutation<T = unknown>(m: string, variables: Record<string, unknown> = {}) {
  return sendRequest<T>({ query: m, variables });
}

