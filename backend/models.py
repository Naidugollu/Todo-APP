# File: backend/models.py (UPDATED)

from sqlmodel import SQLModel, Field, Relationship
from sqlalchemy import Column, Integer, String
from typing import Optional, List  # For type hints

# -----------------
# 1. Task Model (Secondary entity for CRUD)
# -----------------
class Task(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    description: Optional[str] = None

    # Foreign Key → Associates a task with a specific user
    user_id: Optional[int] = Field(default=None, foreign_key="user.id", nullable=False)
    status: str = Field(default="todo", nullable=False)
    # Relationship → Connect this Task to a User object (not a DB column)
    creator: "User" = Relationship(back_populates="tasks")


# -----------------
# 2. User Model (Authentication Entity)
# -----------------
class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(nullable=False)   # ✅ NEW
    email: str = Field(unique=True, index=True, nullable=False)
    hashed_password: str = Field(nullable=False)
    role: str = Field(default="user", nullable=False)
    tasks: List["Task"] = Relationship(back_populates="creator")

# ✅ Request model for creating a Task
class TaskCreate(SQLModel):
    title: str
    description: Optional[str] = None
    status: Optional[str] = "todo"

# ✅ Response model for returning a Task
class TaskRead(SQLModel):
    id: int
    title: str
    description: Optional[str] = None
    user_id: int   # ✅ Now included in response
    status: str

