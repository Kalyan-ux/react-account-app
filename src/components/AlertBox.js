import React from "react";

export default function AlertBox({ type = "info", children, onClose }) {
  return (
    <div className={`alert alert-${type} alert-dismissible fade show`} role="alert">
      {children}
      {onClose && (
        <button
          type="button"
          className="btn-close"
          onClick={onClose}
        ></button>
      )}
    </div>
  );
}
