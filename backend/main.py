# File: backend/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import create_db_and_tables
from auth import router as auth_router
from tasks import router as task_router
import models

app = FastAPI()

# ✅ Enable CORS so frontend (React) can call the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # or ["http://localhost:5173"] if you want to restrict later
    allow_credentials=True,
    allow_methods=["*"],          # ✅ Allows POST, GET, PUT, DELETE, OPTIONS
    allow_headers=["*"],          # ✅ Allows Authorization, Content-Type, etc.
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

# ✅ Register Routers
app.include_router(auth_router)
app.include_router(task_router)

@app.get("/")
def read_root():
    return {"message": "Backend is running with models & auth!"}



