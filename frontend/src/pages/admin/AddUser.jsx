import { useState } from 'react';
import api from '../../api';
import Navbar from '../../components/Navbar';
import {
  checkAddress,
  checkEmail,
  checkName,
  checkPassword,
  normalizeEmail,
} from '../../utils/validators';

export default function AddUser() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    role: 'USER',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  function setField(k, v) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    const errs = [
      checkName(form.name),
      checkEmail(form.email),
      checkAddress(form.address),
      checkPassword(form.password),
    ].filter(Boolean);
    if (errs.length) {
      setError(errs[0]);
      return;
    }
    try {
      await api.post('/admin/users', {
        ...form,
        email: normalizeEmail(form.email),
      });
      setMsg('User created successfully');
      setForm({
        name: '',
        email: '',
        address: '',
        password: '',
        role: 'USER',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create user');
    }
  }

  return (
    <>
      <Navbar />
      <div className="page narrow">
        <div className="page-head">
          <h2>Add user</h2>
          <p>Create a normal user, admin, or store owner account.</p>
        </div>
        <form className="panel form" onSubmit={onSubmit}>
          {error && <div className="err">{error}</div>}
          {msg && <div className="ok">{msg}</div>}
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              autoCapitalize="off"
              required
            />
            <span className="hint">Lowercase letters only</span>
          </label>
          <label>
            Address
            <textarea
              value={form.address}
              onChange={(e) => setField('address', e.target.value)}
              rows={3}
              required
            />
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
              8–16 chars · 1 UPPERCASE letter · 1 special char (@#!)
            </span>
          </label>
          <label>
            Role
            <select
              value={form.role}
              onChange={(e) => setField('role', e.target.value)}
            >
              <option value="USER">Normal User</option>
              <option value="ADMIN">Admin</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          </label>
          <button type="submit">Create user</button>
        </form>
      </div>
    </>
  );
}
