import { API_URL } from "../services/api";

function safeJson(value) {
  if (!value) return {};
  if (typeof value === "object") return value;

  try {
    return JSON.parse(value);
  } catch (error) {
    return {};
  }
}

function HistoryDetailModal({ item, onClose, onDelete }) {
  if (!item) return null;

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleString();
    } catch (error) {
      return dateStr;
    }
  };

  const explanation = safeJson(item.ai_explanation);
  const top5 = item.top5 || explanation.top5 || [];
  const confidencePercent =
    Number.isFinite(Number(item.confidence))
      ? (Number(item.confidence) * 100).toFixed(2)
      : "0.00";

  return (
    <div className="modalOverlay historyDetailOverlay" onClick={onClose}>
      <div className="modalContent historyPrintArea" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h2>Screening Detail</h2>
          <button className="closeBtn printHide" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modalBody">
          <div className="detailGrid">
            <div className="detailImageArea">
              <div className="detailLabel">Original Image</div>
              <img
                src={`${API_URL}${item.image_url}`}
                alt={item.disease_name}
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/400?text=Image+Not+Found";
                }}
              />

              {item.heatmap_url && (
                <div style={{ marginTop: "20px" }}>
                  <div className="detailLabel">AI Heatmap (Explainable AI)</div>
                  <img
                    src={`${API_URL}${item.heatmap_url}`}
                    alt="AI Heatmap"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>

            <div className="detailInfoArea">
              <div className="detailLabel">Predicted Disease</div>
              <div className="detailValue" style={{ color: "var(--primary)", fontSize: "24px" }}>
                {item.disease_name || item.predicted_class || "AI Prediction"}
              </div>

              <div className="formGrid">
                <div>
                  <div className="detailLabel">Confidence</div>
                  <div className="detailValue">{confidencePercent}%</div>
                </div>
                <div>
                  <div className="detailLabel">Risk Level</div>
                  <div
                    className="riskBox"
                    style={{
                      background:
                        explanation.risk_level === "High"
                          ? "rgba(225, 29, 72, 0.1)"
                          : explanation.risk_level === "Medium"
                            ? "rgba(245, 158, 11, 0.1)"
                            : "rgba(16, 185, 129, 0.1)",
                      color:
                        explanation.risk_level === "High"
                          ? "var(--danger)"
                          : explanation.risk_level === "Medium"
                            ? "#92400e"
                            : "#047857",
                      marginBottom: "20px",
                    }}
                  >
                    {explanation.risk_level || "N/A"}
                  </div>
                </div>
              </div>

              <div className="detailLabel">Screening Date</div>
              <div className="detailValue">{formatDate(item.created_at)}</div>

              {item.symptoms && (
                <>
                  <div className="detailLabel">Symptoms Provided</div>
                  <div className="detailValue" style={{ fontSize: "15px", fontWeight: "normal" }}>
                    {item.symptoms}
                  </div>
                </>
              )}

              <div className="aiBox" style={{ background: "rgba(6, 182, 212, 0.05)", marginTop: "20px" }}>
                <div className="aiTitle">
                  <h3>AI Explanation</h3>
                  <span>Gemini</span>
                </div>
                <p>{explanation.explanation || "No explanation available."}</p>

                {top5.length > 0 && (
                  <>
                    <h4>Alternative Possibilities</h4>
                    <ul>
                      {top5.map((entry, idx) => (
                        <li key={idx}>
                          {entry.class || entry.disease || entry.label || `Option ${idx + 1}`}
                          {entry.confidence != null && (
                            <span style={{ marginLeft: "8px", color: "var(--muted)" }}>
                              {((Number(entry.confidence) || 0) * 100).toFixed(2)}%
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {explanation.tips && explanation.tips.length > 0 && (
                  <>
                    <h4>Patient Care Tips</h4>
                    <ul>
                      {explanation.tips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </>
                )}

                <div className="disclaimer">
                  {explanation.medical_disclaimer || "Educational screening support only."}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modalFooter printHide">
          <button type="button" className="ghostBtn" onClick={() => window.print()}>
            Print / Save PDF
          </button>
          <button type="button" className="dangerBtn" onClick={() => onDelete(item)}>
            Delete Record
          </button>
          <button type="button" className="primaryBtn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default HistoryDetailModal;
