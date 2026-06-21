// HomeLogin.js
import React from "react";
import { useNavigate } from "react-router-dom";
import "./SimpleHome.css"; // Reuse same CSS file

export default function HomeLogin() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* Welcome message */}
      <h1 className="welcome-text">Welcome back, User! 🎉</h1>
      <p className="sub-text">Your personalized drowsiness detection system.</p>

      {/* Buttons */}
      <div className="button-group">
        <button
          className="btn-primary"
          onClick={() => {
            // Directly open Flask detection service with detection.py
            const flaskUrl = 'http://localhost:5001/start-detection/';
            window.open(flaskUrl, '_blank', 'noopener,noreferrer');
          }}
        >
          Start Detection
        </button>

        <button
          className="btn-secondary"
          onClick={() => navigate("/analytics")}
        >
          Go to Analytics
        </button>
      </div>
    </div>
  );
}
