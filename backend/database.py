# File: backend/database.py (UPDATED)

from sqlmodel import SQLModel, create_engine, Session

# Database file name
DATABASE_URL = "sqlite:///database.db"

# Create database engine
engine = create_engine(DATABASE_URL, echo=True)

# Function to create tables
def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

# ✅ NEW: Dependency function for getting a DB session (used by FastAPI)
def get_session():
    with Session(engine) as session:
        yield session
