import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import {
  normalizeEmail,
  validateSignupForm,
} from '../utils/validators';

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
  });
  const [fieldErr, setFieldErr] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErr((prev) => ({ ...prev, [key]: '' }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    const errs = validateSignupForm(form);
    setFieldErr(errs);
    if (Object.values(errs).some(Boolean)) {
      setError('');
      return;
    }

    setBusy(true);
    setError('');
    try {
      await api.post('/auth/signup', {
        ...form,
        email: normalizeEmail(form.email),
      });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <div className="auth-side-brand">
          <div className="brand-mark">R</div>
          RateMyStore
        </div>
        <div>
          <h2>Join and start rating stores near you.</h2>
          <p>
            Normal users can register here. Admins and store owners are added
            by the system administrator.
          </p>
        </div>
        <div className="auth-side-foot">Name must be 20–60 characters</div>
      </aside>

      <main className="auth-main">
        <form className="auth-card" onSubmit={onSubmit} noValidate>
          <h1>Create account</h1>
          <p className="muted">Fill in your details to get started.</p>
          {error && <div className="err">{error}</div>}
          <label>
            Full name
            <input
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              minLength={20}
              maxLength={60}
              placeholder="At least 20 characters"
              required
            />
            <span className="hint">20–60 characters</span>
            {fieldErr.name && <span className="field-err">{fieldErr.name}</span>}
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="name@example.com"
              autoCapitalize="off"
              autoCorrect="off"
              required
            />
            <span className="hint">Lowercase letters only (e.g. user@mail.com)</span>
            {fieldErr.email && <span className="field-err">{fieldErr.email}</span>}
          </label>
          <label>
            Address
            <textarea
              value={form.address}
              onChange={(e) => setField('address', e.target.value)}
              maxLength={400}
              rows={3}
              required
            />
            <span className="hint">Max 400 characters</span>
            {fieldErr.address && (
              <span className="field-err">{fieldErr.address}</span>
            )}
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(e) => setField('password', e.target.value)}
              required
            />
            <span className="hint">
              8–16 chars · needs 1 UPPERCASE letter · needs 1 special char (@#!)
            </span>
            {fieldErr.password && (
              <span className="field-err">{fieldErr.password}</span>
            )}
          </label>
          <button type="submit" disabled={busy}>
            {busy ? 'Creating...' : 'Sign up'}
          </button>
          <p className="center">
            Already registered? <Link to="/login">Login</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
