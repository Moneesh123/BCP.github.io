import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Phone, Lock } from "lucide-react";
import "./Login.css";

// Resolve API base URL dynamically with optional override
const API_BASE =
  process.env.REACT_APP_API_BASE_URL ||
  `${window.location.protocol === 'https:' ? 'https://' : 'http://'}${window.location.hostname}:8001`;

const SignupUser = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // ✅ Form Validation
  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Invalid email format";
    if (!/^\d{10}$/.test(formData.mobile))
      newErrors.mobile = "Mobile must be 10 digits";
    if (formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // ✅ Handle Signup Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/signup/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          mobile: formData.mobile,
          password: formData.password,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await response.json() : {};
      if (response.ok) {
        alert("✅ Signup successful! Redirecting to login...");
        navigate("/login-user"); // 🔹 Corrected path to LoginUser.js
      } else {
        setErrors(data || { general: `Signup failed (${response.status})` });
      }
    } catch (error) {
      setErrors({ general: `⚠️ Cannot reach server at ${API_BASE}. Please try again.` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container d-flex align-items-center justify-content-center">
      <div className="login-card p-4 rounded shadow-lg">
        <h2 className="login-title text-center mb-4">
          <User className="me-2 animate-icon" /> Sign Up
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Name */}
          <div className="form-group mb-3">
            <label className="form-label">
              <User className="me-1" /> Name
            </label>
            <input
              type="text"
              name="name"
              className="form-control input-dark"
              value={formData.name}
              onChange={handleChange}
              required
            />
            {errors.name && <p className="text-danger">{errors.name}</p>}
          </div>

          {/* Email */}
          <div className="form-group mb-3">
            <label className="form-label">
              <Mail className="me-1" /> Email
            </label>
            <input
              type="email"
              name="email"
              className="form-control input-dark"
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && <p className="text-danger">{errors.email}</p>}
          </div>

          {/* Mobile */}
          <div className="form-group mb-3">
            <label className="form-label">
              <Phone className="me-1" /> Mobile Number
            </label>
            <input
              type="text"
              name="mobile"
              className="form-control input-dark"
              value={formData.mobile}
              onChange={handleChange}
              required
            />
            {errors.mobile && <p className="text-danger">{errors.mobile}</p>}
          </div>

          {/* Password */}
          <div className="form-group mb-3">
            <label className="form-label">
              <Lock className="me-1" /> Password
            </label>
            <input
              type="password"
              name="password"
              className="form-control input-dark"
              value={formData.password}
              onChange={handleChange}
              required
            />
            {errors.password && (
              <p className="text-danger">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="form-group mb-3">
            <label className="form-label">
              <Lock className="me-1" /> Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              className="form-control input-dark"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            {errors.confirmPassword && (
              <p className="text-danger">{errors.confirmPassword}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-warning w-100 login-btn"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        {/* Link to Login */}
        <p className="text-center mt-3 text-light">
          Already have an account?{" "}
          <Link to="/login-user" className="signup-link">
            Login
          </Link>
        </p>

        {/* General Errors */}
        {errors.general && (
          <div className="text-danger text-center mt-2">{errors.general}</div>
        )}
      </div>
    </div>
  );
};

export default SignupUser;