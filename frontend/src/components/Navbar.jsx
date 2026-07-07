import { Link, NavLink, useNavigate } from "react-router-dom";
import Logo from "./Logo";

function Navbar({ patient, onLogout, theme, setTheme }) {
  const navigate = useNavigate();

  const logout = () => {
    onLogout?.();
    navigate("/");
  };

  return (
    <nav className="topbar">
      <Link to="/" className="logoLink">
        <Logo />
      </Link>

      <div className="navMenu">
        <NavLink to="/">Home</NavLink>

        {patient && (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/history">History</NavLink>
          </>
        )}
      </div>

      <div className="topActions">
        <button
          className="themeBtn"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          title="Change theme"
        >
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>

        {patient ? (
          <div className="patientActions">
            <div className="patientPill">
              <span className="onlineDot"></span>
              <span>{patient.full_name}</span>
            </div>

            <button
              type="button"
              className="ghostBtn patientActionBtn"
              onClick={() => navigate("/dashboard")}
            >
              Dashboard
            </button>

            <button
              type="button"
              className="ghostBtn patientActionBtn"
              onClick={() => navigate("/history")}
            >
              My History
            </button>

            <button
              type="button"
              className="logoutBtn patientActionBtn"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <button className="ghostBtn" onClick={() => navigate("/login")}>
              Login
            </button>

            <button className="primarySmall" onClick={() => navigate("/signup")}>
              Sign Up
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
