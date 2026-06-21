import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, User, Lock, Shield } from "lucide-react";
import "./Login.css";

const LoginAdmin = () => {
  const navigate = useNavigate();
  const [captcha, setCaptcha] = useState("");
  const [inputCaptcha, setInputCaptcha] = useState("");
  const [adminName, setAdminName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Generate random captcha on component load
  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    setCaptcha(result);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (inputCaptcha !== captcha) {
      setError("Captcha does not match. Please try again.");
      generateCaptcha();
      setInputCaptcha("");
      return;
    }

    if (!adminName || !password) {
      setError("Admin name and password are required.");
      return;
    }

    setLoading(true);
    try {
      // Accept and save the provided admin credentials
      localStorage.setItem('auth:admin', JSON.stringify({
        username: adminName,
        displayName: adminName,
        role: 'admin'
      }));
      alert("Admin login successful! Redirecting to admin dashboard...");
      navigate("/admin-dashboard");
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container d-flex align-items-center justify-content-center">
      <div className="login-card p-4 rounded shadow-lg">
        <h2 className="login-title text-center mb-4">
          <LogIn className="me-2 animate-icon" /> Admin Login
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group mb-3">
            <label className="form-label">
              <User className="me-1" /> Admin Name
            </label>
            <input
              type="text"
              className="form-control input-dark"
              placeholder="Enter admin name"
              required
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
            />
          </div>

          <div className="form-group mb-3">
            <label className="form-label">
              <Lock className="me-1" /> Password
            </label>
            <input
              type="password"
              className="form-control input-dark"
              placeholder="Enter password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-group mb-2">
            <label className="form-label">
              <Shield className="me-1" /> Captcha
            </label>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div className="captcha-box px-3 py-2 rounded bg-dark text-warning fw-bold">
                {captcha}
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-light ms-2"
                onClick={generateCaptcha}
              >
                Refresh
              </button>
            </div>
            <input
              type="text"
              className="form-control input-dark"
              placeholder="Enter captcha text"
              value={inputCaptcha}
              onChange={(e) => setInputCaptcha(e.target.value)}
              required
            />
          </div>

          {error && <div className="alert alert-danger text-center">{error}</div>}

          <button type="submit" className="btn btn-warning w-100 login-btn mt-3" disabled={loading}>
            {loading ? "Logging In..." : "Login"}
          </button>
        </form>

        <p className="text-center mt-3 text-light">
          Not an admin?{" "}
          <Link to="/login" className="signup-link">
            User Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginAdmin;
