import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { signupPatient } from "../services/api";

const emptySignup = {
  full_name: "",
  age: "",
  gender: "Female",
  email: "",
  phone: "",
  city: "Karachi",
  password: "",
};

const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const phoneRegex = /^\+?\d{10,15}$/;

function cleanPhone(phone) {
  return phone.replace(/[\s\-()]/g, "");
}

function validatePassword(password) {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Z]/.test(password)) return "Password must include one capital letter.";
  if (!/[a-z]/.test(password)) return "Password must include one small letter.";
  if (!/\d/.test(password)) return "Password must include one number.";
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must include one special character, for example @, #, or !.";
  }
  return "";
}

function validateSignupForm(form) {
  const errors = {};
  const age = Number(form.age);
  const phone = cleanPhone(form.phone.trim());

  if (form.full_name.trim().length < 2) {
    errors.full_name = "Full name must be at least 2 characters.";
  }

  if (!form.email.trim()) {
    errors.email = "Email is required.";
  } else if (!emailRegex.test(form.email.trim())) {
    errors.email = "Enter a valid email address, for example patient@gmail.com.";
  }

  if (!form.age) {
    errors.age = "Age is required.";
  } else if (!Number.isInteger(age) || age < 1 || age > 120) {
    errors.age = "Age must be between 1 and 120.";
  }

  if (!form.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!phoneRegex.test(phone)) {
    errors.phone =
      "Enter a valid phone number, for example 03001234567 or +923001234567.";
  }

  const passwordError = validatePassword(form.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  return errors;
}

function FieldError({ message }) {
  return message ? <small className="fieldError">{message}</small> : null;
}

function Signup({ onSignupSuccess }) {
  const [signupForm, setSignupForm] = useState(emptySignup);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    const updatedForm = { ...signupForm, [name]: value };
    setSignupForm(updatedForm);

    if (fieldErrors[name]) {
      const updatedErrors = validateSignupForm(updatedForm);
      setFieldErrors(updatedErrors);
    }
  };

  const submitSignup = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const errors = validateSignupForm(signupForm);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setError("Please fix the highlighted form errors.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...signupForm,
        full_name: signupForm.full_name.trim(),
        email: signupForm.email.trim().toLowerCase(),
        phone: cleanPhone(signupForm.phone.trim()),
        city: signupForm.city.trim(),
        age: Number(signupForm.age),
      };

      await signupPatient(payload);

      // Signup ke baad user auto-login nahi hoga.
      if (onSignupSuccess) {
        onSignupSuccess();
      }

      localStorage.removeItem("skintelli_patient");
      localStorage.removeItem("skintelli_logged_in");
      sessionStorage.removeItem("skintelli_patient");
      sessionStorage.removeItem("skintelli_logged_in");

      setSignupForm(emptySignup);
      setMessage("Account created successfully. Please login to continue.");

      // HARD REDIRECT FIX:
      // Isse React ki old state reset hogi aur direct login page khulega.
      setTimeout(() => {
        window.location.replace("/login");
      }, 800);
    } catch (err) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="authPage">
      <section className="authSplit">
        <div className="authInfo">
          <Logo />
          <h1>Create Patient Profile</h1>
          <p>
            Register patient details to enable secure screening history and
            better AI explanation context.
          </p>

          <div className="authInfoList">
            <span>✓ Strong password validation</span>
            <span>✓ Email and phone verification rules</span>
            <span>✓ Login required after account creation</span>
          </div>
        </div>

        <div className="authCard wideAuth premiumCard">
          <span className="eyebrow">Registration</span>
          <h1>New Patient Signup</h1>
          <p className="subText">Enter patient details to create account.</p>

          {message && <div className="alert success">{message}</div>}
          {error && <div className="alert error">{error}</div>}

          <form className="formGrid" onSubmit={submitSignup} noValidate>
            <div className="fieldGroup">
              <input
                className={fieldErrors.full_name ? "inputError" : ""}
                name="full_name"
                placeholder="Full Name"
                value={signupForm.full_name}
                onChange={handleSignupChange}
              />
              <FieldError message={fieldErrors.full_name} />
            </div>

            <div className="fieldGroup">
              <input
                className={fieldErrors.age ? "inputError" : ""}
                name="age"
                type="number"
                min="1"
                max="120"
                placeholder="Age"
                value={signupForm.age}
                onChange={handleSignupChange}
              />
              <FieldError message={fieldErrors.age} />
            </div>

            <div className="fieldGroup">
              <select
                name="gender"
                value={signupForm.gender}
                onChange={handleSignupChange}
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </div>

            <div className="fieldGroup">
              <input
                className={fieldErrors.email ? "inputError" : ""}
                name="email"
                type="email"
                placeholder="Email"
                value={signupForm.email}
                onChange={handleSignupChange}
              />
              <FieldError message={fieldErrors.email} />
            </div>

            <div className="fieldGroup">
              <input
                className={fieldErrors.phone ? "inputError" : ""}
                name="phone"
                type="tel"
                placeholder="Phone e.g. 03001234567"
                value={signupForm.phone}
                onChange={handleSignupChange}
              />
              <FieldError message={fieldErrors.phone} />
            </div>

            <div className="fieldGroup">
              <input
                name="city"
                placeholder="City"
                value={signupForm.city}
                onChange={handleSignupChange}
              />
            </div>

            <div className="fieldGroup fullInput">
              <input
                className={fieldErrors.password ? "inputError" : ""}
                name="password"
                type="password"
                placeholder="Password e.g. Skintelli@123"
                value={signupForm.password}
                onChange={handleSignupChange}
              />
              <small className="fieldHint">
                Password must contain 8+ characters, capital letter, small
                letter, number, and special character.
              </small>
              <FieldError message={fieldErrors.password} />
            </div>

            <button className="primaryBtn fullInput" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <button className="textBtn" onClick={() => navigate("/login")}>
            Already registered? Login here
          </button>
        </div>
      </section>
    </main>
  );
}

export default Signup;