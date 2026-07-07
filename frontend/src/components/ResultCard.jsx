import { API_URL } from "../services/api";

function ResultCard({ result, loading }) {
  if (loading) {
    return (
      <div className="resultPanel premiumCard">
        <div className="sectionTitleRow">
          <div>
            <span className="eyebrow">AI Output</span>
            <h2>Prediction Result</h2>
          </div>
          <span className="statusChip">Processing</span>
        </div>

        <div className="emptyState">
          <div className="aiLoader">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <h3>AI is analyzing your image</h3>
          <p>Please wait while Skintelli prepares prediction and explanation.</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="resultPanel premiumCard">
        <div className="sectionTitleRow">
          <div>
            <span className="eyebrow">AI Output</span>
            <h2>Prediction Result</h2>
          </div>
          <span className="statusChip mutedChip">Waiting</span>
        </div>

        <div className="emptyState">
          <div className="scanIllustration">
            <div className="scanRing"></div>
            <div className="scanLine"></div>
          </div>
          <h3>No result yet</h3>
          <p>Upload or capture an image, then click Analyze Image.</p>
        </div>
      </div>
    );
  }

  const confidencePercent = (Number(result.confidence || 0) * 100).toFixed(2);
  const riskLevel = result.ai_explanation?.risk_level || "N/A";

  return (
    <div className="resultPanel premiumCard resultReveal">
      <div className="sectionTitleRow">
        <div>
          <span className="eyebrow">AI Output</span>
          <h2>Prediction Result</h2>
        </div>

        <span className="statusChip successChip">Completed</span>
      </div>

      <div className="resultHero">
        <div>
          <span className="resultTag">Predicted Disease</span>
          <h1>{result.disease_name || result.predicted_class}</h1>
          <p className="resultNote">
            AI screening result based on the uploaded skin image.
          </p>
        </div>

        <div className="scoreBadge">
          <span>{confidencePercent}%</span>
          <small>Confidence</small>
        </div>
      </div>

      <div className="confidenceCard">
        <div className="confidenceHeader">
          <span>Confidence Score</span>
          <b>{confidencePercent}%</b>
        </div>

        <div className="bar">
          <div className="barFill" style={{ width: `${confidencePercent}%` }}></div>
        </div>
      </div>

      {result.image_url && (
        <div className="resultImageWrap">
          <img
            className="resultImage"
            src={`${API_URL}${result.image_url}`}
            alt="Uploaded result"
          />
        </div>
      )}

      <div className="aiBox">
        <div className="aiTitle">
          <div>
            <span className="eyebrow">Explanation</span>
            <h3>Gemini AI Explanation</h3>
          </div>

          <span>
            {result.ai_explanation?.source === "gemini"
              ? "Gemini AI"
              : "Default Tips"}
          </span>
        </div>

        <div className="riskBox">
          <span>Risk Level</span>
          <b>{riskLevel}</b>
        </div>

        <p>{result.ai_explanation?.explanation}</p>

        <h4>Patient Tips</h4>
        <ul>
          {result.ai_explanation?.tips?.map((tip, index) => (
            <li key={index}>{tip}</li>
          ))}
        </ul>

        <h4>Doctor Advice</h4>
        <p>{result.ai_explanation?.doctor_advice}</p>

        <div className="disclaimer">
          {result.ai_explanation?.medical_disclaimer || result.medical_disclaimer}
        </div>
      </div>

      <div className="topFive">
        <div className="sectionTitleRow smallTitleRow">
          <h3>Top 5 Predictions</h3>
        </div>

        {result.top5?.map((item, index) => {
          const percent = (Number(item.confidence) * 100).toFixed(2);

          return (
            <div className="topItem" key={index}>
              <div className="topItemHead">
                <span>
                  {index + 1}. {item.class}
                </span>
                <b>{percent}%</b>
              </div>

              <div className="miniBar">
                <div style={{ width: `${percent}%` }}></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ResultCard;
