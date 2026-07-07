import { useNavigate } from "react-router-dom";
import Scanner from "../components/Scanner";

function Dashboard({ patient }) {
  const navigate = useNavigate();

  if (!patient) {
    return (
      <main className="authPage">
        <section className="authCard premiumCard">
          <h1>Login Required</h1>
          <p className="subText">Please login first to access patient dashboard.</p>
          <button className="primaryBtn" onClick={() => navigate("/login")}>
            Go to Login
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <section className="dashboardHeader">
        <div className="dashboardIntro">
          <span className="badge">Patient Dashboard</span>

          <h1>Hello, {patient.full_name}</h1>

          <p>
            Upload image or use live camera. Skintelli will generate AI
            prediction, Gemini explanation, patient tips, and save record.
          </p>

          <div className="quickStats">
            <div>
              <span>Model</span>
              <b>YOLO</b>
            </div>

            <div>
              <span>Classes</span>
              <b>8</b>
            </div>

            <div>
              <span>Explainable</span>
              <b>Gemini</b>
            </div>
          </div>
        </div>

        <div className="patientCard premiumCard">
          <div className="avatarCircle">
            {patient.full_name?.slice(0, 1)?.toUpperCase() || "P"}
          </div>

          <h3>{patient.full_name}</h3>
          <p><b>Email:</b> {patient.email}</p>
          <p><b>Age:</b> {patient.age || "N/A"}</p>
          <p><b>Gender:</b> {patient.gender || "N/A"}</p>
          <p><b>City:</b> {patient.city || "N/A"}</p>

          <button className="ghostBtn profileHistoryBtn" onClick={() => navigate("/history")}>
            View Full History
          </button>
        </div>
      </section>

      <Scanner patient={patient} />
    </main>
  );
}

export default Dashboard;
