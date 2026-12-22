const LOKI_URL = process.env.LOKI_URL || "http://localhost:3100";

export interface LokiLogEntry {
  timestamp: string;
  line: string;
  labels: Record<string, string>;
}

interface LokiQueryResponse {
  status: string;
  data?: {
    resultType: string;
    result: Array<{
      stream: Record<string, string>;
      values: [string, string][];
    }>;
  };
}

interface LokiQueryOptions {
  start: number;
  end: number;
  limit?: number;
  query?: string;
}

export async function queryLoki({
  start,
  end,
  limit = 100,
  query = '{job="sentinelops-monitored-app"}',
}: LokiQueryOptions): Promise<LokiLogEntry[]> {
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) {
    throw new Error("Invalid Loki query time range");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
    throw new Error("Loki query limit must be between 1 and 1000");
  }

  const params = new URLSearchParams({
    query,
    start: String(start),
    end: String(end),
    limit: String(limit),
    direction: "backward",
  });

  const response = await fetch(
    `${LOKI_URL}/loki/api/v1/query_range?${params.toString()}`,
    { signal: AbortSignal.timeout(10000) },
  );

  if (!response.ok) {
    throw new Error(`Loki query failed with status ${response.status}`);
  }

  const payload = (await response.json()) as LokiQueryResponse;

  if (payload.status !== "success" || !payload.data) {
    throw new Error("Loki returned an invalid query response");
  }

  return payload.data.result.flatMap((stream) =>
    stream.values.map(([timestamp, line]) => ({
      timestamp,
      line,
      labels: stream.stream,
    })),
  );
}