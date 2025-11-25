# File: backend/tasks.py

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Dict, Any

from database import get_session
from models import Task, TaskCreate, TaskRead, User
from auth import get_current_user, require_admin

router = APIRouter(prefix="/tasks", tags=["Tasks"])


# CREATE Task — user creates only for themselves
@router.post("/", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(
    task_data: TaskCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    task = Task(
        title=task_data.title,
        description=task_data.description,
        status=task_data.status or "todo",
        user_id=current_user.id,  # assign server-side
    )
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


# GET all tasks (admin sees all; normal user sees own)
# Return a list of dicts with user_name included (admin) and for users include their user_name too.
@router.get("/", response_model=List[Dict[str, Any]])
def get_tasks(session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    # If admin -> select all tasks with their users
    if current_user.role == "admin":
        # returns list of (Task, User) tuples
        rows = session.exec(
            select(Task, User).join(User, Task.user_id == User.id)
        ).all()

        result = [
            {
                "id": task.id,
                "title": task.title,
                "description": task.description,
                "status": task.status,
                "user_id": task.user_id,
                "user_name": user.name if user else None,
            }
            for task, user in rows
        ]
        return result

    # Normal user -> return only their tasks, include their name
    rows = session.exec(
        select(Task, User)
        .where(Task.user_id == current_user.id)
        .join(User, Task.user_id == User.id)
    ).all()

    result = [
        {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "status": task.status,
            "user_id": task.user_id,
            "user_name": user.name if user else None,
        }
        for task, user in rows
    ]
    return result


# GET single task by ID (admin or owner)
@router.get("/{task_id}", response_model=TaskRead)
def get_task(task_id: int, session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if current_user.role != "admin" and task.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this task")
    return task


# UPDATE task (use TaskCreate as input model)
@router.put("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: int,
    task_data: TaskCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    if task.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update"
        )

    task.title = task_data.title
    task.description = task_data.description
    task.status = task_data.status or task.status
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


# DELETE task (admin or owner)
@router.delete("/{task_id}")
def delete_task(task_id: int, session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    if task.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete"
        )

    session.delete(task)
    session.commit()
    return {"message": "Task deleted successfully"}


# Optional admin-only endpoint (keeps compatibility)
@router.get("/admin/all", response_model=List[Dict[str, Any]])
def get_all_tasks_admin(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_admin)
):
    rows = session.exec(select(Task, User).join(User, Task.user_id == User.id)).all()
    return [
        {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "status": task.status,
            "user_id": task.user_id,
            "user_name": user.name if user else None
        }
        for task, user in rows
    ]
