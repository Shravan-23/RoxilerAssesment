import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import Navbar from '../../components/Navbar';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setStats(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || 'Could not load dashboard')
      );
  }, []);

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-head">
          <h2>Admin overview</h2>
          <p>Quick snapshot of users, stores and ratings on the platform.</p>
        </div>
        {error && <div className="err">{error}</div>}
        {stats && (
          <div className="stat-row">
            <div className="stat">
              <span>Total users</span>
              <strong>{stats.totalUsers}</strong>
            </div>
            <div className="stat">
              <span>Total stores</span>
              <strong>{stats.totalStores}</strong>
            </div>
            <div className="stat">
              <span>Submitted ratings</span>
              <strong>{stats.totalRatings}</strong>
            </div>
          </div>
        )}
        <p className="muted" style={{ marginTop: 22 }}>
          Manage listings from <Link to="/admin/users">Users</Link> or{' '}
          <Link to="/admin/stores">Stores</Link>.
        </p>
      </div>
    </>
  );
}
