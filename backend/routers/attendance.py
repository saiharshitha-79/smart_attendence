from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from database import get_db
from models import User, FaceRegistration, AttendanceLog
from cv_pipeline import analyze_frame
from pydantic import BaseModel
from typing import List, Optional
import datetime

router = APIRouter(prefix="/attendance", tags=["Attendance"])

class FaceRegisterRequest(BaseModel):
    user_id: int
    image_base64: str

class AttendanceMarkRequest(BaseModel):
    image_base64: str
    location_lat: Optional[float] = None
    location_lon: Optional[float] = None

class AttendanceLogResponse(BaseModel):
    id: int
    user_id: int
    timestamp: datetime.datetime
    liveness_score: float
    emotion: str
    mask_status: bool
    glasses_status: bool
    
    class Config:
        from_attributes = True

@router.post("/register")
def register_face(req: FaceRegisterRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == req.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    analysis = analyze_frame(req.image_base64)
    if not analysis["face_detected"]:
        raise HTTPException(status_code=400, detail="No face detected in the image")
        
    # Create or update registration
    registration = db.query(FaceRegistration).filter(FaceRegistration.user_id == req.user_id).first()
    if not registration:
        registration = FaceRegistration(user_id=req.user_id)
        db.add(registration)
        
    registration.set_encoding(analysis["face_encoding"])
    db.commit()
    return {"message": "Face registered successfully"}

@router.post("/mark", response_model=AttendanceLogResponse)
def mark_attendance(req: AttendanceMarkRequest, db: Session = Depends(get_db)):
    # Load all registered encodings to compare against
    registrations = db.query(FaceRegistration).all()
    registered_encodings = {reg.user_id: reg.get_encoding() for reg in registrations if reg.encoding_data}
    
    analysis = analyze_frame(req.image_base64, registered_encodings)
    
    if not analysis["face_detected"]:
        raise HTTPException(status_code=400, detail="No face detected")
        
    if not analysis["recognized_user_id"]:
        raise HTTPException(status_code=401, detail="Face not recognized. Please register first.")
        
    if analysis["liveness_score"] < 0.5:
        raise HTTPException(status_code=403, detail="Liveness check failed. Spoofing detected.")
        
    # Mark attendance
    log = AttendanceLog(
        user_id=analysis["recognized_user_id"],
        location_lat=req.location_lat,
        location_lon=req.location_lon,
        liveness_score=analysis["liveness_score"],
        emotion=analysis["emotion"],
        mask_status=analysis["mask_status"],
        glasses_status=analysis["glasses_status"]
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log

@router.get("/logs", response_model=List[AttendanceLogResponse])
def get_attendance_logs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    logs = db.query(AttendanceLog).order_by(AttendanceLog.timestamp.desc()).offset(skip).limit(limit).all()
    return logs
