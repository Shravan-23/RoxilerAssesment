// Assignment form rules

function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const value = email.trim();
  if (!value) return false;
  // reject any uppercase letter
  if (/[A-Z]/.test(value)) return false;
  // lowercase letters only + digits + common email symbols
  const re = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  return re.test(value);
}

function getEmailError(email) {
  if (!email || typeof email !== 'string' || !email.trim()) {
    return 'Email is required';
  }
  const value = email.trim();
  if (/[A-Z]/.test(value)) {
    return 'Email must be in lowercase letters only';
  }
  const re = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!re.test(value)) {
    return 'Please enter a valid email';
  }
  return null;
}

function normalizeEmail(email) {
  return String(email || '').trim();
}

function isValidPassword(password) {
  if (!password || password.length < 8 || password.length > 16) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  return hasUpper && hasSpecial;
}

function isValidName(name) {
  if (!name) return false;
  const len = name.trim().length;
  return len >= 20 && len <= 60;
}

function isValidAddress(address) {
  if (!address) return false;
  return address.trim().length > 0 && address.trim().length <= 400;
}

function validateUserPayload(body, { requirePassword = true } = {}) {
  const errors = [];
  const { name, email, address, password, role } = body;

  if (!isValidName(name)) {
    errors.push('Name must be between 20 and 60 characters');
  }
  const emailErr = getEmailError(email);
  if (emailErr) {
    errors.push(emailErr);
  }
  if (!isValidAddress(address)) {
    errors.push('Address is required and max 400 characters');
  }
  if (requirePassword) {
    if (!password || password.length < 8 || password.length > 16) {
      errors.push('Password must be 8-16 characters');
    } else if (!/[A-Z]/.test(password)) {
      errors.push('Password must include at least one uppercase letter (A-Z)');
    } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push(
        'Password must include at least one special character (e.g. @ # !)'
      );
    }
  }
  if (role && !['ADMIN', 'USER', 'STORE_OWNER'].includes(role)) {
    errors.push('Invalid role');
  }

  return errors;
}

function validatePasswordOnly(password) {
  if (!password || password.length < 8 || password.length > 16) {
    return 'Password must be 8-16 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter (A-Z)';
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return 'Password must include at least one special character (e.g. @ # !)';
  }
  return null;
}

module.exports = {
  isValidEmail,
  isValidPassword,
  isValidName,
  isValidAddress,
  normalizeEmail,
  getEmailError,
  validateUserPayload,
  validatePasswordOnly,
};
