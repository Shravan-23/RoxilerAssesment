// Assignment rules:
// Name 20-60 | Address max 400 | Password 8-16 + uppercase + special
// Email: valid format AND lowercase letters only (no A-Z)

export function checkName(name) {
  const len = (name || '').trim().length;
  if (len < 20 || len > 60) return 'Name must be 20-60 characters';
  return '';
}

export function checkEmail(email) {
  const value = String(email || '').trim();
  if (!value) return 'Email is required';

  if (/[A-Z]/.test(value)) {
    return 'Email must be in lowercase letters only';
  }

  // only a-z, digits, and common email symbols
  const re = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!re.test(value)) return 'Enter a valid email address';
  return '';
}

export function normalizeEmail(email) {
  return String(email || '').trim();
}

export function checkAddress(address) {
  const len = (address || '').trim().length;
  if (!len) return 'Address is required';
  if (len > 400) return 'Address max 400 characters';
  return '';
}

export function checkPassword(password) {
  if (!password || password.length < 8 || password.length > 16) {
    return 'Password must be 8-16 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter (A-Z)';
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    return 'Password must include at least one special character (e.g. @ # !)';
  }
  return '';
}

export function validateSignupForm(form) {
  return {
    name: checkName(form.name),
    email: checkEmail(form.email),
    address: checkAddress(form.address),
    password: checkPassword(form.password),
  };
}
