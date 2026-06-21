import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, User, Lock, Shield } from "lucide-react";
import "./Login.css";

// Resolve API base URL dynamically with optional override
const API_BASE =
  process.env.REACT_APP_API_BASE_URL ||
  `${window.location.protocol === 'https:' ? 'https://' : 'http://'}${window.location.hostname}:8001`;

const LoginUser = ({ onLogin }) => {
  const navigate = useNavigate();
  const [captcha, setCaptcha] = useState("");
  const [userCaptcha, setUserCaptcha] = useState("");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Generate random captcha
  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let result = "";
    for (let i = 0; i < 5; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptcha(result);
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (userCaptcha.trim().toUpperCase() !== captcha) {
      setError("Captcha does not match!");
      generateCaptcha(); // refresh captcha
      return;
    }

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);
    try {
      // Timeout with AbortController to avoid hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const resp = await fetch(`${API_BASE}/api/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // Try to parse JSON safely
      const contentType = resp.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await resp.json() : {};

      if (!resp.ok) {
        const msg = data?.email || data?.password || data?.detail || `Login failed (${resp.status})`;
        setError(msg);
        generateCaptcha();
        return;
      }
      if (onLogin) onLogin({ email: data.email, name: data.name });
      alert("Login successful! Starting detection...");
      // Open backend detection stream in a new tab (optional)
      try {
        const detectUrl = `${API_BASE}/api/detect/`;
        window.open(detectUrl, '_blank');
      } catch (e) {
        // no-op if popup blocked
      }
      // Redirect to frontend detection page by default
      navigate("/start-detection");
    } catch (err) {
      if (err.name === 'AbortError') {
        setError("Request timed out. Please check your connection and try again.");
      } else {
        setError(`Cannot reach server at ${API_BASE}. Is the backend running?`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container d-flex align-items-center justify-content-center">
      <div className="login-card p-4 rounded shadow-lg">
        <h2 className="login-title text-center mb-4">
          <LogIn className="me-2 animate-icon" /> Login
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group mb-3">
            <label className="form-label">
              <User className="me-1" /> Email
            </label>
            <input type="email" className="form-control input-dark" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div className="form-group mb-3">
            <label className="form-label">
              <Lock className="me-1" /> Password
            </label>
            <input type="password" className="form-control input-dark" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <div className="form-group mb-2">
            <label className="form-label">
              <Shield className="me-1" /> Captcha
            </label>
            <div className="d-flex align-items-center mb-2">
              <span className="captcha-box me-2">
                {captcha}
              </span>
              <button
                type="button"
                onClick={generateCaptcha}
                className="btn btn-sm btn-outline-light"
              >
                ↻
              </button>
            </div>
            <input
              type="text"
              className="form-control input-dark"
              placeholder="Enter captcha"
              value={userCaptcha}
              onChange={(e) => setUserCaptcha(e.target.value)}
              required
            />
            {error && <p className="text-danger mt-2">{error}</p>}
          </div>

          <button type="submit" className="btn btn-warning w-100 login-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center mt-3 text-light">
          Don't have an account?{" "}
          <Link to="/signup" className="signup-link">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginUser;
