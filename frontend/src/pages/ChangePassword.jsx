import { useState } from 'react';
import api from '../api';
import { checkPassword } from '../utils/validators';
import Navbar from '../components/Navbar';

export default function ChangePassword() {
  const [oldPassword, setOld] = useState('');
  const [newPassword, setNew] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    const err = checkPassword(newPassword);
    if (err) {
      setError(err);
      return;
    }
    try {
      const res = await api.put('/auth/password', { oldPassword, newPassword });
      setMsg(res.data.message);
      setOld('');
      setNew('');
    } catch (ex) {
      setError(ex.response?.data?.message || 'Update failed');
    }
  }

  return (
    <>
      <Navbar />
      <div className="page narrow">
        <div className="page-head">
          <h2>Change password</h2>
          <p>Use a strong password with an uppercase letter and special character.</p>
        </div>
        <form className="panel form" onSubmit={onSubmit}>
          {error && <div className="err">{error}</div>}
          {msg && <div className="ok">{msg}</div>}
          <label>
            Current password
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOld(e.target.value)}
              required
            />
          </label>
          <label>
            New password
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNew(e.target.value)}
              required
            />
            <span className="hint">
              8–16 chars · 1 UPPERCASE letter · 1 special char (@#!)
            </span>
          </label>
          <button type="submit">Update password</button>
        </form>
      </div>
    </>
  );
}
