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

function HistoryCard({ item, onOpen }) {
  const explanation = safeJson(item.ai_explanation);
  const confidence = (Number(item.confidence || 0) * 100).toFixed(2);

  return (
    <button
      type="button"
      className="historyCard premiumCard historyCardButton"
      onClick={() => onOpen?.(item)}
    >
      <div className="historyImageWrap">
        {item.image_url ? (
          <img src={`${API_URL}${item.image_url}`} alt="History" />
        ) : (
          <div className="historyImageFallback">No Image</div>
        )}
      </div>

      <div className="historyInfo">
        <span className="historyBadge">{explanation.risk_level || "Screening"}</span>
        <h3>{item.disease_name || item.predicted_class || "AI Prediction"}</h3>

        <p>
          Confidence: <b>{confidence}%</b>
        </p>

        <p className="dateText">{item.created_at || "Saved record"}</p>

        {item.symptoms && (
          <p className="symptomText">Symptoms: {item.symptoms}</p>
        )}
      </div>
    </button>
  );
}

export default HistoryCard;
