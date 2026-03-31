import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      if (isRegister) {
        await register(formData.name, formData.password, formData.email);
      } else {
        await login(formData.name, formData.password);
      }
      navigate("/");
    } catch (err) {
      setError(err.message || "Authentication failed");
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell panel">
        <section className="login-intro">
          <span className="status-badge success">Factory Mode</span>
          <h1>CNC Laser Control Suite</h1>
          <p>
            Professional workflow for design upload, toolpath validation, simulation, and machine execution.
          </p>
          <ul>
            <li>Real-time machine telemetry</li>
            <li>Job history and quality reports</li>
            <li>Operational safety controls</li>
          </ul>
        </section>

        <form className="login-card" onSubmit={onSubmit}>
          <h2>{isRegister ? "Create Operator Account" : "Sign In"}</h2>
          <p className="login-helper">{isRegister ? "Register a new operator profile" : "Use your operator credentials"}</p>

          <input
            placeholder="Operator Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          {isRegister && (
            <input
              type="email"
              placeholder="Email (optional)"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          )}

          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />

          {error && <div className="error-text">{error}</div>}

          <button type="submit" className="btn-primary">
            {isRegister ? "Create Account" : "Login"}
          </button>
          <button type="button" className="switch-btn" onClick={() => setIsRegister((v) => !v)}>
            {isRegister ? "Already have an account? Login" : "Need an account? Register"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
