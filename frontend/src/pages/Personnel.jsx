import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Camera, UserPlus, CheckCircle, XCircle } from 'lucide-react';

export default function Personnel() {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({ employee_id: '', name: '', email: '', department: '' });
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeUserId, setActiveUserId] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/users/`);
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users", err);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/users/`, formData);
      setFormData({ employee_id: '', name: '', email: '', department: '' });
      fetchUsers();
      setStatus({ type: 'success', text: 'User created successfully' });
    } catch (err) {
      setStatus({ type: 'danger', text: err.response?.data?.detail || 'Error creating user' });
    }
  };

  const startCamera = async (userId) => {
    setActiveUserId(userId);
    setIsRegistering(true);
    setStatus(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setStatus({ type: 'danger', text: 'Camera access denied' });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
    setIsRegistering(false);
    setActiveUserId(null);
  };

  const captureAndRegister = async () => {
    if (!videoRef.current || !canvasRef.current || !activeUserId) return;
    
    setStatus({ type: 'warning', text: 'Registering face...' });
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const base64Image = canvas.toDataURL('image/jpeg');
    
    try {
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/attendance/register`, {
        user_id: activeUserId,
        image_base64: base64Image
      });
      setStatus({ type: 'success', text: 'Face registered successfully!' });
      setTimeout(() => stopCamera(), 2000);
    } catch (error) {
      setStatus({ type: 'danger', text: error.response?.data?.detail || 'Error registering face' });
    }
  };

  return (
    <div>
      <h1>Personnel Management</h1>
      
      {status && (
        <div className={`status-badge ${status.type}`} style={{ marginBottom: '1rem', padding: '10px 15px' }}>
          {status.text}
        </div>
      )}

      <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <div className="glass-card">
          <h3 style={{ marginBottom: '1rem' }}><UserPlus size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }}/> Add Employee</h3>
          <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input className="form-input" placeholder="Employee ID" value={formData.employee_id} onChange={e => setFormData({...formData, employee_id: e.target.value})} required style={inputStyle} />
            <input className="form-input" placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required style={inputStyle} />
            <input className="form-input" type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required style={inputStyle} />
            <input className="form-input" placeholder="Department" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} required style={inputStyle} />
            <button type="submit" className="btn-primary">Create User</button>
          </form>
        </div>

        <div className="glass-card" style={{ overflowX: 'auto' }}>
          <h3 style={{ marginBottom: '1rem' }}>Employee Directory</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.employee_id}</td>
                  <td>{u.name}</td>
                  <td>{u.department}</td>
                  <td>
                    <button className="btn-secondary" style={{ padding: '5px 10px', fontSize: '0.85rem' }} onClick={() => startCamera(u.id)}>
                      <Camera size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }}/> Register Face
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isRegistering && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="glass-card" style={{ width: '500px', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '1rem' }}>Face Registration</h3>
            <div className="camera-container" style={{ marginBottom: '1rem' }}>
              <video ref={videoRef} autoPlay playsInline muted className="camera-feed" style={{ transform: 'scaleX(-1)' }}></video>
              <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '150px', height: '180px', border: '2px dashed var(--primary-color)', borderRadius: '50%' }}></div>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button className="btn-secondary" onClick={stopCamera}>Cancel</button>
              <button className="btn-primary" onClick={captureAndRegister}>Capture & Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  padding: '10px',
  borderRadius: '8px',
  border: '1px solid var(--surface-border)',
  background: 'rgba(0,0,0,0.2)',
  color: 'white',
  outline: 'none'
};
