import React, { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';
import './DrowsinessDetection.css';

const DrowsinessDetection = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [drowsinessLevel, setDrowsinessLevel] = useState('Normal');
  const [eyeAspectRatio, setEyeAspectRatio] = useState(0);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [debugInfo, setDebugInfo] = useState('');
  const [isAlarmActive, setIsAlarmActive] = useState(false);

  // Refs for alarm and state across animation frames
  const consecutiveClosedFramesRef = useRef(0);
  const alarmIntervalRef = useRef(null);
  const audioContextRef = useRef(null);

  // Tunable parameters
  const DROWSY_EAR_THRESHOLD = 0.21; // below this -> considered closed
  const FRAMES_TO_ALARM = 12; // consecutive frames required to trigger alarm (~200ms at 60fps)

  useEffect(() => {
    loadModels();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach(track => track.stop());    
      }
      stopAlarm();
    };
  }, []);

  // Auto-start detection when models are loaded
  useEffect(() => {
    if (isModelLoaded && !isDetecting) {
      // Auto-start camera after a brief delay
      const timer = setTimeout(() => {
        startCamera();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isModelLoaded]);

  // Try loading models from local `/models` first, then fall back to a CDN
  const loadModels = async () => {
    try {
      setLoadingProgress(10);
      const localPath = `${process.env.PUBLIC_URL || ''}/models`;

      const tryLoad = async (fn, name) => {
        try {
          await fn(localPath);
          return true;
        } catch (e) {
          // Fall back to CDN hosting the official weights
          const cdnPath = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights';
          try {
            await fn(cdnPath);
            return true;
          } catch (cdnError) {
            console.error(`Failed loading ${name} from both local and CDN`, cdnError);
            throw cdnError;
          }
        }
      };

      // Load only essential models for faster startup
      await tryLoad(faceapi.nets.tinyFaceDetector.loadFromUri.bind(faceapi.nets.tinyFaceDetector), 'tinyFaceDetector');
      setLoadingProgress(50);

      await tryLoad(faceapi.nets.faceLandmark68Net.loadFromUri.bind(faceapi.nets.faceLandmark68Net), 'faceLandmark68Net');
      setLoadingProgress(100);

      setIsModelLoaded(true);
      console.log('Models loaded successfully');
      setDebugInfo('Models loaded successfully');
    } catch (error) {
      console.error('Error loading models:', error);
      setDebugInfo('Models failed to load: ' + error.message);
      // Fallback: try to start without models
      setIsModelLoaded(true);
      alert('Models failed to load, but you can still test the camera.');
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        } 
      });
      videoRef.current.srcObject = stream;
      // Ensure video metadata is loaded before starting detection so dimensions are correct
      await new Promise(resolve => {
        const onLoaded = () => {
          videoRef.current.removeEventListener('loadedmetadata', onLoaded);
          resolve();
        };
        if (videoRef.current.readyState >= 1) {
          resolve();
        } else {
          videoRef.current.addEventListener('loadedmetadata', onLoaded);
        }
      });
      await videoRef.current.play();

      // Match canvas to the actual video size
      const canvas = canvasRef.current;
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;

      setIsDetecting(true);
      setDebugInfo('Camera started, beginning detection...');
      startDetection();
    } catch (error) {
      console.error('Error accessing camera:', error);
      setDebugInfo('Camera error: ' + error.message);
      alert('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsDetecting(false);
    consecutiveClosedFramesRef.current = 0;
    stopAlarm();
    setDebugInfo('Detection stopped');
  };

  const calculateEyeAspectRatio = (eye) => {
    try {
      // Ensure we have valid eye landmarks
      if (!eye || eye.length < 6) {
        return 0;
      }
      
      const A = faceapi.euclideanDistance(eye[1], eye[5]);
      const B = faceapi.euclideanDistance(eye[2], eye[4]);
      const C = faceapi.euclideanDistance(eye[0], eye[3]);
      
      // Avoid division by zero
      if (C === 0) return 0;
      
      const ear = (A + B) / (2.0 * C);
      return ear;
    } catch (error) {
      console.error('Error calculating EAR:', error);
      return 0;
    }
  };

  const startDetection = () => {
    if (!isModelLoaded) return;

    const detectDrowsiness = async () => {
      if (!isDetecting || !videoRef.current) return;

      try {
        // Wait for video to be ready
        if (videoRef.current.readyState !== 4) {
          requestAnimationFrame(detectDrowsiness);
          return;
        }

        const detections = await faceapi
          .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks();

        if (detections.length > 0) {
          const landmarks = detections[0].landmarks;
          const leftEye = landmarks.getLeftEye();
          const rightEye = landmarks.getRightEye();

          const leftEAR = calculateEyeAspectRatio(leftEye);
          const rightEAR = calculateEyeAspectRatio(rightEye);
          const avgEAR = (leftEAR + rightEAR) / 2.0;

          setEyeAspectRatio(avgEAR);
          setDebugInfo(`Left EAR: ${leftEAR.toFixed(3)}, Right EAR: ${rightEAR.toFixed(3)}, Avg: ${avgEAR.toFixed(3)}`);

          // Drowsiness detection logic: sustained eye closure triggers alarm
          if (avgEAR < DROWSY_EAR_THRESHOLD) {
            consecutiveClosedFramesRef.current += 1;
            if (!isAlarmActive && consecutiveClosedFramesRef.current >= FRAMES_TO_ALARM) {
              startAlarm();
            }
          } else {
            consecutiveClosedFramesRef.current = 0;
            if (isAlarmActive) {
              stopAlarm();
            }
          }

          if (avgEAR < DROWSY_EAR_THRESHOLD) {
            setDrowsinessLevel('⚠️ DROWSY - Take a break!');
          } else if (avgEAR < 0.25) {
            setDrowsinessLevel('⚠️ Getting Drowsy');
          } else {
            setDrowsinessLevel('✅ Alert and Awake');
          }

          // Draw landmarks on canvas
          const canvas = canvasRef.current;
          const context = canvas.getContext('2d');
          context.clearRect(0, 0, canvas.width, canvas.height);
          
          const displaySize = { width: videoRef.current.videoWidth, height: videoRef.current.videoHeight };
          faceapi.matchDimensions(canvas, displaySize);
          
          const resizedDetections = faceapi.resizeResults(detections, displaySize);
          faceapi.draw.drawDetections(canvas, resizedDetections);
          faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
        } else {
          setDebugInfo('No face detected - please look at the camera');
        }
      } catch (error) {
        console.error('Detection error:', error);
        setDebugInfo('Detection error: ' + error.message);
      }

      if (isDetecting) {
        requestAnimationFrame(detectDrowsiness);
      }
    };

    detectDrowsiness();
  };

  // Start a repeating alarm while eyes remain closed
  const startAlarm = () => {
    setIsAlarmActive(true);
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const playBeep = () => {
        const ctx = audioContextRef.current;
        if (!ctx) return;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        oscillator.type = 'square';
        const now = ctx.currentTime;
        oscillator.frequency.setValueAtTime(900, now);
        gainNode.gain.setValueAtTime(0.001, now);
        gainNode.gain.exponentialRampToValueAtTime(0.4, now + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        oscillator.start(now);
        oscillator.stop(now + 0.36);
      };
      // Play immediately and then every 600ms
      playBeep();
      if (alarmIntervalRef.current) clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = setInterval(() => {
        if (isAlarmActive) playBeep();
      }, 600);
    } catch (error) {
      console.error('Audio error:', error);
      setDrowsinessLevel('🚨 DROWSY ALERT! 🚨');
    }
  };

  const stopAlarm = () => {
    if (alarmIntervalRef.current) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }
    setIsAlarmActive(false);
  };

  const openFlaskDetection = () => {
    const url = process.env.REACT_APP_DETECTION_URL || 'http://localhost:5001/start-detection/';
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="detection-container">
      <div className="detection-header">
        <h1>Drowsiness Detection System</h1>
        <p>Real-time monitoring for driver safety</p>
      </div>

      <div className="detection-controls">
        {!isModelLoaded ? (
          <div className="loading-section">
            <div className="loading-message">
              🔄 Loading AI models... Please wait
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${loadingProgress}%` }}
              ></div>
            </div>
            <div className="progress-text">{loadingProgress}%</div>
          </div>
        ) : (
          <div className="control-buttons">
            <button 
              className={`btn ${isDetecting ? 'btn-danger' : 'btn-success'}`}
              onClick={isDetecting ? stopCamera : startCamera}
            >
              {isDetecting ? '⏹️ Stop Camera' : '📹 Start Camera'}
            </button>
            
            <button 
              className="btn btn-info"
              onClick={openFlaskDetection}
            >
              🚀 Open Advanced Detection
            </button>
          </div>
        )}
      </div>

      <div className="detection-status">
        <div className="status-card">
          <h3>Status</h3>
          <p className={`status ${drowsinessLevel.includes('DROWSY') ? 'danger' : drowsinessLevel.includes('Getting') ? 'warning' : 'success'}`}>
            {drowsinessLevel}
          </p>
        </div>
        
        <div className="status-card">
          <h3>Eye Aspect Ratio</h3>
          <p className="ear-value">{eyeAspectRatio.toFixed(3)}</p>
          <small>Normal: 0.25+ | Drowsy: &lt;0.21</small>
        </div>

        <div className="status-card">
          <h3>Debug Info</h3>
          <p className="debug-text">{debugInfo}</p>
        </div>
      </div>

      <div className="video-container">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="detection-video"
        />
        <canvas
          ref={canvasRef}
          className="detection-canvas"
          width="640"
          height="480"
        />
      </div>

      <div className="safety-tips">
        <h3>🚨 Safety Tips</h3>
        <ul>
          <li>Take regular breaks every 2 hours</li>
          <li>Stay hydrated and avoid heavy meals</li>
          <li>Pull over if you feel drowsy</li>
          <li>Use this system as a supplement, not a replacement for safe driving</li>
        </ul>
      </div>
    </div>
  );
};

export default DrowsinessDetection;
