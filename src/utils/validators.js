// src/utils/validators.js
export const isValidEmail = (email) => {
  // simple email regex
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

export const isStrongPassword = (password) => {
  // simple rule: minimum 6 characters (you can increase)
  return typeof password === "string" && password.length >= 6;
};
