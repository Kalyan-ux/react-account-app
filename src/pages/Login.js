// src/pages/Login.js
import React, { useState } from "react";
import { getUser } from "../utils/storage";
import { isValidEmail } from "../utils/validators";
import { useNavigate, Link } from "react-router-dom";
import AlertBox from "../components/AlertBox";

function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const [showPass, setShowPass] = useState(false); // NEW: toggle state

  const savedUser = getUser();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (!isValidEmail(form.email)) {
      return setAlert({ type: "danger", message: "Enter a valid email." });
    }
    if (!form.password) {
      return setAlert({ type: "danger", message: "Password is required." });
    }

    try {
      setLoading(true);
      await new Promise((res) => setTimeout(res, 600));

      if (!savedUser) {
        return setAlert({
          type: "danger",
          message: "No user found. Please register first.",
        });
      }

      if (savedUser.email !== form.email || savedUser.password !== form.password) {
        return setAlert({ type: "danger", message: "Invalid email or password." });
      }

      setAlert({ type: "success", message: "Login successful! Redirecting..." });
      setTimeout(() => nav("/account"), 700);
    } catch (err) {
      setAlert({ type: "danger", message: "Login failed. Try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card shadow auth-card p-4">
        <h4 className="text-center mb-3">Login</h4>

        {alert && (
          <AlertBox type={alert.type} onClose={() => setAlert(null)}>
            {alert.message}
          </AlertBox>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div className="mb-3">
            <label>Email</label>
            <input
              className="form-control"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              disabled={loading}
            />
          </div>

          {/* Password with visibility toggle */}
          <div className="mb-3">
            <label>Password</label>
            <div className="input-group">
              <input
                className="form-control"
                type={showPass ? "text" : "password"}  // ← toggle
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                disabled={loading}
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPass(!showPass)}
                disabled={loading}
              >
                {showPass ? (
                  <i className="bi bi-eye-slash"></i>
                ) : (
                  <i className="bi bi-eye"></i>
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button className="btn btn-primary w-100" type="submit" disabled={loading}>
            {loading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                ></span>
                <span className="ms-2">Logging in...</span>
              </>
            ) : (
              "Login"
            )}
          </button>

          <p className="text-center mt-3">
            Don't have an account? <Link to="/register">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;
