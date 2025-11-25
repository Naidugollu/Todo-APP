// src/components/TaskList.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function TaskList() {
  // ✅ Local state
  const [tasks, setTasks] = useState([]);
  const [role, setRole] = useState(null);
  const [userName, setUserName] = useState("User");
  const navigate = useNavigate();

  // ✅ Fetch user info & tasks on first load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    // ✅ Get username from localStorage
    const savedName = localStorage.getItem("name") || "User";
    setUserName(savedName);

    // ✅ Decode user role from token or use fallback
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setRole(payload.role);
    } catch {
      const savedRole = localStorage.getItem("role");
      setRole(savedRole);
    }

    // ✅ Fetch tasks
    fetchTasks();
  }, [navigate]);

  // ✅ Auto-logout feature (runs once on mount)
  useEffect(() => {
    const checkAutoLogout = () => {
      const lastActivity = localStorage.getItem("lastActivity");
      const oneHour = 60 * 60 * 1000; // 1 hour in ms

      // ✅ If first visit, set lastActivity
      if (!lastActivity) {
        localStorage.setItem("lastActivity", Date.now().toString());
        return;
      }

      // ✅ Logout if inactive too long
      if (Date.now() - Number(lastActivity) > oneHour) {
        localStorage.removeItem("token");
        localStorage.removeItem("name");
        localStorage.removeItem("role");
        localStorage.removeItem("lastActivity");
        navigate("/");
      } else {
        // ✅ Refresh last activity time
        localStorage.setItem("lastActivity", Date.now().toString());
      }
    };

    checkAutoLogout();
  }, [navigate]);

  // ✅ API call for tasks
  const fetchTasks = async () => {
    try {
      const response = await api.get("/tasks");
      setTasks(response.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  // ✅ Edit task
  const handleEdit = (id) => {
    navigate(`/tasks/edit/${id}`);
  };

  // ✅ Delete task
  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  // ✅ Manual logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    localStorage.removeItem("role");
    localStorage.removeItem("lastActivity");
    navigate("/");
  };

  return (
    <div className="page-container">
      {/* ✅ Top bar */}
      <div className="top-bar">
        <div style={{ fontWeight: "bold" }}>Welcome, {userName}</div>
        <button onClick={handleLogout}>
          Logout
        </button>
      </div>

      <h2 style={{ marginBottom: "20px" }}>Task List</h2>

      {/* ✅ Create Task */}
      <button className="create-task-btn"
        onClick={() => navigate("/tasks/new")}
      >
        + Create Task
      </button>

      <div className="table-wrapper">
      {/* ✅ Task Table */}
      <table border="1" cellPadding="8" width="100%">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Description</th>
            {role === "admin" && (
              <>
                <th>User ID</th>
                <th>User Name</th>
              </>
            )}
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.id}</td>
                <td>{task.title}</td>
                <td>{task.description}</td>
                {role === "admin" && (
                  <>
                    <td>{task.user_id}</td>
                    <td>{task.user_name}</td>
                  </>
                )}
                <td>{task.status}</td>
                <td className="actions-cell">
                  <button className="action-btn edit-btn" onClick={() => handleEdit(task.id)}>Edit</button>
                  <button className="action-btn delete-btn" onClick={() => handleDelete(task.id)} style={{ marginLeft: "10px" }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={role === "admin" ? 7 : 5} style={{ textAlign: "center", padding: "15px" }}>
                No tasks found
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </div>
  );
}

export default TaskList;
