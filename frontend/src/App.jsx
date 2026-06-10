import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Camera, Users, Settings } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import LiveAttendance from './pages/LiveAttendance';
import Personnel from './pages/Personnel';
import './index.css';

function Sidebar() {
  const location = useLocation();
  
  return (
    <div className="sidebar glass-card" style={{ borderRadius: '0 16px 16px 0', borderLeft: 'none' }}>
      <h2 style={{ color: 'var(--primary-color)', marginBottom: '2rem' }}>SmartVerify</h2>
      
      <Link to="/" className={`sidebar-link ${location.pathname === '/' ? 'active' : ''}`}>
        <LayoutDashboard size={20} />
        Dashboard
      </Link>
      
      <Link to="/live" className={`sidebar-link ${location.pathname === '/live' ? 'active' : ''}`}>
        <Camera size={20} />
        Live Attendance
      </Link>
      
      <Link to="/users" className={`sidebar-link ${location.pathname === '/users' ? 'active' : ''}`}>
        <Users size={20} />
        Personnel
      </Link>
      
      <div style={{ flex: 1 }}></div>
      
      <Link to="/settings" className={`sidebar-link ${location.pathname === '/settings' ? 'active' : ''}`}>
        <Settings size={20} />
        Settings
      </Link>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/live" element={<LiveAttendance />} />
            <Route path="/users" element={<Personnel />} />
            <Route path="/settings" element={<div className="glass-card"><h1>System Settings</h1><p>Feature coming soon...</p></div>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
