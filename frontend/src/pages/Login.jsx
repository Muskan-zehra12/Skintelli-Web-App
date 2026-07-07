import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { loginPatient } from "../services/api";

const emptyLogin = {
  identifier: "",
  password: "",
};

function getErrorMessage(err) {
  if (!err) {
    return "Login failed. Please try again.";
  }

  if (typeof err === "string") {
    return err;
  }

  if (typeof err.message === "string" && err.message !== "[object Object]") {
    return err.message;
  }

  if (typeof err.detail === "string") {
    return err.detail;
  }

  if (Array.isArray(err.detail)) {
    return err.detail
      .map((item) => item.msg || item.message || "Invalid input")
      .join(", ");
  }

  if (typeof err.detail === "object" && err.detail !== null) {
    return (
      err.detail.message ||
      err.detail.error ||
      "Invalid full name, email, phone, or password."
    );
  }

  return "Invalid full name, email, phone, or password.";
}

function Login({ setPatient }) {
  const [loginForm, setLoginForm] = useState(emptyLogin);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.signupSuccess) {
      setMessage(location.state.signupSuccess);
    }
  }, [location.state]);

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginForm({ ...loginForm, [name]: value });

    if (fieldErrors[name]) {
      setFieldErrors({ ...fieldErrors, [name]: "" });
    }
  };

  const validateLoginForm = () => {
    const errors = {};

    if (!loginForm.identifier.trim()) {
      errors.identifier = "Full name, email, or phone number is required.";
    }

    if (!loginForm.password) {
      errors.password = "Password is required.";
    }

    return errors;
  };

  const submitLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const errors = validateLoginForm();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setError("Please fix the highlighted form errors.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        identifier: loginForm.identifier.trim(),
        password: loginForm.password,
      };

      const data = await loginPatient(payload);

      setPatient(data.patient);

      setLoginForm(emptyLogin);
      setMessage("Login successful. Redirecting to dashboard...");

      setTimeout(() => {
        navigate("/dashboard", { replace: true });
      }, 700);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="authPage">
      <section className="authSplit loginSplit">
        <div className="authInfo">
          <Logo />
          <h1>Welcome Back</h1>
          <p>
            Login with full name, email, or phone to continue patient screening, view
            previous results, and save new AI predictions.
          </p>

          <div className="loginVisual">
            <div className="pulseCircle"></div>
            <span>Secure Patient Dashboard</span>
          </div>
        </div>

        <div className="authCard premiumCard">
          <span className="eyebrow">Patient Access</span>
          <h1>Patient Login</h1>
          <p className="subText">Enter your full name, email, or phone and password.</p>

          {message && <div className="alert success">{message}</div>}
          {error && <div className="alert error">{error}</div>}

          <form className="singleForm" onSubmit={submitLogin} noValidate>
            <div className="fieldGroup">
              <input
                className={fieldErrors.identifier ? "inputError" : ""}
                name="identifier"
                type="text"
                placeholder="Full Name, Email, or Phone"
                value={loginForm.identifier}
                onChange={handleLoginChange}
              />
              {fieldErrors.identifier && (
                <small className="fieldError">{fieldErrors.identifier}</small>
              )}
            </div>

            <div className="fieldGroup">
              <input
                className={fieldErrors.password ? "inputError" : ""}
                name="password"
                type="password"
                placeholder="Password"
                value={loginForm.password}
                onChange={handleLoginChange}
              />
              {fieldErrors.password && (
                <small className="fieldError">{fieldErrors.password}</small>
              )}
            </div>

            <button className="primaryBtn" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <button className="textBtn" onClick={() => navigate("/signup")}>
            New patient? Signup here
          </button>
        </div>
      </section>
    </main>
  );
}

export default Login;
