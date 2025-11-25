// src/components/TaskForm.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";

function TaskForm() {
  // ✅ If an ID is present in the URL, it means we are editing
  const { id } = useParams();
  const navigate = useNavigate();

  // ✅ Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("pending"); // default

  // ✅ True when editing an existing task
  const isEditing = Boolean(id);

  // ✅ Load task data when editing
  useEffect(() => {
    if (isEditing) {
      fetchTask();
    }
  }, [isEditing]);

  // ✅ Fetch a single task to prefill data in form
  const fetchTask = async () => {
    try {
      const response = await api.get(`/tasks/${id}`);
      const task = response.data;
      setTitle(task.title);
      setDescription(task.description || "");
      setStatus(task.status || "pending");
    } catch (err) {
      console.error("Error fetching task for edit", err);
    }
  };

  // ✅ Handle create / update
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = { title, description, status };

    try {
      if (isEditing) {
        await api.put(`/tasks/${id}`, payload);
      } else {
        await api.post("/tasks", payload);
      }
      navigate("/tasks");
    } catch (err) {
      console.error("Error creating/updating task", err);
    }
  };

  return (
    <div className="form-container task-form-container">
      {/* ✅ Title changes based on create or edit */}
      <h2>{isEditing ? "Edit Task" : "Create Task"}</h2>

      <form onSubmit={handleSubmit}>
        {/* ✅ Title Input */}
        <div className="form-group">
          <label>Title: </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* ✅ Description Input */}
        <div  className="form-group">
          <label>Description: </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* ✅ Status Dropdown */}
        <div className="form-group">
          <label>Status: </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In-Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* ✅ Submit Button */}
        <button type="submit" className="primary-btn">
          {isEditing ? "Update Task" : "Create Task"}
        </button>
      </form>
    </div>
  );
}

export default TaskForm;
