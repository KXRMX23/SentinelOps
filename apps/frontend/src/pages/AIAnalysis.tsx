import { useEffect, useState } from "react";
import {
  getIncidents,
  type Incident,
} from "../services/incident.service";
import {
  analyzeIncidentWithAI,
  type AIIncidentAnalysis,
} from "../services/ai-analysis.service";
import "./AIAnalysis.css";

const ANALYSIS_WINDOWS = [15, 30, 60, 120];

export default function AIAnalysis() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState("");
  const [minutes, setMinutes] = useState(15);
  const [analysis, setAnalysis] = useState<AIIncidentAnalysis | null>(null);
  const [investigationId, setInvestigationId] = useState("");
  const [loadingIncidents, setLoadingIncidents] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadIncidents() {
      try {
        const data = await getIncidents();

        if (active) {
          setIncidents(data);

          if (data.length > 0) {
            setSelectedIncidentId(data[0].id);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load incidents.",
          );
        }
      } finally {
        if (active) {
          setLoadingIncidents(false);
        }
      }
    }

    void loadIncidents();

    return () => {
      active = false;
    };
  }, []);

  const selectedIncident = incidents.find(
    (incident) => incident.id === selectedIncidentId,
  );

  async function handleAnalyze() {
    if (!selectedIncidentId || analyzing) return;

    setAnalyzing(true);
    setError("");
    setAnalysis(null);
    setInvestigationId("");

    try {
      const result = await analyzeIncidentWithAI({
        incidentId: selectedIncidentId,
        minutes,
      });

      setAnalysis(result.aiAnalysis);
      setInvestigationId(result.investigationId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI analysis failed. Please try again.",
      );
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="ai-analysis-page">
      <header className="ai-analysis-header">
        <div>
          <span className="ai-eyebrow">INTELLIGENCE CENTER</span>
          <h1>AI Analysis</h1>
          <p>
            Investigate incidents using local AI and monitoring evidence.
          </p>
        </div>
      </header>

      <section className="ai-analysis-config">
        <div className="ai-section-heading">
          <h2>Incident Analysis</h2>
          <p>Select an incident and configure its evidence window.</p>
        </div>

        <div className="ai-config-grid">
          <label>
            <span>Select Incident</span>
            <select
              value={selectedIncidentId}
              onChange={(event) => {
                setSelectedIncidentId(event.target.value);
                setAnalysis(null);
                setInvestigationId("");
                setError("");
              }}
              disabled={loadingIncidents || incidents.length === 0 || analyzing}
            >
              <option value="">
                {loadingIncidents
                  ? "Loading incidents..."
                  : "Select an incident"}
              </option>

              {incidents.map((incident) => (
                <option key={incident.id} value={incident.id}>
                  {incident.title} — {incident.severity}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Evidence Window</span>
            <select
              value={minutes}
              onChange={(event) => {
                setMinutes(Number(event.target.value));
                setAnalysis(null);
                setInvestigationId("");
              }}
              disabled={analyzing}
            >
              {ANALYSIS_WINDOWS.map((window) => (
                <option key={window} value={window}>
                  Last {window} minutes
                </option>
              ))}
            </select>
          </label>
        </div>

        {selectedIncident && (
          <div className="ai-selected-incident">
            <div>
              <span>SELECTED INCIDENT</span>
              <strong>{selectedIncident.title}</strong>
              <p>{selectedIncident.description || "No description provided."}</p>
            </div>

            <div className="ai-incident-meta">
              <span className={`ai-severity ${selectedIncident.severity.toLowerCase()}`}>
                {selectedIncident.severity}
              </span>
              <span className="ai-status">{selectedIncident.status}</span>
            </div>
          </div>
        )}

        {!loadingIncidents && incidents.length === 0 && (
          <p className="ai-empty-message">
            No incidents are available for analysis.
          </p>
        )}

        <button
          className="ai-run-button"
          onClick={handleAnalyze}
          disabled={!selectedIncidentId || analyzing || loadingIncidents}
        >
          {analyzing ? "Analyzing incident..." : "Run AI Analysis"}
        </button>

        {analyzing && (
          <p className="ai-loading-message">
            Local AI is analyzing incident and monitoring evidence.
            This may take up to two minutes.
          </p>
        )}

        {error && (
          <div className="ai-error-message" role="alert">
            {error}
          </div>
        )}
      </section>

      {analysis && (
        <section className="ai-results">
          <div className="ai-results-heading">
            <div>
              <span className="ai-eyebrow">ANALYSIS COMPLETE</span>
              <h2>AI Investigation Findings</h2>
            </div>
            <span className="ai-investigation-id">
              Investigation: {investigationId}
            </span>
          </div>

          <div className="ai-confidence-card">
            <span>AI CONFIDENCE</span>
            <strong>{analysis.confidence}%</strong>
            <div className="ai-confidence-track">
              <div
                className="ai-confidence-fill"
                style={{ width: `${analysis.confidence}%` }}
              />
            </div>
          </div>

          <div className="ai-result-card">
            <h3>Incident Summary</h3>
            <p>{analysis.summary}</p>
          </div>

          <div className="ai-result-card">
            <h3>Root Cause Assessment</h3>
            <p>{analysis.rootCause}</p>
          </div>

          <div className="ai-result-card">
            <h3>Supporting Evidence</h3>
            {analysis.supportingEvidence.length > 0 ? (
              <ul>
                {analysis.supportingEvidence.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>No supporting evidence was returned.</p>
            )}
          </div>

          <div className="ai-result-card">
            <h3>Recommendations</h3>
            {analysis.recommendations.length > 0 ? (
              <ul>
                {analysis.recommendations.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>No recommendations were returned.</p>
            )}
          </div>

          <div className="ai-result-card ai-limitations-card">
            <h3>Analysis Limitations</h3>
            {analysis.limitations.length > 0 ? (
              <ul>
                {analysis.limitations.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>No limitations were reported.</p>
            )}
          </div>

          <p className="ai-safety-note">
            AI findings are advisory. Verify evidence before taking action.
            Recovery actions are not executed or authorized by this analysis.
          </p>
        </section>
      )}
    </div>
  );
}