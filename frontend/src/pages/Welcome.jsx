import { useNavigate } from "react-router-dom";

function Welcome({ patient }) {
  const navigate = useNavigate();

  return (
    <main className="welcome">
      <section className="heroSection">
        <div className="heroContent fadeUp">
          <span className="badge">AI Powered Medical Screening</span>

          <h1>
            Smart Skin Disease <span>Screening</span> with AI
          </h1>

          <p>
            Skintelli helps patients upload or capture a skin image, receive an
            AI prediction, get Gemini-based explanation, and save screening
            history in one professional web application.
          </p>

          <div className="welcomeButtons">
            <button className="primaryBtn" onClick={() => navigate("/signup")}>
              New Patient Signup
            </button>

            <button className="secondaryBtn" onClick={() => navigate("/login")}>
              Already Registered Login
            </button>
          </div>

          <div className="heroStats">
            <div>
              <b>8</b>
              <span>Skin Classes</span>
            </div>

            <div>
              <b>YOLO</b>
              <span>AI Model</span>
            </div>

            <div>
              <b>Gemini</b>
              <span>AI Explanation</span>
            </div>
          </div>
        </div>

        <div className="heroVisual fadeUp delayOne">
          <div className="floatingCard cardOne">
            <span>✓</span>
            Image Analyzed
          </div>

          <div className="floatingCard cardTwo">
            <span>AI</span>
            Smart Result
          </div>

          <div className="scannerDevice">
            <div className="deviceTop">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="skinPreview">
              <div className="mole"></div>
              <div className="scanBeam"></div>
            </div>

            <div className="deviceResult">
              <div>
                <small>Prediction</small>
                <b>AI Screening</b>
              </div>
              <span>98%</span>
            </div>
          </div>
        </div>
      </section>

      <section className="featuresSection fadeUp delayTwo">
        <div className="sectionIntro">
          <span className="eyebrow">Workflow</span>
          <h2>How Skintelli Works</h2>
          <p>Simple flow for patient-based AI skin screening.</p>
        </div>

        <div className="featureGrid">
          <div className="featureCard">
            <div className="featureIcon">👤</div>
            <h3>Patient Login</h3>
            <p>Patient creates profile or logs in to save screening records.</p>
          </div>

          <div className="featureCard">
            <div className="featureIcon">📷</div>
            <h3>Upload or Camera</h3>
            <p>Skin image can be uploaded or captured directly through camera.</p>
          </div>

          <div className="featureCard">
            <div className="featureIcon">🤖</div>
            <h3>AI Prediction</h3>
            <p>YOLO model predicts disease class with confidence score.</p>
          </div>

          <div className="featureCard">
            <div className="featureIcon">💬</div>
            <h3>Gemini Guidance</h3>
            <p>Gemini explains result in simple words with patient tips.</p>
          </div>
        </div>
      </section>

      <section
        className="fadeUp delayThree"
        style={{
          marginTop: "28px",
          padding: "30px",
          borderRadius: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "22px",
          background:
            "linear-gradient(135deg, rgba(7, 25, 45, 0.98), rgba(6, 58, 64, 0.96))",
          border: "1px solid rgba(103, 232, 249, 0.35)",
          boxShadow: "0 28px 88px rgba(0, 0, 0, 0.45)",
        }}
      >
        <div>
          <h2
            style={{
              color: "#ffffff",
              fontSize: "30px",
              fontWeight: "950",
              letterSpacing: "-0.04em",
              marginBottom: "12px",
            }}
          >
            Start a new patient screening
          </h2>

          <p
            style={{
              color: "#dbeafe",
              fontSize: "15px",
              fontWeight: "700",
              margin: 0,
            }}
          >
            This system supports early screening only. It is not a replacement
            for dermatologist diagnosis.
          </p>
        </div>

        <button
          className="primaryBtn"
          onClick={() => navigate(patient ? "/dashboard" : "/signup")}
        >
          Get Started
        </button>
      </section>
    </main>
  );
}

export default Welcome;