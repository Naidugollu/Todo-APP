// src/components/Register.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Register() {
  // ✅ Form state for name, email, password
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  // ✅ Handle form submission
  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      // ✅ Redirect to login on success
      navigate("/");
    } catch (error) {
      // ✅ Show meaningful alerts
      if (error.response && error.response.status === 400) {
        alert("Email already registered");
      } else {
        alert("Registration failed");
      }
    }
  };

  return (
    <div className="form-container">
      <h2>Register</h2>

      <form onSubmit={handleRegister}>
        {/* ✅ Name Field */}
        <div className="form-group">
          <label>Name: </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
            required
          />
        </div>

        {/* ✅ Email Field */}
        <div className="form-group">
          <label>Email: </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            required
          />
        </div>

        {/* ✅ Password Field */}
        <div className="form-group">
          <label>Password: </label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            required
          />
        </div>

        {/* ✅ Register Button */}
        <button type="submit" className="primary-btn">Register</button>
      </form>

      {/* ✅ Navigation Link */}
      <p className="link-text">
        Already have an account?{" "}
        <span onClick={() => navigate("/")}>
          Login here
        </span>
      </p>
    </div>
  );
}

export default Register;
