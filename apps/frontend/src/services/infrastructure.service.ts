import { authenticatedFetch } from "./api.service";

export type ContainerStatus =
  | "running"
  | "exited"
  | "paused"
  | "restarting"
  | "created"
  | "dead"
  | "removing"
  | "unavailable";

export type ContainerHealth =
  | "healthy"
  | "unhealthy"
  | "starting"
  | "unavailable";

export interface InfrastructureContainer {
  ID?: string;
  Name: string;
  status: ContainerStatus;
  running: boolean;
  health: ContainerHealth;
  CPUPerc?: string;
  MemUsage?: string;
  MemPerc?: string;
  NetIO?: string;
  BlockIO?: string;
  PIDs?: string;
}

interface InfrastructureResponse {
  timestamp: string;
  count: number;
  partial: boolean;
  missingContainers: string[];
  containers: InfrastructureContainer[];
}

export async function getInfrastructureStats(): Promise<InfrastructureResponse> {
  const response = await authenticatedFetch("/infrastructure");
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ?? "Unable to load infrastructure statistics.",
    );
  }

  return result as InfrastructureResponse;
}