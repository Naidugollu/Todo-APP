// src/components/Login.jsx

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Login() {
  // ✅ Local state for form inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  // ✅ Handle login submission
  const handleLogin = async (e) => {
    e.preventDefault();

    // ✅ Send as form data (required by FastAPI Form(...))
    const formData = new URLSearchParams();
    formData.append("email", email);
    formData.append("password", password);

    try {
      // ✅ POST request to backend
      const response = await api.post("/auth/login", formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      // ✅ Save token & user info to localStorage
      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("name", response.data.name);
      localStorage.setItem("lastActivity", Date.now().toString());

      // ✅ Redirect to tasks page
      navigate("/tasks");
    } catch (error) {
      // ✅ Show error alert if login fails
      alert("Invalid credentials or server error");
    }
  };

  return (
    <div className="form-container">
      <h2>Login</h2>

      {/* ✅ Login form */}
      <form onSubmit={handleLogin}>
        {/* ✅ Email input */}
        <div className="form-group">
          <label>Email: </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* ✅ Password input */}
        <div className="form-group">
          <label>Password: </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {/* ✅ Submit button */}
        <button type="submit" className="primary-btn">Login</button>
      </form>

      {/* ✅ Redirect to registration */}
      <p className="link-text">
        Don't have an account?{" "}
        <span onClick={() => navigate("/register")}>
          Register here
        </span>
      </p>
    </div>
  );
}

export default Login;
