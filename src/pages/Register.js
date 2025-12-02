// src/pages/Register.js
import React, { useState, useEffect } from "react";
import { saveUser } from "../utils/storage";
import { isValidEmail } from "../utils/validators";
import { useNavigate, Link } from "react-router-dom";
import AlertBox from "../components/AlertBox";

function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  // visibility toggles
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // password rule states
  const [pwRules, setPwRules] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    digit: false,
    special: false,
  });
  

  // update password rules on typing
  useEffect(() => {
    const pass = form.password;

    setPwRules({
      length: pass.length >= 8,
      uppercase: /[A-Z]/.test(pass),
      lowercase: /[a-z]/.test(pass),
      digit: /[0-9]/.test(pass),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(pass),
    });
  }, [form.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (!form.name.trim()) {
      return setAlert({ type: "danger", message: "Full name is required." });
    }
    if (!isValidEmail(form.email)) {
      return setAlert({ type: "danger", message: "Please enter a valid email." });
    }

    const { length, uppercase, lowercase, digit, special } = pwRules;
    if (!(length && uppercase && lowercase && digit && special)) {
      return setAlert({
        type: "danger",
        message:
          "Password must be at least 8 characters and include uppercase, lowercase, a digit, and a special character.",
      });
    }

    if (form.password !== form.confirmPassword) {
      return setAlert({ type: "danger", message: "Passwords do not match." });
    }

    try {
      setLoading(true);
      await new Promise((res) => setTimeout(res, 800)); // simulate

      saveUser({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      setAlert({ type: "success", message: "Registration successful!" });

      setTimeout(() => nav("/"), 800);
    } catch {
      setAlert({ type: "danger", message: "Registration failed. Try again." });
    } finally {
      setLoading(false);
    }
  };

  const RuleLine = ({ ok, text }) => (
    <div className={`small ${ok ? "text-success" : "text-danger"}`}>
      {ok ? "✓" : "✗"} {text}
    </div>
  );

  return (
    <div className="auth-wrapper">
      <div className="card shadow auth-card p-4">
        <h4 className="text-center mb-3">Register</h4>

        {alert && (
          <AlertBox type={alert.type} onClose={() => setAlert(null)}>
            {alert.message}
          </AlertBox>
        )}

        <form onSubmit={handleSubmit}>
          {/* NAME */}
          <div className="mb-3">
            <label>Full Name</label>
            <input
              className="form-control"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              disabled={loading}
            />
          </div>

          {/* EMAIL */}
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

          {/* PASSWORD */}
          <div className="mb-3">
            <label>Password</label>
            <div className="input-group">
              <input
                className="form-control"
                type={showPass ? "text" : "password"}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                disabled={loading}
                placeholder="Create a strong password"
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPass(!showPass)}
                disabled={loading}
              >
                {showPass ? <i className="bi bi-eye-slash"></i> : <i className="bi bi-eye"></i>}
              </button>
            </div>

            {/* Password Rules */}
            <div className="mt-2">
              <RuleLine ok={pwRules.length} text="At least 8 characters" />
              <RuleLine ok={pwRules.uppercase} text="At least one uppercase letter (A-Z)" />
              <RuleLine ok={pwRules.lowercase} text="At least one lowercase letter (a-z)" />
              <RuleLine ok={pwRules.digit} text="At least one digit (0-9)" />
              <RuleLine ok={pwRules.special} text="At least one special character (!@#$%^&*)" />
            </div>
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="mb-3">
            <label>Confirm Password</label>
            <div className="input-group">
              <input
                className="form-control"
                type={showConfirm ? "text" : "password"}
                required
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
                disabled={loading}
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowConfirm(!showConfirm)}
                disabled={loading}
              >
                {showConfirm ? (
                  <i className="bi bi-eye-slash"></i>
                ) : (
                  <i className="bi bi-eye"></i>
                )}
              </button>
            </div>
          </div>

          {/* BUTTON */}
          <button
            className="btn btn-success w-100"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm"></span>
                <span className="ms-2">Registering...</span>
              </>
            ) : (
              "Register"
            )}
          </button>

          <p className="text-center mt-3">
            Already have an account? <Link to="/">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;
