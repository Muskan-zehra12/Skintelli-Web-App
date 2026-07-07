import React from "react";
import { API_URL } from "../services/api";

export default function ServerDown({ onRetry }) {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 18,
      padding: 24,
      textAlign: "center"
    }}>
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Server Not Reachable</h1>
      <p style={{ maxWidth: 640, color: "#475569" }}>
        The local backend server at <strong>{API_URL}</strong> is not responding.
        Please ensure the backend is running. You can start it from the
        project&apos;s `backend` folder or try the button below to retry.
      </p>

      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        <button
          className="primaryBtn"
          onClick={onRetry}
          style={{ padding: "12px 18px" }}
        >
          Retry
        </button>

        <a
          className="ghostBtn"
          href={`${API_URL}/docs`}
          target="_blank"
          rel="noreferrer"
          style={{ padding: "12px 18px", display: "inline-flex", alignItems: "center" }}
        >
          Open API Docs
        </a>
      </div>
    </div>
  );
}
