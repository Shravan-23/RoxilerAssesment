import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkEmail, normalizeEmail } from '../utils/validators';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const emailErr = checkEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    setBusy(true);
    try {
      const u = await login(normalizeEmail(email), password);
      if (u.role === 'ADMIN') navigate('/admin');
      else if (u.role === 'STORE_OWNER') navigate('/owner');
      else navigate('/user/stores');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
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
          <h2>Find good stores. Leave honest ratings.</h2>
          <p>
            One account for shoppers, store owners and admins. Sign in to
            continue where you left off.
          </p>
        </div>
        <div className="auth-side-foot">Built for the store ratings challenge</div>
      </aside>

      <main className="auth-main">
        <form className="auth-card" onSubmit={onSubmit}>
          <h1>Welcome back</h1>
          <p className="muted">Enter your email and password to log in.</p>
          {error && <div className="err">{error}</div>}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoCapitalize="off"
              autoCorrect="off"
              required
            />
            <span className="hint">Lowercase letters only</span>
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <button type="submit" disabled={busy}>
            {busy ? 'Signing in...' : 'Login'}
          </button>
          <p className="center">
            New here? <Link to="/signup">Create an account</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
