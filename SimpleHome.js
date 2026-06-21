import React, { useState, useEffect } from 'react';
import {
  Eye,
  Shield,
  Play,
  User,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './SimpleHome.css';
import { useNavigate } from 'react-router-dom';

const SimpleHome = () => {
  const [accuracy, setAccuracy] = useState(0);
  const [showLoginOptions, setShowLoginOptions] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const navigate = useNavigate();

  // TODO: Replace this with your actual demo video URL
  const demoVideoUrl = "/demo-video.mp4"; // Your WhatsApp video

  // TODO: Replace with real authentication check later
  // const isLoggedIn = false;

  useEffect(() => {
    const timer = setInterval(() => {
      setAccuracy((prev) => {
        if (prev < 98) return prev + 1;
        clearInterval(timer);
        return 98;
      });
    }, 50);
    return () => clearInterval(timer);
  }, []);

  const handleStartDetection = () => {
    const stored = localStorage.getItem('auth:user');
    if (stored) {
      // Directly open Flask detection service with detection.py
      const flaskUrl = 'http://localhost:5001/start-detection/';
      window.open(flaskUrl, '_blank', 'noopener,noreferrer');
    } else {
      navigate('/login-user');
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* HERO SECTION */}
      <section className="text-white py-5 text-center hero-section flex-grow-1">
        <div className="container">
          <h1 className="display-4 fw-bold mb-4 headline">
            NapNoMore — AI-Powered Drowsiness Detection
          </h1>
          <p className="lead mb-4">
            Drive safer with real-time monitoring and instant alerts
          </p>
          <div className="mb-4">
            <div className="display-3 fw-bold text-warning">{accuracy}%</div>
            <p>Model Accuracy</p>
          </div>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <button
              className="btn btn-warning btn-lg d-flex align-items-center gap-2 grow-on-hover"
              onClick={handleStartDetection}
            >
              <Eye size={20} /> Start Detection
            </button>
            <button 
              className="btn btn-outline-light btn-lg d-flex align-items-center gap-2 grow-on-hover"
              onClick={() => setShowVideoModal(true)}
            >
              <Play size={20} /> Watch Demo
            </button>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-5 text-center features-section">
        <div className="container">
          <h2 className="fw-bold mb-4 animate-fadein">Why NapNoMore?</h2>
          <p className="mb-5 animate-fadein">Cutting-edge AI for fatigue prevention</p>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="p-4 rounded shadow feature-box feature-hover bg-white text-dark">
                <Eye size={48} className="mb-3 text-danger icon-animate" />
                <h5>AI-Driven Monitoring</h5>
                <p>
                  Tracks eye blinks, yawns, and micro-expressions in real time sensory 
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-4 rounded shadow feature-box feature-hover bg-white text-dark">
                <Shield size={48} className="mb-3 text-warning icon-animate" />
                <h5>Proactive Alerts</h5>
                <p>
                  Warns drivers instantly before drowsiness impacts safety on roads
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-4 rounded shadow feature-box feature-hover bg-white text-dark">
                <Activity size={48} className="mb-3 text-primary icon-animate" />
                <h5>Dual Detection System</h5>
                <p>
                  uses dual CNN-based EAR & MAR detection to track eyes and yawns.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="py-5 text-center stats-section">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-4 stat-box">
              <div className="fs-1 fw-bold text-danger">98%</div>
              <p>NapNoMore Accuracy</p>
            </div>
            <div className="col-md-4 stat-box">
              <div className="fs-1 fw-bold text-warning">100ms</div>
              <p>Average Response Time</p>
            </div>
            <div className="col-md-4 stat-box">
              <div className="fs-1 fw-bold text-warning">24/7</div>
              <p>Continuous Monitoring</p>
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO MODAL */}
      {showVideoModal && (
        <div className="modal-backdrop-custom" onClick={() => setShowVideoModal(false)}>
          <div className="video-modal shadow rounded" onClick={(e) => e.stopPropagation()}>
            <div className="video-modal-header">
              <h4 className="text-white mb-0">NapNoMore Demo</h4>
              <button 
                className="btn-close btn-close-white" 
                onClick={() => setShowVideoModal(false)}
                aria-label="Close"
              >
              </button>
            </div>
            <div className="video-modal-body">
              <div className="ratio ratio-16x9">
                <video
                  controls
                  autoPlay
                  muted
                  style={{ width: '100%', height: '100%' }}
                  src={demoVideoUrl}
                  title="NapNoMore Demo Video"
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LOGIN OPTIONS POPUP */}
      {showLoginOptions && (
        <div className="modal-backdrop-custom">
          <div className="login-popup shadow p-4 rounded animate-fadein">
            <h5 className="mb-4 text-center">Login to access NapNoMore</h5>
            <div className="d-flex justify-content-around mb-3">
              <button
                className="btn btn-outline-primary d-flex align-items-center gap-2"
                onClick={() => navigate('/login-user')}
              >
                <User size={20} /> User Login
              </button>
              <button
                className="btn btn-outline-danger d-flex align-items-center gap-2"
                onClick={() => navigate('/login-admin')}
              >
                <ShieldCheck size={20} /> Admin Login
              </button>
            </div>
            <div className="text-center">
              <button
                className="btn btn-secondary"
                onClick={() => setShowLoginOptions(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-dark text-light py-4 mt-auto">
        <div className="container text-center">
          <p className="mb-1">&copy; {new Date().getFullYear()} NapNoMore</p>
          <p className="small mb-0">
            🚗 AI-powered drowsiness detection for safer roads | Built with ❤️
          </p>
        </div>
      </footer>
    </div>
  );
};

export default SimpleHome;