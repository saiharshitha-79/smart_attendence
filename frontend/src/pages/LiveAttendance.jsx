import React, { useRef, useState, useEffect } from 'react';
import { Camera, CheckCircle, XCircle, Loader, ShieldAlert } from 'lucide-react';
import axios from 'axios';

export default function LiveAttendance() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState({ text: 'Ready to scan', type: 'warning' });
  const [emotion, setEmotion] = useState('');
  
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsRecording(true);
        setStatus({ text: 'Scanning for faces...', type: 'warning' });
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setStatus({ text: 'Camera access denied', type: 'danger' });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || !isRecording) return;
    
    setStatus({ text: 'Analyzing...', type: 'warning' });
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const base64Image = canvas.toDataURL('image/jpeg');
    
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/attendance/mark`, {
        image_base64: base64Image,
        location_lat: 0,
        location_lon: 0
      });
      
      setStatus({ text: `Attendance Marked: User #${res.data.user_id}`, type: 'success' });
      setEmotion(`Emotion: ${res.data.emotion}`);
      
    } catch (error) {
      if (error.response && error.response.status === 403) {
        setStatus({ text: 'Spoofing Detected! Liveness failed.', type: 'danger' });
      } else if (error.response && error.response.status === 401) {
        setStatus({ text: 'Unrecognized Face', type: 'danger' });
      } else {
        setStatus({ text: 'Error processing frame', type: 'danger' });
      }
      setEmotion('');
    }
  };

  // Mock interval to trigger analysis
  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        // In a real scenario, this would continuously poll or use WebSockets
        // For this demo, we'll wait for manual trigger or slow poll
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isRecording]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Live Attendance Kiosk</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={isRecording ? stopCamera : startCamera}>
            {isRecording ? 'Stop Camera' : 'Start Camera'}
          </button>
          <button className="btn-primary" onClick={captureAndAnalyze} disabled={!isRecording}>
            Manual Scan
          </button>
        </div>
      </div>

      <div className="glass-card" style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
        <div className="camera-container">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="camera-feed"
            style={{ transform: 'scaleX(-1)' }} // Mirror view
          ></video>
          <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
          
          <div className="camera-overlay">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div className={`status-badge ${status.type}`}>
                {status.type === 'success' && <CheckCircle size={16} />}
                {status.type === 'danger' && <XCircle size={16} />}
                {status.type === 'warning' && <ShieldAlert size={16} />}
                {status.text}
              </div>
              
              {isRecording && (
                <div className="status-badge danger">
                  <div className="recording-indicator"></div> LIVE
                </div>
              )}
            </div>
            
            {emotion && (
              <div style={{ alignSelf: 'center', marginBottom: '2rem', padding: '10px 20px', background: 'rgba(0,0,0,0.7)', borderRadius: '30px', backdropFilter: 'blur(10px)', fontSize: '1.2rem', fontWeight: 'bold' }}>
                Emotion: {emotion}
              </div>
            )}
            
            {/* Target Reticle */}
            <div style={{ 
              position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              width: '200px', height: '250px', border: '2px dashed rgba(255,255,255,0.5)', borderRadius: '20px'
            }}></div>
          </div>
        </div>
        
        <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <p>Please face the camera directly. Ensure good lighting and remove any items covering your face.</p>
          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <ShieldAlert size={16} color="var(--primary-color)"/> Anti-Spoofing Active
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <ShieldAlert size={16} color="var(--primary-color)"/> Liveness Detection On
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
