import { useEffect, useState } from 'react';
import api from '../../api';
import Navbar from '../../components/Navbar';

export default function StoresList() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
  });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [error, setError] = useState('');

  async function load() {
    try {
      const res = await api.get('/admin/stores', {
        params: { ...filters, sortBy, order },
      });
      setStores(res.data.stores);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores');
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  function onFilter(e) {
    e.preventDefault();
    load();
  }

  function toggleSort(field) {
    if (sortBy === field) {
      setOrder((o) => (o === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(field);
      setOrder('ASC');
    }
  }

  function arrow(field) {
    if (sortBy !== field) return '';
    return order === 'ASC' ? ' ↑' : ' ↓';
  }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-head">
          <h2>Stores</h2>
          <p>Browse registered stores with average ratings.</p>
        </div>
        {error && <div className="err">{error}</div>}

        <form className="filters" onSubmit={onFilter}>
          <input
            placeholder="Name"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          />
          <input
            placeholder="Email"
            value={filters.email}
            onChange={(e) => setFilters({ ...filters, email: e.target.value })}
          />
          <input
            placeholder="Address"
            value={filters.address}
            onChange={(e) =>
              setFilters({ ...filters, address: e.target.value })
            }
          />
          <button type="submit">Apply filters</button>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th onClick={() => toggleSort('name')}>Name{arrow('name')}</th>
                <th onClick={() => toggleSort('email')}>
                  Email{arrow('email')}
                </th>
                <th onClick={() => toggleSort('address')}>
                  Address{arrow('address')}
                </th>
                <th onClick={() => toggleSort('rating')}>
                  Rating{arrow('rating')}
                </th>
              </tr>
            </thead>
            <tbody>
              {stores.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.address}</td>
                  <td>
                    <span className="rating-pill">{s.rating}</span>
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
