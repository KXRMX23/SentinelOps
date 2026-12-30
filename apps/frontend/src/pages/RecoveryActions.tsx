import { useCallback, useEffect, useState } from "react";
import {
  decideRecoveryAction,
  getPendingRecoveryActions,
  type PendingRecoveryAction,
  type RecoveryDecision,
} from "../services/recovery.service";
import "./RecoveryActions.css";

function RecoveryActions() {
  const [actions, setActions] = useState<PendingRecoveryAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [reason, setReason] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const loadActions = useCallback(async () => {
    try {
      setError(null);
      const response = await getPendingRecoveryActions();
      setActions(response.pendingActions);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load pending recovery actions.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadActions();
  }, [loadActions]);

  const handleDecision = async (
    actionId: string,
    decision: RecoveryDecision,
  ) => {
    const actionReason = reason[actionId]?.trim();

    try {
      setProcessingId(actionId);
      setError(null);
      setNotice(null);

      const response = await decideRecoveryAction(
        actionId,
        decision,
        actionReason || undefined,
      );

      setNotice(response.message);
      setActions((current) =>
        current.filter((action) => action.id !== actionId),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update the recovery decision.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <section className="recovery-page">
      <div className="recovery-header">
        <div>
          <p className="recovery-eyebrow">INCIDENT RESPONSE</p>
          <h1>Recovery Actions</h1>
          <p className="recovery-subtitle">
            Review and manage recovery actions awaiting approval.
          </p>
        </div>

        <button
          className="recovery-refresh"
          onClick={() => void loadActions()}
          disabled={loading || processingId !== null}
        >
          Refresh
        </button>
      </div>

      <div className="recovery-summary">
        <div className="recovery-summary-card">
          <span>Pending approvals</span>
          <strong>{actions.length}</strong>
        </div>
        <div className="recovery-summary-card">
          <span>Approval mode</span>
          <strong>Manual</strong>
        </div>
      </div>

      {notice && <div className="recovery-notice">{notice}</div>}
      {error && <div className="recovery-error">{error}</div>}

      {loading ? (
        <div className="recovery-empty">Loading recovery actions...</div>
      ) : error && actions.length === 0 ? (
        <div className="recovery-empty">
          Unable to retrieve recovery actions.
        </div>
      ) : actions.length === 0 ? (
        <div className="recovery-empty">
          <h3>No pending recovery actions</h3>
          <p>There are currently no actions awaiting your approval.</p>
        </div>
      ) : (
        <div className="recovery-list">
          {actions.map((action) => (
            <article className="recovery-card" key={action.id}>
              <div className="recovery-card-header">
                <div>
                  <span className="recovery-type">{action.actionType}</span>
                  <h3>{action.description}</h3>
                </div>
                <span className="recovery-status">{action.status}</span>
              </div>

              <div className="recovery-metadata">
                <span>
                  Incident: <strong>{action.incidentId}</strong>
                </span>
                <span>
                  Created:{" "}
                  <strong>
                    {new Date(action.createdAt).toLocaleString()}
                  </strong>
                </span>
              </div>

              <label htmlFor={`reason-${action.id}`}>
                Decision reason (optional)
              </label>
              <textarea
                id={`reason-${action.id}`}
                value={reason[action.id] ?? ""}
                onChange={(event) =>
                  setReason((current) => ({
                    ...current,
                    [action.id]: event.target.value,
                  }))
                }
                placeholder="Add a reason for your decision..."
                rows={2}
                disabled={processingId !== null}
              />

              <div className="recovery-actions">
                <button
                  className="recovery-approve"
                  onClick={() => void handleDecision(action.id, "APPROVE")}
                  disabled={processingId !== null}
                >
                  {processingId === action.id ? "Processing..." : "Approve"}
                </button>

                <button
                  className="recovery-reject"
                  onClick={() => void handleDecision(action.id, "REJECT")}
                  disabled={processingId !== null}
                >
                  {processingId === action.id ? "Processing..." : "Reject"}
                </button>
              </div>

              <p className="recovery-disclaimer">
                Approval records authorization only. It does not execute the
                recovery action.
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecoveryActions;