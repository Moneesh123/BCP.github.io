import React, { useState } from 'react';
import {
  Navbar, Nav, Container, Button, NavDropdown, Modal
} from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Info, Mail, LogIn, Play, LogOut
} from 'lucide-react';
import './Navbar.css';

const Navigation = ({ onStartDetection, isLoggedIn, onLogout }) => {
  const [showModal, setShowModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  // Check if user is on admin dashboard
  const isOnAdminDashboard = location.pathname === '/admin-dashboard';

  const handleCloseModal = () => setShowModal(false);

  const handleDetectionClick = () => {
    if (!isLoggedIn) {
      setShowModal(true);
    } else {
      if (onStartDetection) onStartDetection();
      // Directly open Flask detection service with detection.py
      const flaskUrl = 'http://localhost:5001/start-detection/';
      window.open(flaskUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // If on admin dashboard, don't render navigation
  if (isOnAdminDashboard) {
    return null;
  }

  return (
    <>
      <Navbar
        expand="lg"
        className="navbar-custom"
        fixed="top"
      >
        <Container fluid>
          <Button
            className="btn-yellow me-auto start-detect-btn"
            onClick={handleDetectionClick}
          >
            <Play size={18} className="me-1" /> Start Detection
          </Button>

          <Navbar.Toggle aria-controls="navbar-nav" />

          <Navbar.Collapse id="navbar-nav" className="justify-content-end">
            <Nav className="align-items-center">
              <Link to="/" className="nav-link custom-link">
                <Home size={18} className="me-1" /> Home
              </Link>
              <Link to="/about" className="nav-link custom-link">
                <Info size={18} className="me-1" /> About
              </Link>
              <Link to="/contact" className="nav-link custom-link">
                <Mail size={18} className="me-1" /> Contact
              </Link>

              {!isLoggedIn ? (
                <NavDropdown title={<><LogIn size={18} className="me-1" />Login</>} id="login-dropdown" className="login-dropdown custom-link">
                  <NavDropdown.Item as={Link} to="/login-user" className="dropdown-hover">Login as User</NavDropdown.Item>
                  <NavDropdown.Item as={Link} to="/login-admin" className="dropdown-hover">Login as Admin</NavDropdown.Item>
                </NavDropdown>
              ) : (
                <Button variant="outline-light" className="ms-2" onClick={onLogout}>
                  <LogOut size={16} className="me-1" /> Logout
                </Button>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Modal
        show={showModal}
        onHide={handleCloseModal}
        centered
        backdrop="static"
      >
        <Modal.Body className="text-center modal-body-custom">
          <h5 className="mb-3">Please log in to access the detection system.</h5>
          <div className="d-flex justify-content-center gap-3">
            <Button variant="secondary" onClick={handleCloseModal}>Close</Button>
            <Link to="/login-user">
              <Button variant="warning">Login as User</Button>
            </Link>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default Navigation;
