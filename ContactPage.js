import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { Modal, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import './ContactPage.css';

const ContactPage = () => {
  const [message, setMessage] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSend = async (e) => {
    e.preventDefault();
    const stored = localStorage.getItem('auth:user');
    const user = stored ? JSON.parse(stored) : null;

    if (!user || !user.email) {
      setShowLoginModal(true);
      return;
    }

    try {
      const resp = await fetch('http://localhost:8001/api/contact-message/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_email: user.email, message })
      });
      if (!resp.ok) {
        throw new Error('Failed to send message');
      }
      setShowSuccess(true);
      setMessage('');
    } catch (err) {
      alert('Could not send message. Please try again.');
    }
  };

  const handleLoginRedirect = () => {
    setShowLoginModal(false);
    navigate('/login-user');
  };

  return (
    <div className="contact-page">
      {/* MAIN SECTION */}
      <section className="contact-section d-flex align-items-center py-5">
        <div className="container">
          <h2 className="text-center fw-bold mb-3 animate-fadein text-light">
            📬 Contact Us
          </h2>
          <p className="text-center fs-5 mb-5 animate-fadein text-white-50">
            Let us know how we can help or improve!
          </p>

          <div className="row g-4">
            {/* CONTACT INFO */}
            <div className="col-md-5">
              <div className="info-box shadow p-4 rounded animate-slidein bg-dark text-white">
                <h5 className="fw-bold mb-3 text-warning">Reach Us At</h5>
                <p className="d-flex align-items-center gap-2 icon-hover">
                  <Mail size={18} /> support@alertdrive.com
                </p>
                <p className="d-flex align-items-center gap-2 icon-hover">
                  <Phone size={18} /> +91 9999999999
                </p>
                <p className="d-flex align-items-center gap-2 icon-hover">
                  <MapPin size={18} /> Bangalore, India
                </p>
              </div>
            </div>

            {/* CONTACT FORM */}
            <div className="col-md-7">
              <div className="form-box p-4 rounded shadow animate-slidein bg-light">
                <h5 className="fw-bold mb-3">Send a Message</h5>
                <form onSubmit={handleSend}>
                  <div className="mb-3">
                    <label className="form-label">Your Message</label>
                    <textarea
                      className="form-control rounded-3"
                      rows="5"
                      placeholder="Type your feedback or queries..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-warning d-flex align-items-center gap-2 hover-scale"
                  >
                    <Send size={18} /> Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Login Modal */}
      <Modal
        show={showLoginModal}
        onHide={() => setShowLoginModal(false)}
        centered
        className="custom-modal-dark"
      >
        <Modal.Header closeButton>
          <Modal.Title>Please Log In</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-custom">
          You need to log in to send a message.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="warning" onClick={handleLoginRedirect}>
            Go to Login
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Success Modal */}
      <Modal
        show={showSuccess}
        onHide={() => setShowSuccess(false)}
        centered
        className="custom-modal-dark"
      >
        <Modal.Header closeButton>
          <Modal.Title>Thank You!</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-custom">
          Your message has been sent. We’ll get back to you soon.
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ContactPage;
