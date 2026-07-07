import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import SplashScreen from "./components/SplashScreen";
import Welcome from "./pages/Welcome";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import ServerDown from "./pages/ServerDown";
import { API_URL } from "./services/api";
import "./App.css";

function getSavedPatient() {
  const saved = localStorage.getItem("skintelli_patient");
  const loggedIn = localStorage.getItem("skintelli_logged_in") === "true";

  if (!saved || !loggedIn) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    localStorage.removeItem("skintelli_patient");
    localStorage.removeItem("skintelli_logged_in");
    return null;
  }
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [patient, setPatient] = useState(() => getSavedPatient());
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("skintelli_logged_in") === "true";
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("skintelli_theme") || "light";
  });

  const [backendAvailable, setBackendAvailable] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3200);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("skintelli_theme", theme);
  }, [theme]);

  const checkBackend = useCallback(async () => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(`${API_URL}/docs`, { signal: controller.signal });
      clearTimeout(timer);

      setBackendAvailable(res.ok);
    } catch (error) {
      setBackendAvailable(false);
    }
  }, []);

  useEffect(() => {
    checkBackend();
  }, [checkBackend]);

  const handleSignupSuccess = () => {
    setPatient(null);
    setIsLoggedIn(false);

    localStorage.removeItem("skintelli_patient");
    localStorage.removeItem("skintelli_logged_in");
  };

  const handleLoginSuccess = (patientData) => {
    setPatient(patientData);
    setIsLoggedIn(true);

    localStorage.setItem("skintelli_logged_in", "true");
    localStorage.setItem("skintelli_patient", JSON.stringify(patientData));
  };

  const handleLogout = () => {
    setPatient(null);
    setIsLoggedIn(false);

    localStorage.removeItem("skintelli_patient");
    localStorage.removeItem("skintelli_logged_in");
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  if (!backendAvailable) {
    return <ServerDown onRetry={checkBackend} />;
  }

  return (
    <div className="appShell">
      <div className="bgDecor decorOne"></div>
      <div className="bgDecor decorTwo"></div>
      <div className="bgDecor decorThree"></div>
      <div className="bgGrid"></div>

      <Navbar
        patient={isLoggedIn ? patient : null}
        onLogout={handleLogout}
        theme={theme}
        setTheme={setTheme}
      />

      <Routes>
        <Route
          path="/"
          element={<Welcome patient={isLoggedIn ? patient : null} />}
        />

        <Route
          path="/signup"
          element={<Signup onSignupSuccess={handleSignupSuccess} />}
        />

        <Route
          path="/login"
          element={<Login setPatient={handleLoginSuccess} />}
        />

        <Route
          path="/dashboard"
          element={
            isLoggedIn && patient ? (
              <Dashboard patient={patient} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/history"
          element={
            isLoggedIn && patient ? (
              <History patient={patient} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>

      <footer className="footer">
        <p>Skintelli - AI Based Skin Disease Detection System</p>
        <p>
          Educational screening support only. Consult a dermatologist for
          diagnosis.
        </p>
      </footer>
    </div>
  );
}

export default App;
