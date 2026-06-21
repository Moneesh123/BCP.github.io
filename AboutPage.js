import React from 'react';
import './AboutPage.css';
import { Info, Users, Brain, Eye, ShieldCheck, Settings2, Smile } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="about-wrapper">
      <div className="container py-5">
        <h2 className="text-warning text-center mb-3">
          <Info className="me-2" /> About NapNoMore
        </h2>
        <p className="text-light text-center fs-5 mb-5">
          NapNoMore is a smart, real-time drowsiness detection system designed to keep drivers safe. It uses <strong>personalized EAR and MAR models powered by CNNs</strong> to monitor fatigue, track yawns, and provide instant alerts, tailored for each driver.
        </p>

        <div className="row mb-5">
          <div className="col-md-6 p-4 about-box">
            <h4 className="text-info mb-3">
              <Settings2 size={20} className="me-2" />
              Key Features
            </h4>
            <ul className="text-light">
              <li><Eye className="text-warning me-2" size={18} /> Personalized EAR detection using CNN for high accuracy</li>
              <li><Smile className="text-warning me-2" size={18} /> MAR-based yawn detection with CNN integration</li>
              <li><ShieldCheck className="text-warning me-2" size={18} /> Instant alerts to prevent drowsiness-related accidents</li>
              <li><Brain className="text-warning me-2" size={18} /> AI-driven logic for precise, personalized predictions</li>
            </ul>
          </div>

          <div className="col-md-6 p-4 about-box">
            <h4 className="text-info mb-3">
              <Info size={20} className="me-2" />
              About the Project
            </h4>
            <p className="text-light">
              Developed as part of the <strong>MCA program</strong> at <strong>St. Joseph University</strong>, NapNoMore prevents accidents by detecting signs of drowsiness in real time. It combines <strong>personalized EAR and MAR measurements with CNN-based models</strong> for highly accurate eye closure and yawn detection. AI-powered facial landmark tracking and real-time alerts provide each driver with a reliable and fully personalized fatigue monitoring experience.
            </p>
          </div>
        </div>

        <div className="team-section px-4 py-4">
          <h4 className="text-info mb-3">
            <Users size={20} className="me-2" /> Meet the Team
          </h4>
          <ul className="text-light">
            <li><strong>K. S. Aarya</strong> - 243MCA05</li>
            <li><strong>Moneesh Amasa</strong> - 243MCA64</li>
            <li><strong>Sharon C. Reji</strong> - 243MCA41</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;