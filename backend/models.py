from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from database import Base
import datetime
import json

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String, unique=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    role = Column(String, default="Employee")
    department = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    face_registration = relationship("FaceRegistration", back_populates="user", uselist=False)
    attendance_logs = relationship("AttendanceLog", back_populates="user")

class FaceRegistration(Base):
    __tablename__ = "face_registrations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    encoding_data = Column(String) # Store as JSON string for SQLite MVP
    s3_image_key = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="face_registration")
    
    def set_encoding(self, encoding_list):
        self.encoding_data = json.dumps(encoding_list)
        
    def get_encoding(self):
        return json.loads(self.encoding_data) if self.encoding_data else []

class AttendanceLog(Base):
    __tablename__ = "attendance_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    location_lat = Column(Float, nullable=True)
    location_lon = Column(Float, nullable=True)
    liveness_score = Column(Float, nullable=True)
    emotion = Column(String, nullable=True)
    mask_status = Column(Boolean, default=False)
    glasses_status = Column(Boolean, default=False)
    s3_snapshot_key = Column(String, nullable=True)

    user = relationship("User", back_populates="attendance_logs")
