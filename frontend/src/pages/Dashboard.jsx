import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import { UserCheck, UserX, AlertTriangle, Activity } from 'lucide-react';

const mockChartData = [
  { time: '08:00', count: 10 },
  { time: '08:30', count: 45 },
  { time: '09:00', count: 85 },
  { time: '09:30', count: 110 },
  { time: '10:00', count: 115 },
  { time: '10:30', count: 118 },
];

export default function Dashboard() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ present: 0, absent: 0, spoofAttempts: 0 });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/attendance/logs`);
      setLogs(res.data);
      
      // Calculate stats
      const spoofs = res.data.filter(l => l.liveness_score < 0.5).length;
      const valid = res.data.filter(l => l.liveness_score >= 0.5);
      const uniqueUsers = new Set(valid.map(l => l.user_id)).size;
      
      setStats({
        present: uniqueUsers,
        absent: 150 - uniqueUsers, // assuming 150 total employees
        spoofAttempts: spoofs
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadReport = () => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    window.open(`${baseUrl}/hr/report/weekly`, '_blank');
  };

  const handleSyncPayroll = async () => {
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/hr/sync_payroll`);
      alert(res.data.message);
    } catch (err) {
      alert("Error syncing payroll");
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Attendance Analytics</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={handleDownloadReport}>Download PDF Report</button>
          <button className="btn-primary" onClick={handleSyncPayroll}>Sync with ADP Payroll</button>
        </div>
      </div>
      
      <div className="dashboard-grid">
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UserCheck color="var(--success)" size={24} />
            <div className="stat-label">Present Today</div>
          </div>
          <div className="stat-value">{stats.present}</div>
        </div>
        
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UserX color="var(--warning)" size={24} />
            <div className="stat-label">Absent</div>
          </div>
          <div className="stat-value">{stats.absent}</div>
        </div>
        
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle color="var(--danger)" size={24} />
            <div className="stat-label">Spoofing Attempts</div>
          </div>
          <div className="stat-value">{stats.spoofAttempts}</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="glass-card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={20} />
            Arrival Trend
          </h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary-color)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--primary-color)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--surface-border)', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="count" stroke="var(--primary-color)" fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card" style={{ overflowY: 'auto', maxHeight: '400px' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Recent Logs</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {logs.map(log => (
              <div key={log.id} style={{ padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', borderLeft: log.liveness_score > 0.5 ? '3px solid var(--success)' : '3px solid var(--danger)' }}>
                <div style={{ fontWeight: '500' }}>User ID: {log.user_id}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {new Date(log.timestamp).toLocaleTimeString()} • Emotion: {log.emotion}
                </div>
                {log.liveness_score < 0.5 && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--danger)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertTriangle size={12} /> Liveness Failed
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
