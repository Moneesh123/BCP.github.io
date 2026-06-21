import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Activity, Settings, LogOut, Shield, BarChart3, Mail, Clock } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState(null);
  const [contactMessages, setContactMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);

  useEffect(() => {
    const admin = localStorage.getItem('auth:admin');
    console.log('Admin data from localStorage:', admin); // Debug log
    if (!admin) {
      navigate('/login-admin');
      return;
    }
    try {
      const parsedAdmin = JSON.parse(admin);
      console.log('Parsed admin data:', parsedAdmin); // Debug log
      setAdminData(parsedAdmin);
      // Fetch contact messages when admin data is set
      fetchContactMessages();
    } catch (error) {
      console.error('Error parsing admin data:', error);
      navigate('/login-admin');
    }
  }, [navigate]);

  const fetchContactMessages = async () => {
    try {
      setIsLoadingMessages(true);
      const response = await fetch('http://localhost:8001/api/contact-messages/');
      if (response.ok) {
        const data = await response.json();
        setContactMessages(data.messages || []);
      } else {
        console.error('Failed to fetch contact messages');
        setContactMessages([]);
      }
    } catch (error) {
      console.error('Error fetching contact messages:', error);
      setContactMessages([]);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  const handleLogout = () => {
    localStorage.removeItem('auth:admin');
    navigate('/');
  };

  if (!adminData) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        color: 'white',
        fontSize: '1.2rem'
      }}>
        Loading Admin Dashboard...
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="admin-info">
          <Shield className="admin-icon" />
          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {adminData.displayName || adminData.username}!</p>
            <small className="admin-email">{adminData.username}</small>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          Logout
        </button>
      </div>


      {/* Dashboard Stats Section */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <Users className="stat-icon" />
          <div className="stat-content">
            <h3>Total Users</h3>
            <p className="stat-number">5</p>
            <span className="stat-change positive">+12% this week</span>
          </div>
        </div>

        <div className="stat-card">
          <Mail className="stat-icon" />
          <div className="stat-content">
            <h3>Total Messages</h3>
            <p className="stat-number">{contactMessages.length}</p>
            <span className="stat-change neutral">Contact form submissions</span>
          </div>
        </div>

        <div className="stat-card">
          <Activity className="stat-icon" />
          <div className="stat-content">
            <h3>Active Sessions</h3>
            <p className="stat-number">0</p>
            <span className="stat-change positive">+5% today</span>
          </div>
        </div>
      </div>
      {/* Dashboard Content Section */}
      <div className="dashboard-content">
        <div className="content-section">
          <div className="section-header">
            <h2><Mail className="section-icon" /> Contact Messages</h2>
            <button className="refresh-btn" onClick={fetchContactMessages}>
              <Activity size={16} /> Refresh
            </button>
          </div>
          
          <div className="messages-list">
            {isLoadingMessages ? (
              <div className="loading-messages">
                <Activity className="spinner" size={24} />
                <p>Loading messages...</p>
              </div>
            ) : contactMessages.length === 0 ? (
              <div className="no-messages">
                <Mail size={48} className="no-messages-icon" />
                <h3>No Messages Yet</h3>
                <p>Contact form submissions will appear here</p>
              </div>
            ) : (
              contactMessages.map((message, index) => (
                <div key={message.id || index} className="message-item">
                  <div className="message-header">
                    <div className="message-user">
                      <strong>{message.user_name}</strong>
                      <span className="user-email">({message.user_email})</span>
                    </div>
                    <div className="message-time">
                      <Clock size={14} />
                      {formatTimeAgo(message.created_at)}
                    </div>
                  </div>
                  <div className="message-text">{message.message}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
