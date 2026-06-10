from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import users, attendance, hr
import uvicorn

# Create Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Attendance Platform API")

# Configure CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(attendance.router)
app.include_router(hr.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to Smart Attendance API"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
