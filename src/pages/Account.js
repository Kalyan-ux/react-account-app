// src/pages/Account.js
import React, { useState, useEffect } from "react";
import { getUser, saveUser, clearUser } from "../utils/storage";
import { useNavigate } from "react-router-dom";
import AlertBox from "../components/AlertBox";

function Account() {
  const nav = useNavigate();

  const [form, setForm] = useState({ name: "", email: "" });
  const [original, setOriginal] = useState({ name: "", email: "" });

  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [user, setUser] = useState(null);

  // password visibility toggles
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  // password rule state
  const [pwRules, setPwRules] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    digit: false,
    special: false,
  });

  useEffect(() => {
    const u = getUser();
    if (!u) {
      nav("/");
      return;
    }

    setUser(u);
    setForm({ name: u.name, email: u.email });
    setOriginal({ name: u.name, email: u.email });
  }, [nav]);

  // update live password rule checks
  useEffect(() => {
    const length = newPass.length >= 8;
    const uppercase = /[A-Z]/.test(newPass);
    const lowercase = /[a-z]/.test(newPass);
    const digit = /[0-9]/.test(newPass);
    const special = /[!@#$%^&*(),.?":{}|<>]/.test(newPass);

    setPwRules({ length, uppercase, lowercase, digit, special });
  }, [newPass]);

  const startEdit = () => {
    setEditMode(true);
    setAlert(null);
  };

  const cancelEdit = () => {
    setForm(original);
    setEditMode(false);
    setAlert(null);
  };

  const saveChanges = async () => {
    setAlert(null);

    if (!form.name.trim()) {
      return setAlert({ type: "danger", message: "Name cannot be empty." });
    }
    if (!form.email.trim()) {
      return setAlert({ type: "danger", message: "Email cannot be empty." });
    }

    try {
      setLoading(true);
      await new Promise((res) => setTimeout(res, 500));

      const updated = { ...user, name: form.name, email: form.email };

      saveUser(updated);
      setUser(updated);
      setOriginal(updated);

      setEditMode(false);
      setAlert({ type: "success", message: "Profile updated successfully!" });
    } catch {
      setAlert({ type: "danger", message: "Update failed. Try again." });
    } finally {
      setLoading(false);
    }
  };

  const changePassword = () => {
    setAlert(null);

    if (!oldPass) return setAlert({ type: "danger", message: "Enter your old password." });
    if (!newPass) return setAlert({ type: "danger", message: "Enter a new password." });

    if (!user || typeof user.password === "undefined") {
      return setAlert({ type: "danger", message: "No existing password found. Cannot change." });
    }

    if (oldPass !== user.password) {
      return setAlert({ type: "danger", message: "Old password is incorrect." });
    }

    // check rules
    const { length, uppercase, lowercase, digit, special } = pwRules;
    if (!(length && uppercase && lowercase && digit && special)) {
      return setAlert({
        type: "danger",
        message:
          "New password does not meet requirements. Make sure it is at least 8 characters and includes uppercase, lowercase, a digit, and a special character.",
      });
    }

    // all good — save
    const updated = { ...user, password: newPass };
    saveUser(updated);
    setUser(updated);

    setOldPass("");
    setNewPass("");
    setPwRules({ length: false, uppercase: false, lowercase: false, digit: false, special: false });

    setAlert({ type: "success", message: "Password updated successfully!" });
  };

  const handleLogout = () => {
    clearUser();
    nav("/");
  };

  // small helper to render rule line with tick/cross
  const RuleLine = ({ ok, text }) => (
    <div className={`small ${ok ? "text-success" : "text-danger"}`}>
      {ok ? "✓" : "✗"} {text}
    </div>
  );

  return (
    <div className="auth-wrapper">
      <div className="card shadow auth-card p-4">
        <h4 className="text-center mb-3">Account Information</h4>

        {alert && (
          <AlertBox type={alert.type} onClose={() => setAlert(null)}>
            {alert.message}
          </AlertBox>
        )}

        {/* Profile Fields */}
        <div className="mb-3">
          <label>Full Name</label>
          <input
            className="form-control"
            value={form.name}
            disabled={!editMode || loading}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="mb-3">
          <label>Email</label>
          <input
            className="form-control"
            value={form.email}
            disabled={!editMode || loading}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        {/* Profile Buttons */}
        {!editMode ? (
          <button className="btn btn-primary w-100" onClick={startEdit}>
            Edit Profile
          </button>
        ) : (
          <>
            <button
              className="btn btn-success w-100"
              onClick={saveChanges}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm"></span>
                  <span className="ms-2">Saving...</span>
                </>
              ) : (
                "Save Changes"
              )}
            </button>

            <button
              className="btn btn-outline-secondary w-100 mt-2"
              onClick={cancelEdit}
              disabled={loading}
            >
              Cancel
            </button>
          </>
        )}

        {/* Divider */}
        <hr className="my-4" />

        {/* Change Password */}
        <h5>Change Password</h5>

        <div className="mb-3 position-relative">
          <label>Old Password</label>
          <div className="input-group">
            <input
              type={showOld ? "text" : "password"}
              className="form-control"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
              placeholder="Enter current password"
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setShowOld((s) => !s)}
              aria-label={showOld ? "Hide old password" : "Show old password"}
            >
              {showOld ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="mb-3 position-relative">
          <label>New Password</label>
          <div className="input-group">
            <input
              type={showNew ? "text" : "password"}
              className="form-control"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="New password (min 8 chars, upper, lower, digit, special)"
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setShowNew((s) => !s)}
              aria-label={showNew ? "Hide new password" : "Show new password"}
            >
              {showNew ? "Hide" : "Show"}
            </button>
          </div>

          {/* live rule checklist */}
          <div className="mt-2">
            <RuleLine ok={pwRules.length} text="At least 8 characters" />
            <RuleLine ok={pwRules.uppercase} text="At least one uppercase letter (A-Z)" />
            <RuleLine ok={pwRules.lowercase} text="At least one lowercase letter (a-z)" />
            <RuleLine ok={pwRules.digit} text="At least one digit (0-9)" />
            <RuleLine ok={pwRules.special} text="At least one special character (!@#$%^&*)" />
          </div>
        </div>

        <button className="btn btn-warning w-100" onClick={changePassword}>
          Update Password
        </button>

        <button
          className="btn btn-danger w-100 mt-3"
          onClick={handleLogout}
          disabled={loading}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Account;
