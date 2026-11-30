import { useEffect, useState } from 'react';
import api from '../../api';
import Navbar from '../../components/Navbar';

export default function StoresPage() {
  const [stores, setStores] = useState([]);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [draft, setDraft] = useState({});

  async function load() {
    try {
      const res = await api.get('/user/stores', {
        params: { name, address, sortBy, order },
      });
      setStores(res.data.stores);
      const next = {};
      res.data.stores.forEach((s) => {
        next[s.id] = s.userRating || '';
      });
      setDraft(next);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load stores');
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  function search(e) {
    e.preventDefault();
    load();
  }

  function toggleSort(field) {
    if (sortBy === field) setOrder((o) => (o === 'ASC' ? 'DESC' : 'ASC'));
    else {
      setSortBy(field);
      setOrder('ASC');
    }
  }

  function arrow(field) {
    if (sortBy !== field) return '';
    return order === 'ASC' ? ' ↑' : ' ↓';
  }

  async function submitRating(store) {
    setError('');
    setMsg('');
    const value = Number(draft[store.id]);
    if (!value || value < 1 || value > 5) {
      setError('Pick a rating from 1 to 5');
      return;
    }
    try {
      if (store.userRating) {
        await api.put(`/user/ratings/${store.id}`, { rating: value });
        setMsg('Rating updated');
      } else {
        await api.post('/user/ratings', { storeId: store.id, rating: value });
        setMsg('Rating submitted');
      }
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save rating');
    }
  }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-head">
          <h2>Browse stores</h2>
          <p>Search by name or address, then submit or update your rating (1–5).</p>
        </div>
        {error && <div className="err">{error}</div>}
        {msg && <div className="ok">{msg}</div>}

        <form className="filters" onSubmit={search}>
          <input
            placeholder="Search by name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            placeholder="Search by address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th onClick={() => toggleSort('name')}>
                  Store Name{arrow('name')}
                </th>
                <th onClick={() => toggleSort('address')}>
                  Address{arrow('address')}
                </th>
                <th onClick={() => toggleSort('overallRating')}>
                  Overall{arrow('overallRating')}
                </th>
                <th>Your rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.address}</td>
                  <td>
                    <span className="rating-pill">{s.overallRating}</span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <select
                        value={draft[s.id] ?? ''}
                        onChange={(e) =>
                          setDraft({ ...draft, [s.id]: e.target.value })
                        }
                      >
                        <option value="">Rate</option>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <button type="button" onClick={() => submitRating(s)}>
                        {s.userRating ? 'Update' : 'Submit'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!stores.length && (
                <tr className="empty-row">
                  <td colSpan={4}>No stores found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
