import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import Navbar from '../../components/Navbar';

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: '',
  });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [error, setError] = useState('');

  async function load() {
    try {
      const res = await api.get('/admin/users', {
        params: { ...filters, sortBy, order },
      });
      setUsers(res.data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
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
          <h2>Users</h2>
          <p>Filter by name, email, address or role. Click a column to sort.</p>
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
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          >
            <option value="">All roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="USER">USER</option>
            <option value="STORE_OWNER">STORE_OWNER</option>
          </select>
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
                <th onClick={() => toggleSort('role')}>Role{arrow('role')}</th>
                <th>Rating</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.address}</td>
                  <td>
                    <span className="role-tag">{u.role}</span>
                  </td>
                  <td>
                    {u.role === 'STORE_OWNER' ? (
                      <span className="rating-pill">{u.rating ?? 0}</span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    <Link to={`/admin/users/${u.id}`}>View</Link>
                  </td>
                </tr>
              ))}
              {!users.length && (
                <tr className="empty-row">
                  <td colSpan={6}>No users found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
