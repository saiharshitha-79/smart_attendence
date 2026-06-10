from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import User, AttendanceLog
from utils.pdf_generator import generate_attendance_report
from fastapi.responses import FileResponse

router = APIRouter(prefix="/hr", tags=["HR"])

@router.get("/report/weekly")
def download_weekly_report(db: Session = Depends(get_db)):
    logs = db.query(AttendanceLog).all()
    users = db.query(User).all()
    
    pdf_path = generate_attendance_report(logs, users, "weekly_attendance.pdf")
    return FileResponse(pdf_path, media_type='application/pdf', filename="Weekly_Attendance.pdf")

@router.post("/sync_payroll")
def sync_payroll(db: Session = Depends(get_db)):
    # Mocking a payroll sync with Workday/ADP
    logs = db.query(AttendanceLog).filter(AttendanceLog.liveness_score >= 0.5).all()
    # In a real app, calculate hours from entry/exit logs and hit ADP API
    hours_calculated = len(logs) * 8 # rough mock
    return {"status": "Success", "message": f"Successfully synced {hours_calculated} working hours to ADP Payroll System."}
