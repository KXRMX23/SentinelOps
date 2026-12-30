import { authenticatedFetch } from "./api.service";

export type RecoveryDecision = "APPROVE" | "REJECT";

export interface PendingRecoveryAction {
  id: string;
  actionType: string;
  description: string;
  status: string;
  createdAt: string;
  incidentId: string;
  result: unknown;
}

interface PendingRecoveryResponse {
  count: number;
  pendingActions: PendingRecoveryAction[];
}

interface RecoveryDecisionResponse {
  message: string;
  recoveryAction: PendingRecoveryAction;
  auditLog: unknown;
  executionStarted: boolean;
}

async function handleResponse<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message ?? `Request failed (${response.status})`,
    );
  }

  return result as T;
}

export async function getPendingRecoveryActions(): Promise<PendingRecoveryResponse> {
  const response = await authenticatedFetch("/recovery-actions/pending");

  return handleResponse<PendingRecoveryResponse>(response);
}

export async function decideRecoveryAction(
  actionId: string,
  decision: RecoveryDecision,
  reason?: string,
): Promise<RecoveryDecisionResponse> {
  const response = await authenticatedFetch(
    `/recovery-actions/${actionId}/decision`,
    {
      method: "PATCH",
      body: JSON.stringify({
        decision,
        ...(reason ? { reason } : {}),
      }),
    },
  );

  return handleResponse<RecoveryDecisionResponse>(response);
}