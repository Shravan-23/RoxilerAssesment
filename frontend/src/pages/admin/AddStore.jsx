import { useEffect, useState } from 'react';
import api from '../../api';
import Navbar from '../../components/Navbar';
import {
  checkAddress,
  checkEmail,
  checkName,
  checkPassword,
} from '../../utils/validators';

export default function AddStore() {
  const [mode, setMode] = useState('withOwner');
  const [owners, setOwners] = useState([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const [simple, setSimple] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: '',
  });

  const [combo, setCombo] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    storeName: '',
    storeEmail: '',
    storeAddress: '',
  });

  useEffect(() => {
    api
      .get('/admin/users', { params: { role: 'STORE_OWNER' } })
      .then((res) => setOwners(res.data.users))
      .catch(() => {});
  }, []);

  async function submitSimple(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    const errs = [
      checkName(simple.name),
      checkEmail(simple.email),
      checkAddress(simple.address),
    ].filter(Boolean);
    if (errs.length) {
      setError(errs[0]);
      return;
    }
    try {
      await api.post('/admin/stores', {
        ...simple,
        ownerId: simple.ownerId ? Number(simple.ownerId) : null,
      });
      setMsg('Store added');
      setSimple({ name: '', email: '', address: '', ownerId: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed');
    }
  }

  async function submitCombo(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    const errs = [
      checkName(combo.name),
      checkEmail(combo.email),
      checkAddress(combo.address),
      checkPassword(combo.password),
      checkName(combo.storeName),
      checkEmail(combo.storeEmail),
      checkAddress(combo.storeAddress),
    ].filter(Boolean);
    if (errs.length) {
      setError(errs[0]);
      return;
    }
    try {
      await api.post('/admin/stores-with-owner', combo);
      setMsg('Store and owner created');
      setCombo({
        name: '',
        email: '',
        address: '',
        password: '',
        storeName: '',
        storeEmail: '',
        storeAddress: '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed');
    }
  }

  return (
    <>
      <Navbar />
      <div className="page narrow">
        <div className="page-head">
          <h2>Add store</h2>
          <p>Register a store with a new owner, or link an existing owner.</p>
        </div>
        <div className="tabs">
          <button
            type="button"
            className={mode === 'withOwner' ? 'active' : ''}
            onClick={() => setMode('withOwner')}
          >
            New owner + store
          </button>
          <button
            type="button"
            className={mode === 'existing' ? 'active' : ''}
            onClick={() => setMode('existing')}
          >
            Existing owner
          </button>
        </div>

        {error && <div className="err">{error}</div>}
        {msg && <div className="ok">{msg}</div>}

        {mode === 'withOwner' ? (
          <form className="panel form" onSubmit={submitCombo}>
            <h3>Owner details</h3>
            <label>
              Name
              <input
                value={combo.name}
                onChange={(e) => setCombo({ ...combo, name: e.target.value })}
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={combo.email}
                onChange={(e) => setCombo({ ...combo, email: e.target.value })}
                autoCapitalize="off"
                required
              />
              <span className="hint">Lowercase letters only</span>
            </label>
            <label>
              Address
              <textarea
                value={combo.address}
                onChange={(e) =>
                  setCombo({ ...combo, address: e.target.value })
                }
                rows={2}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={combo.password}
                onChange={(e) =>
                  setCombo({ ...combo, password: e.target.value })
                }
                required
              />
            </label>
            <h3>Store details</h3>
            <label>
              Store name
              <input
                value={combo.storeName}
                onChange={(e) =>
                  setCombo({ ...combo, storeName: e.target.value })
                }
                required
              />
            </label>
            <label>
              Store email
              <input
                type="email"
                value={combo.storeEmail}
                onChange={(e) =>
                  setCombo({ ...combo, storeEmail: e.target.value })
                }
                autoCapitalize="off"
                required
              />
              <span className="hint">Lowercase letters only</span>
            </label>
            <label>
              Store address
              <textarea
                value={combo.storeAddress}
                onChange={(e) =>
                  setCombo({ ...combo, storeAddress: e.target.value })
                }
                rows={2}
                required
              />
            </label>
            <button type="submit">Create</button>
          </form>
        ) : (
          <form className="panel form" onSubmit={submitSimple}>
            <label>
              Store name
              <input
                value={simple.name}
                onChange={(e) => setSimple({ ...simple, name: e.target.value })}
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={simple.email}
                onChange={(e) =>
                  setSimple({ ...simple, email: e.target.value })
                }
                autoCapitalize="off"
                required
              />
              <span className="hint">Lowercase letters only</span>
            </label>
            <label>
              Address
              <textarea
                value={simple.address}
                onChange={(e) =>
                  setSimple({ ...simple, address: e.target.value })
                }
                rows={2}
                required
              />
            </label>
            <label>
              Owner (optional)
              <select
                value={simple.ownerId}
                onChange={(e) =>
                  setSimple({ ...simple, ownerId: e.target.value })
                }
              >
                <option value="">No owner</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.email})
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Add store</button>
          </form>
        )}
      </div>
    </>
  );
}
